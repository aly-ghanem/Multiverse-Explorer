# Architecture Decision Records

Short-form ADRs for the biggest calls made building the Field Console. Format:
Context / Decision / Trade-offs.

---

## 1. Portal transition: inline SVG filter animation, not video/APNG or WebGL

**Context.** The card-to-detail navigation needed a portal-gun "tear open"
effect — a distinctive, on-brand transition, not a generic fade or route
modal. The realistic options were: (a) a pre-rendered video or APNG loop
positioned and scaled at the click point, (b) a WebGL/canvas shader for a
true fluid-sim vortex, or (c) an SVG filter chain animated with a JS motion
library.

**Decision.** Built it as an inline SVG (`PortalGate` /
`PortalVortex`): `feTurbulence` + `feDisplacementMap` for the goo distortion,
layered radial/linear gradients for the event-horizon core and rim, and
`animateTransform` for the counter-rotating swirl — composited and scaled by
Framer Motion, with the covering wipe driven by an animated `clip-path`
ellipse computed from the actual click coordinates.

**Trade-offs.**
- *For:* No video asset to encode/ship/lazy-load, no WebGL/canvas/three.js
  dependency to add to the bundle. Resolution-independent at any card size or
  viewport. Themeable through the same CSS custom properties (`--portal`,
  `--void`) as the rest of the UI instead of being baked into pixels. Has a
  clean, cheap reduced-motion fallback (skip straight to an opacity fade)
  because it's markup and CSS, not a fixed-duration media file.
- *Against:* SVG filter rendering cost (especially `feDisplacementMap` at
  large raster sizes) varies more across browsers/GPUs than either a video
  element or a well-optimized shader would. The choreography is hand-tuned
  with a chain of `setTimeout`s (`OPEN_MS`, `MIN_EXPAND_MS`, `COVER_NAV_MS`)
  rather than driven by one asset's fixed duration or a shader's uniform
  `time`, which is more state to keep synchronized correctly. A WebGL shader
  would likely look more convincingly fluid; that fidelity wasn't worth the
  added dependency and complexity for this scope.

---

## 2. Hybrid REST + GraphQL, with codegen scoped to the GraphQL side only

**Context.** The Rick and Morty API exposes both a REST endpoint (paginated,
filterable, one resource per request) and a GraphQL endpoint (field
selection, but no server-side pagination cursor as convenient as REST's
`info.next`). The app needs a filterable, paginated grid and a detail page
that pulls together identity + origin + location + episode data.

**Decision.** Keep the character grid on REST — `/api/character` already
does exactly what the grid needs. Use GraphQL, via `graphql-request` and
`graphql-codegen` (`typescript` + `typescript-operations` plugins), for the
detail route only, where one field-selected query replaces what would
otherwise be a character REST call plus a batched episode REST call.
`graphql-codegen` runs against the live public schema and `queries.ts` to
produce `generated.ts`, rather than hand-writing `GetCharacterDetailQuery`.

**Trade-offs.**
- *For:* Codegen means query result types can never silently drift from what
  `queries.ts` actually requests — add or remove a field in the query and the
  type changes with it, with no separate interface to remember to update.
  Using GraphQL only where it earns its keep (one request replacing two)
  demonstrates the tool without cargo-culting it over REST endpoints that
  already do the job well.
- *Against:* Two API paradigms and two client libraries (`fetch` wrapper +
  `graphql-request`) in one small app is more surface area than a single
  paradigm would be, and it's a legitimate question for a reviewer to ask why
  it isn't one or the other. Codegen is an extra manual step (`npm run
  codegen`) that has to be remembered and re-run whenever `queries.ts`
  changes — nothing enforces that automatically in this setup. There's no
  runtime schema validation, so if the public API's schema changed shape, the
  generated types would silently go stale until the next codegen run.

---

## 3. TanStack Query owns the grid; the URL owns filters; GraphQL detail bypasses TanStack Query entirely

**Context.** Filters (name/status/species) needed to be shareable and
survive Back/Forward. The grid needed real pagination/cache/loading-state
handling, prefetched on the server and hydrated on the client without a
duplicate first-paint fetch. The detail page needed none of that — it renders
once, server-side, per request.

**Decision.** The URL is the single source of truth for filter state
(`useCharacterFilters` reads/writes `useSearchParams`; the query key is
literally `["characters", filters]`, so the cache is inherently keyed the
same way the URL expresses state). TanStack Query's `useInfiniteQuery` owns
everything about the grid's data lifecycle, with the server's
`prefetchInfiniteQuery` + `dehydrate` + `HydrationBoundary` + `initialData`
bridging into the client instance. The GraphQL detail page uses React's
`cache()` instead — no `QueryClient`, no client-side cache entry, because
there's no client component that needs the character object again after
first paint.

**Trade-offs.**
- *For:* Back/forward and shareable links work automatically, with no bespoke
  state-restoration code. `staleTime` (60s) is matched to the server's REST
  `revalidate` window, so hydration doesn't immediately trigger a redundant
  client refetch. Not wiring TanStack Query into a route that will never use
  its client-cache benefits keeps that route simpler rather than consistent
  for consistency's sake.
- *Against:* Two different caching mechanisms exist in the same codebase
  (TanStack Query's cache for the grid, React's request-scoped `cache()` for
  detail) — a reviewer skimming quickly could read that as inconsistency
  rather than a deliberate scope decision. Species multi-select is a direct
  consequence of REST-driven filter design: the API only accepts one
  `species` value, so multiple selections can't be expressed as a single
  cached query and are instead matched client-side per loaded page — a
  documented limitation rather than a solved one.
