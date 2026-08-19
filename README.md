# Multiverse Explorer

A Rick and Morty character browser built as a Field Console — URL-driven scanner
filters, a hydrated infinite grid, portal-gun transitions between cards and
their detail files, and a void/lime terminal aesthetic that treats every
loading and error state as in-universe scanner copy ("Materializing citizens…",
"Signal lost").

## Live Demo

> **TODO** — not deployed yet. This workspace has no git remote and the Vercel
> CLI is logged out locally; once pushed and imported into Vercel, the
> production URL goes here.

## Screenshots

> **TODO** — adding screenshots/GIFs of the grid, the portal transition, and
> the character detail file after final visual polish.

## Tech Stack


| Choice                                                                | Why                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js 16 (App Router)** + React 19, TypeScript strict             | Server Components render the shell, filters, and character detail; Client Components are scoped to the filter bar, infinite grid, and portal interaction. Keeps the initial JS graph small.                                                                                                                                                                                                                                                                                   |
| **TanStack Query v5** (`useInfiniteQuery`)                            | Owns pagination, caching, and loading/error state for the character grid. `dehydrate`/`HydrationBoundary` bridges the server prefetch into the client without a duplicate first fetch — `staleTime` is tuned to match the server's 60s revalidate window.                                                                                                                                                                                                                     |
| **GraphQL (`graphql-request`) + GraphQL Codegen** — detail route only | The REST API already paginates and filters the list well, so the grid stays on REST. The detail page needs identity, origin, location, and episode names/dates in one shaped request instead of a character call plus a batched episode call — GraphQL fits there. Codegen (`npm run codegen`) generates `TypedDocumentNode`-style types straight from the live schema, so query result types can't silently drift from `queries.ts` the way a hand-maintained interface can. |
| **Framer Motion**, dynamically imported                               | Drives the portal choreography (spring-based scale/opacity, clip-path expansion) and the mobile filter drawer. It is not part of the home page's initial JS graph — both consumers are code-split so first paint doesn't pay for animation code it doesn't need yet.                                                                                                                                                                                                          |
| **Radix UI primitives** (Dialog, DropdownMenu, Select, Tooltip)       | Accessible interaction semantics (focus trapping, keyboard nav, ARIA wiring) for the drawer, dropdowns, and species multi-select, without hand-rolling that logic.                                                                                                                                                                                                                                                                                                            |
| **Tailwind CSS v4** + `classnames` via a `cn()` helper                | Utility-first styling driven by CSS custom properties (`--void`, `--portal`, `--signal`, etc.) defined once in `globals.css`, so the void/lime palette and motion tokens stay centralized.                                                                                                                                                                                                                                                                                    |
| **Vitest + Testing Library + MSW**                                    | Vitest for an ESM-native, fast test runner; MSW intercepts at the network layer so tests exercise the same REST/GraphQL request code the app actually runs, rather than mocking hooks or clients directly.                                                                                                                                                                                                                                                                    |


## Getting Started

**Prerequisites:** Node.js 20+, npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment

No environment variables are required — the app defaults to the public Rick
and Morty REST and GraphQL APIs. To point at a different endpoint (a
self-hosted mirror or staging proxy), copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

```
NEXT_PUBLIC_REST_API_BASE_URL=https://rickandmortyapi.com/api
NEXT_PUBLIC_GRAPHQL_ENDPOINT=https://rickandmortyapi.com/graphql
```

## Project Structure

```
src/
  app/
    layout.tsx                  # fonts, metadata — no data providers here
    not-found.tsx
    (explorer)/                 # route group: Query + portal providers
      page.tsx                  # home — parses searchParams, prefetches grid
      character/[id]/           # detail, loading, error, not-found
    design-system/page.tsx      # isolated token/component gallery, no explorer providers
  components/
    character/                  # grid, cards, detail, portal gate + provider glue
    filters/                    # search, status, species controls
    ui/                         # unstyled-primitive wrappers (Button, Drawer, Dropdown…)
    a11y/                       # RouteTitle — post-navigation focus management
  hooks/                        # useCharacters, useCharacterFilters, useViewportReveal
  lib/
    api/                        # REST client (rickAndMorty.ts) + GraphQL client/queries/generated
    query/                      # TanStack Query options + QueryClient factory
    design/                     # portal transition provider + motion tokens
    utils/                      # cn(), URL filter (de)serialization
  tests/                        # Vitest + Testing Library + MSW
```

`(explorer)` groups `/` and `/character/[id]` so they share `Providers`
(TanStack Query + the portal transition context) without affecting the URL.
`/design-system` deliberately sits outside that group and ships without any of
that client JavaScript.

## Key Features

