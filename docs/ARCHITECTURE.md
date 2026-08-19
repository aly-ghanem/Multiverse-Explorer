# Architecture

## Data Flow

The app runs two separate data paths, deliberately not unified behind one
client — see [`DECISIONS.md`](DECISIONS.md) for why.

### Character grid (REST → TanStack Query)

```mermaid
flowchart LR
    A["Home (Server Component)\napp/(explorer)/page.tsx"] -->|parses searchParams| B["charactersInfiniteQueryOptions()\nlib/query/characters.ts"]
    B --> C["queryClient.prefetchInfiniteQuery()\n(server-side QueryClient)"]
    C -->|"fetch, next: revalidate 60"| D["getCharacters()\nlib/api/rickAndMorty.ts"]
    D --> E["rickandmortyapi.com/api/character"]
    C --> F["dehydrate(queryClient)"]
    F --> G["HydrationBoundary\nCharacterGridSection.tsx"]
    G --> H["useCharacters()\n useInfiniteQuery, hooks/useCharacters.ts"]
    H --> I["CharacterGrid\n(Client Component)"]
    I --> J["CharacterCard × N"]
```

The server prefetches page 1 into a server-scoped `QueryClient`, dehydrates
it, and passes the same data down as `initialData` (not just via
`HydrationBoundary` — the explorer's client `QueryClient` is a different
instance from the server prefetch client, so `initialData` is what makes the
client's first render match the server's SSR output byte-for-byte).
`useInfiniteQuery` then owns every page after that: `staleTime` is 60s to
match the server's `revalidate`, so mounting doesn't trigger an immediate
duplicate fetch.

### Character detail (GraphQL → generated types → RSC, no TanStack Query)

```mermaid
flowchart LR
    A["/character/[id]/page.tsx\n(Server Component)"] --> B["getCharacterDetail(id)\nlib/api/graphql/client.ts"]
    B --> C["React cache()\n(request-scoped dedup)"]
    C -->|"graphql-request"| D["GET_CHARACTER_DETAIL\nlib/api/graphql/queries.ts"]
    D --> E["rickandmortyapi.com/graphql"]
    E --> F["GetCharacterDetailQuery\nlib/api/graphql/generated.ts\n(graphql-codegen output)"]
    F --> G["CharacterDetail\n(Server Component, awaits directly)"]
    G --> H["EpisodeList / SharedCharacterImage / StatusBadge"]
```

This path never touches TanStack Query. `getCharacterDetail` is wrapped in
React's `cache()` so `generateMetadata` and the page component — both of
which need the same character — share one GraphQL round trip per request
instead of two. Types come straight from `graphql-codegen` reading the live
schema plus `queries.ts`, so `GetCharacterDetailQuery` can't drift out of sync
with the actual query shape the way a hand-written interface could.

## Component Architecture

Three layers, plus one crosscutting concern:

- **Layout / providers** — `app/layout.tsx` (fonts, metadata, no client
  providers) and `app/(explorer)/layout.tsx` (`Providers`: `QueryClientProvider`
  + `PortalTransitionProvider`). Providers are scoped to the `(explorer)`
  route group specifically so `/design-system` can render without paying for
  any of that client JavaScript.
- **Feature components** — `components/character/*` (grid, card, detail,
  portal gate, shared image) and `components/filters/*` (search, status,
  species). These know about `Character`, query keys, and filter state; they
  compose UI primitives rather than styling raw elements.
- **UI primitives** — `components/ui/*` (`Button`, `Chip`, `Dropdown`,
  `MultiDropdown`, `Drawer`, `Modal`, `Tooltip`, `Skeleton`, `Input`,
  `CloseButton`). Thin, styled wrappers around Radix primitives with no
  domain knowledge — the same `Button` renders "Retry scan" and "Scan further
  out" without knowing what either means.
- **Crosscutting: accessibility** — `components/a11y/RouteTitle.tsx` moves
  focus to the page's `h1` after a client navigation completes, independent
  of which feature triggered the navigation.