- **Portal-gun navigation, not a modal route.** Clicking a character card
overlays the lime SVG portal vortex and tears open into `/character/[id]` as
a real page — deep-linkable, refreshable, works with no JS.
- **A scanner that never goes quiet.** Every wait state is in-universe copy
with a real accessible name underneath: "Materializing citizens…" while the
grid prefetches, "Widening scan…" while paging, "Signal lost" on a failed
fetch, "This citizen is not in the index" on a missing id.
- **URL-driven filters.** Name, status, and species live in the query string
as the single source of truth — Back/Forward step through filter history,
and a shared link reproduces the exact scan.
- **Debounced search that respects your typing.** Local input state updates
instantly; the URL sync is debounced and only accepts external URL changes
it didn't itself just emit, so a slow network response can't clobber
characters you're still typing.
- **Infinite scroll with a real fallback.** A shared `IntersectionObserver`
triggers the next page; a keyboard-accessible "Scan further out" button
covers users who don't scroll-trigger it.
- **A detail file that costs one request.** The character page resolves
identity, origin, location, and episode list from a single field-scoped
GraphQL query, deduped between `generateMetadata` and the page via React's
`cache()`.
- **Reduced motion is a real fallback, not an afterthought.** The portal
collapses to a simple opacity fade, card stagger-reveal is skipped, and all
transition/animation durations clamp to ~0.

## Scripts


| Script                 | Command                               | Purpose                                                                           |
| ---------------------- | ------------------------------------- | --------------------------------------------------------------------------------- |
| `npm run dev`          | `next dev`                            | Start the dev server                                                              |
| `npm run build`        | `next build`                          | Production build                                                                  |
| `npm start`            | `next start`                          | Serve the production build                                                        |
| `npm run lint`         | `eslint`                              | Lint the project                                                                  |
| `npm run format`       | `prettier --write .`                  | Format all files                                                                  |
| `npm run format:check` | `prettier --check .`                  | Check formatting in CI                                                            |
| `npm run typecheck`    | `tsc --noEmit`                        | Type-check without emitting                                                       |
| `npm run codegen`      | `graphql-codegen --config codegen.ts` | Regenerate `src/lib/api/graphql/generated.ts` from the live schema + `queries.ts` |
| `npm test`             | `vitest run`                          | Run the test suite once                                                           |
| `npm run test:watch`   | `vitest`                              | Run tests in watch mode                                                           |


## Notable Technical Decisions

- **SVG filter portal, not video or WebGL.** The vortex tear is an inline SVG
(`feTurbulence` + `feDisplacementMap` for the goo distortion) scaled and
clip-path-expanded by Framer Motion from the click coordinates, rather than
a pre-rendered video/APNG loop or a WebGL shader. It's resolution-
independent, themeable through the same CSS custom properties as the rest of
the UI, and adds no video asset or WebGL dependency — at the cost of more
fiddly, hand-tuned `setTimeout` choreography than a fixed-duration asset
would need. See `[docs/DECISIONS.md](docs/DECISIONS.md)` for the full
trade-off.
- **The outgoing page is frozen with a DOM clone, not covered by a route
transition.** `PortalTransitionProvider` clones the current page into a
fixed-position host and hides the live tree before `router.push` runs, so
the destination route can start rendering underneath immediately without
ever flashing through the viewport before the portal covers it.
- **The transition waits for a real signal, not a timer.** A `PortalArrival`
marker component mounts on every destination state (success, error,
not-found) and calls `notifyPortalArrival()` so the tear only closes once
content actually exists — with a 6s timeout as a backstop, not the primary
mechanism.
- **REST for the grid, GraphQL for the detail file — deliberately mixed, not
migrated.** The list keeps REST because `/api/character` already paginates
and filters. The detail page is GraphQL because one field-selected query
replaces what would otherwise be a character fetch plus a batched episode
fetch. See `[docs/DECISIONS.md](docs/DECISIONS.md)`.
- **Species multi-select is matched client-side.** The public REST API only
accepts one `species` value per request — it can't express an OR. Multiple
selections are sent as a single-species request when possible, otherwise
fetched and filtered per loaded page client-side, which is documented in
the UI copy rather than papered over with a multi-request aggregator.
- **Animation stays off the critical path.** The portal gate, the mobile
filter drawer, and Framer Motion itself are all dynamic imports, prefetched
on idle (`requestIdleCallback`, ~4s) plus hover/focus intent — not eagerly,
since an earlier eager-idle prefetch measurably competed with LCP image
loading.

Further architectural detail — data flow, component layering, state  
ownership, and the technical mechanics of the portal/card system — lives in  
`[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)`.

## Accessibility

- Skip link to the character index, visible on focus only
- Status is always a text label, never color alone
- Empty, error, and 404 states expose `role="status"` / `role="alert"`
- Focus moves to the page `h1` after navigation, without scrolling
- Reduced motion skips the portal entirely and forces card reveals visible
- The species control describes the REST API's one-species-per-request limit
to assistive tech, rather than silently under-delivering results

## Known Limitations

- The REST `species` filter accepts one value, not an OR — multiple
selections are matched client-side per loaded page, which can make a page
look sparse until the user scans further. This is documented in the UI,
not hidden behind a multi-request aggregator.
- Status badge colors (`unknown` `#7d8968`, `dead` `#e23d3d` on the tinted
card background) sit just under WCAG 4.5:1 at 12px. They're part of the
frozen visual system and aren't lightened purely for a Lighthouse score;
the badge always carries a text label as well.
- `loading.tsx` on `/character/[id]` starts streaming the HTML shell before
the GraphQL call can resolve a 404, so a missing character renders the
not-found UI with `robots=noindex` rather than a hard HTTP 404 status.
That's Next.js streaming behavior, not a missing not-found page — unknown
routes like `/no-such-route` do return a real 404.

## License / Author

No license file is included yet — add one (MIT is a reasonable default for a take-home) before treating this as reusable. Built by Aly Ghanem.