The **Field Console** framing shows up in how these layers divide
responsibility, not in a literal named "console" component: feature
components own the scanner vocabulary (loading/error/empty copy — see
`CharacterGrid`'s "Signal lost" and "No signal in this dimension" states),
while UI primitives stay generic and reusable.

## State Management

| State | Owner | Why |
| --- | --- | --- |
| Character list pagination, loading/error/fetching flags | TanStack Query (`useInfiniteQuery`) | Server state with real caching, retry, and background-refetch needs — reinventing this in `useState`/`useEffect` would duplicate what the library already does correctly. |
| Active filters (name, status, species, page) | The URL (`useCharacterFilters` reading/writing `useSearchParams` + `router.push`) | Filters must be shareable, and Back/Forward must step through filter history — a URL is the only state container that gets both for free. |
| Character detail data | Not cached client-side at all — resolved per-request via React `cache()` on the server | The detail route is fully server-rendered; there's no client interactivity that needs the character object again after first paint. |
| Search input value mid-keystroke | Local component state in `SearchInput`, debounced before it reaches the URL | Typing must never feel gated by a network round trip; the debounce plus an "is this URL change mine" check (comparing against the last value the component itself emitted) stops a delayed sync from clobbering in-progress typing. |
| Portal transition phase (idle → frozen → opened → expanded → revealing → settled) | `PortalTransitionProvider` (React Context + local state/refs) | Pure UI/animation state, local to one interaction, with no reason to exist outside the component tree that renders it. |
| Mobile filter drawer open/mounted | Local state in `FilterBar` | Drawer content (Radix Dialog + Framer Motion) is dynamically imported and deliberately not mounted until first opened — this is instantiation state, not shared app state. |

## Portal Transition & Card System

**The card.** `CharacterCard` wraps `SharedCharacterImage` in a `Link`. The
image element carries `data-portal-source` so the transition can read its
`getBoundingClientRect()` at click time — the portal's start geometry is
literally "wherever this specific card's image is on screen right now," not a
fixed animation. Cards reveal on scroll via `useViewportReveal`, which shares
a single `IntersectionObserver` across every card on the page (added to a
shared `Map`, not one observer per card) and skips straight to visible under
`prefers-reduced-motion`.

**The transition.** On a plain left-click (not modified, not middle-click, not
keyboard-activated — checked explicitly in `CharacterCard`'s click handler),
`PortalTransitionProvider.beginPortalTransition`:

1. Clones the current page's DOM into a fixed-position "freeze host" and
   hides the live tree, so the click target's page stays visually frozen
   in place while Next begins rendering the destination underneath it.
2. Calls `router.push` immediately — the destination route starts loading in
   parallel with the animation, not after it.
3. Mounts `PortalGate`, an inline SVG rendered at the click coordinates.

**The vortex itself** is not a video, APNG, or WebGL shader — it's an SVG
filter chain: `feTurbulence` (animated `baseFrequency`) feeds
`feDisplacementMap` to give the lime "goo" its organic wobble, layered radial
gradients form the dark event-horizon core and the bright rim, and three
counter-rotating `animateTransform` groups create the swirl. Framer Motion
drives the outer black overlay's `clip-path` from a 0px ellipse at the click
point out to a circle sized to fully cover the viewport
(`coverRadius()` computes the farthest viewport corner from the click), while
a spring (`settleSpring`) scales the vortex graphic itself.

**Arrival is a signal, not a timer.** The overlay doesn't reveal the
destination on a fixed delay. A `PortalArrival` component (mounted on every
possible destination state — success, `error.tsx`, `not-found.tsx`) calls
`notifyPortalArrival()` in a `useEffect`, which is what actually triggers the
reveal animation; a 6-second timeout exists only as a backstop against a
component that never mounts. Reduced-motion users skip the entire SVG/clip-path
sequence and get a same-duration opacity fade with `onCovered()` called
immediately, so `router.push` isn't blocked waiting on motion that won't play.

**Kept off the critical path.** `PortalGate` is dynamically imported
(`prefetchPortalGate()`), triggered on idle (~4s via `requestIdleCallback`)
and again on hover/focus of the grid — not eagerly on mount, because an
earlier eager-idle prefetch measurably competed with LCP image requests.
Framer Motion is therefore absent from the home page's initial JS graph
entirely.
