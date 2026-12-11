# Watchlist Story Cards for Web — Variant Selection & Implementation Plan

**Date:** December 11, 2026
**Status:** Proposal (no code yet)
**Goal:** Bring the mobile watchlist story-card feature (1080×1920 share images, 11 variants in `WatchlistStoryCard.kt`) to the web app, starting with the five variants that port most faithfully and cheaply to the existing server-side OG image stack (`@vercel/og` / Satori).

Related: `docs/competitor-analysis.md`, mobile `COMPETITOR_ANALYSIS.md`. The web signup prompt (`SignupPromptModal`) already promises “shareable watchlists with story cards” — this plan makes that promise true on web.

---

## 1. Why server-side generation (not a client port)

Mobile renders Compose and captures pixels (`StoryCardRenderer`). None of that transfers to web. The web-native equivalent is a **new OG-style image route** per watchlist, reusing the infrastructure `src/app/api/og/[id]/route.tsx` already proves out:

- `ImageResponse` (Satori) with the existing Inter font loading (400/500/700/900 from fontsource).
- Existing data fetch (`fetchWatchlist(id)` → name, description, `coverColor` accent, itemCount, items with poster paths) and `normalizeAccent()` alpha handling.
- Existing fallback-card pattern for missing/unreachable watchlists.
- Cache headers (`public, max-age=86400, s-maxage=86400`) already in use.

Benefits over client-side DOM capture (e.g. html-to-image): one canonical render for every viewer, a **shareable image URL** (pastes into social as a preview), edge-cacheable, no CORS/font/hydration fragility on the client, and it works for guests viewing public watchlists — closing the viral loop on web, the SEO surface.

Satori constraints that drive variant selection: **flexbox only (no CSS grid), transforms limited to 2D (rotate proven in prod via `OgPolaroidCard`), linear gradients supported, no `filter: blur`, no 3D transforms, no custom canvas drawing.** Every variant below was judged against those constraints plus data availability (web OG items currently carry `posterPath` only; `backdropPath` must be verified/added — see §4).

---

## 2. The five chosen variants

| # | Variant | Mobile source | Items used | Hard parts | Satori verdict |
|---|---|---|---|---|---|
| 1 | **POLAROID_SCATTER** | `PolaroidScatterLayout` (line 1061) | **All items (unfiltered)** | Rotated overlapping cards; must scale to any list size | **Easy–moderate, highest reuse.** Scatter math + `rotate()` already in prod in `OgPolaroidCard` (`scatterPolaroid`/`polaroidLayout`, deterministic per watchlist). Only variant that shows the entire list — mobile passes the unfiltered item list. |
| 2 | **COLLAGE** | `FramedLayout` + `CollagePosters` (1257, 1925) | 1–12 adaptive | Count-based cell math (cases for 1/2/3/4/5+) | **Easy.** Pure flex Row/Column arithmetic; port the count table directly. No transforms, no extra data (posters only). Default variant. |
| 3 | **FAN** | `FramedLayout` + `FanPosters` (2063) | ≤4 | Rotations + overlap (`rotate`, offset) | **Easy–moderate.** Absolute positioning + `rotate()` already proven in prod web OG polaroids. Math (step fraction, angle spread) ports as-is. |
| 4 | **FILM_STRIP** | `FilmStripLayout` (1480) | ≤12 (3-col rows) | Sprocket holes were `drawBehind` canvas | **Moderate.** Holes become generated flex rows of small rounded divs (count computed from strip width); 16:9 cells prefer `backdropPath` with poster fallback. Strip scale math is pure arithmetic. |
| 5 | **STREAMING_UI** | `StreamingUiLayout` (1293) | 1 hero + ≤4 rail | Blurred backdrop + radial glow (mobile) | **Moderate with documented approximations** (below). Everything else is plain flex: header row, featured poster + badge + buttons, poster rail. Highest recognition/share value of the set (mirrors the Netflix UI users already know). |

### Per-variant port notes

**1. POLAROID_SCATTER**
- Reuse the production web scatter math: `scatterPolaroid(watchlistId, index)` (deterministic mix) and `polaroidLayout(...)` from `OgPolaroidCard` — white polaroid frames, padding 5, radius 6, rotation −25°…+25°, fallback title tile when a poster is missing.
- **All items, no cap** (mobile passes the unfiltered list — this is the only variant that shows the entire watchlist). Portrait adaptation: re-parameterize the scatter region to the story content area (~936 wide × ~1,100 tall between header and title block; mobile padding 72, spacers 56). Extend the existing count tiers (`baseW` by count: ≤2→250, ≤4→210, ≤6→190, ≤9→165, else 150) with additional tiers for large lists (e.g. >12→120, >25→95, >40→75) so 25–50+ item lists still fit via smaller cards and denser overlap. Verify with 25- and 50-item fixtures (§9).
- Deterministic seed from watchlist id (like web OG) — mobile randomizes per share via `scatterSeed`; web must be deterministic for edge caching. Same list always renders the same card.
- Wrapped in the shared chrome: `StoryHeader` / `StoryTitleBlock` / `StoryFooter` over the existing accent gradient background (`linear-gradient(...${accent}59, #0E0E13, #0E0E13, ${accent}73)` from `OgPolaroidCard`).
- Perf note: Satori must fetch every poster (no cap); use `w342` for scatter cells at high counts (see §5). Cold-render latency is measured in P1 (§9.3).

**2. COLLAGE (default)**
- Port `CollagePosters` count cases verbatim: 1 = single centered (width `min(gw, gh·0.66)`), 2 = row, 3 = left + stacked right, 4 = 2×2 columns, 5+ = col-major 3-column grid with computed `cellW` shrinking to fit. Spacing 16.
- Wrapped in `FramedLayout` chrome: padding 72, header, 56 spacers, title block, footer.
- Empty posters → `EmptyPosterArea` equivalent (accent-tinted panel with watchlist name).

**3. FAN**
- Container computes `cardWidth` from `stepFraction=0.28`, `bboxFactor` 1.35 (1.0 for single), `topPad=40`; angles ±8°/±12°/±16° by count.
- Render posters as absolutely positioned cells: `left = centerX + xOff − cardW/2`, `top = topPad`, `transform: rotate(angle)`. DOM order = z-order (later cards on top) — matches mobile overlap.
- Existing web polaroid code already proves rotate + absolute + deterministic scatter in Satori; FAN reuses that confidence.

**4. FILM_STRIP**
- Black bands with sprocket holes: holes are generated elements — rows of 32×20 white (80% alpha) rounded rects, spacing 56, margin 14, computed per strip width (936px content width ⇒ ~16 holes/row). Top and bottom bands per strip.
- Cells: 3 columns, 16:9, `backdropPath ?? posterPath`, row/gap spacing 24, horizontal margin 40; port the adaptive `scale` shrink math so any count (≤12) fits.
- Incomplete last row padded with equal-width spacers (mobile does this; keep it for consistent strip widths).

**5. STREAMING_UI (with two documented approximations)**
- Layout: dark `#0A0A0F` base; header row (“BINGEWISE” accent / “MY LIST” muted); featured poster (520 wide, radius 16) with “TOP 10” accent badge; Play / + Save pill buttons; “Trending in {name}” rail of up to 4 posters; footer.
- **Approximation A — no blur:** mobile blurs the backdrop (`blur(32dp)`, alpha .25). Satori has no usable blur filter. Substitute: backdrop at low opacity under a left-to-right/top dark gradient. Acceptable at story size; note in visual QA.
- **Approximation B — no radial glow:** mobile uses a radial accent gradient at 20% alpha. Substitute: an oversized accent-colored circle div (border-radius 50%) at low opacity behind content, or skip. Either reads as ambience, not fidelity.
- Play glyph: mobile uses “▶ Play” text. Inter via fontsource may lack U+25B6 in Satori — plan A is a CSS triangle (border trick) + “Play” text; verify in snapshot tests, fall back to plain “Play”.
- Needs `backdropPath ?? posterPath` for the hero background layer.

### Explicitly deferred (with reasons)

| Variant | Why deferred |
|---|---|
| HERO | Single-item variant (first item full-bleed only) — least informative card; replaced by POLAROID_SCATTER per Dec 11 decision because Polaroid shows the entire list. Revisit only if backdrop data proves excellent and a cinematic single-title card is wanted. |
| MARQUEE_LIGHTBOX | Bulb-dot border is generatable like sprocket holes, but glow/shadow fidelity without blur/shadows is poor; 3-poster limit also makes it the least informative card. |
| RED_CARPET_GALLERY | Needs a fidelity read against Satori gradients/shadows before committing; likely Phase-2. |
| EDITORIAL_SPREAD | Layout is easy flex, but it needs a **serif display font + monospace** (mobile uses `FontFamily.Serif`/Monospace). Extra font payload and different typeface = visual mismatch risk. Defer until a serif is justified. |
| PODIUM_3D | 3D transforms/extrusion are impossible in Satori; only a flat fake is possible. Skip. |
| VHS_RETRO | `VHSBox3D` uses custom draw-behind path extrusion (3D box shadow) — same blocker as Podium. Skip. |

---

## 3. Shared building blocks (port once, reuse everywhere)

Port these mobile blocks into `src/lib/og/` as Satori components, sized for the 1080×1920 canvas with mobile's density-1 pixel values (72 padding, 56 spacers, 68px/900 title, 32px description, accent pill):

- `StoryHeader` — “BINGEWISE”, 28px, letterspacing 10, white 85%.
- `StoryTitleBlock` — watchlist name (≤2 lines), description (≤3 lines, only if present), accent pill “{itemCount} TITLES”. Satori has no CSS line-clamp: truncate by character budget (e.g. name ~64 chars/line-equivalent, description ~180 chars) and verify with long-string fixtures.
- `StoryFooter` — “Check out this watchlist on BingeWise” (28px, white 70%). Consider adding the watchlist URL/handle in Phase 2 for attribution on shared images.
- `PosterCell` — rounded rect `<img>` (2:3, `objectFit: cover`) with the existing fallback tile (title text on `#E7E7EE`) when `posterPath` is null — reuse the `Polaroid` fallback pattern from `OgPolaroidCard`.
- `EmptyPosterArea` — accent 40% panel with centered watchlist name (80px/900).
- `normalizeAccent()` — already exists in web OG code; reuse as-is.

---

## 4. Data contract changes

Current web OG fetch (`fetchWatchlist` in `src/app/api/og/[id]/route.tsx`) returns items as `{ title, posterPath }` only.

Required changes:
1. **Verify `backdropPath`** on `GET /api/watchlists/{id}` (mobile's `WatchlistMediaItemDto` has it; web type doesn't declare it). If absent, add it to the backend DTO (REST-API repo) — FILM_STRIP/STREAMING_UI degrade gracefully to poster crops without it. POLAROID_SCATTER/COLLAGE/FAN are poster-only and unaffected.
2. Extend `OgWatchlistItem` with `backdropPath: string | null`; map in `fetchWatchlist` for both existing OG route and the new story route (share one fetch helper — extract to `src/lib/og/watchlist.ts` and have both routes use it).
3. **Privacy check (blocking):** the existing OG fetch is unauthenticated. Confirm private watchlists return 404/null unauthenticated. The story route must expose *less* than the watchlist page, never more. If the backend returns private-list data unauthenticated, fix that first (it affects the existing OG route too).

---

## 5. Route design

```
GET /api/og/watchlist/[id]/story?variant=polaroid|collage|fan|filmstrip|streaming
→ ImageResponse 1080×1920, Inter fonts (existing loadFonts), PNG
```

- Default/invalid variant → `collage`. Unknown id / backend failure → portrait fallback card (name “BingeWise”, existing fallback copy) with 200 (matches current OG behavior; never 500 to social crawlers).
- Cache: `public, max-age=86400, s-maxage=86400` (match existing). Watchlist edits appearing within a day is acceptable for share images; shorter TTL only if Phase-2 premium watermarking needs faster invalidation.
- Item caps per variant mirror mobile share-sheet caps: **polaroid = all items (no cap — the point of the variant)**, collage 12, fan 4, filmstrip 12, streaming 1+4. Deterministic order = backend item order (mobile shuffles in its share sheet; web determinism is required for cache stability).
- Poster sizing: scatter/grid cells `w342`, collage single `w500`, filmstrip/streaming backdrop `w780` — balance Satori fetch time vs. sharpness at 1080px wide output. Polaroid drops to `w342` (or `w185` beyond ~25 items) to bound fetch payload on large lists.

---

## 6. Web client integration

Entry point: **watchlist detail page** (`src/app/(main)/watchlist/[id]/watchlist-detail.tsx`) share actions — add “Story card” alongside existing share/copy-link actions.

Share sheet (Phase 1, deliberately simple):
- Variant selector (5 chips: Polaroid Scatter, Collage, Fan, Film Strip, Streaming UI).
- One preview `<img>` driven by the route URL (switching variant swaps `src`); browsers will cache each variant after first render.
- **Download PNG** (fetch blob → anchor download) as the primary action — works everywhere, and download-then-upload is the established desktop flow for story posts. Plus **Copy card link** (the stable image URL, unfurls anywhere) and **Copy watchlist link**.
- **Share image file: skip as a primary action.** Desktop browsers generally can't share files (`navigator.canShare({ files })` is false on desktop Chrome/Safari/Firefox), so a guaranteed-visible Share button would be dead UI for most web users. Optional progressive enhancement only: render a Share button *iff* `navigator.canShare?.({ files: [file] })` is true (mobile browsers) — never show a non-functional share control.
- No client rendering of the card itself — the server image *is* the card. This avoids duplicating mobile layout code in DOM.

Also fix the promise gap: `SignupPromptModal` copy (“Build shareable watchlists with story cards”) becomes true on web once the button ships; until then it remains mobile-only accurate — keep copy, ship feature behind it.

Out of scope for Phase 1: profile/stats (wrapped) cards, premium watermark removal (see §7), animated variants.

---

## 7. Entitlement & branding (aligns with mobile policy decision)

- Free (all signed-in and guest viewers of public lists): all 5 variants, standard export, BingeWise branding in header/footer (inherent to the design).
- **Later (Phase 2):** premium removes watermark/footer branding and unlocks HD export. Enforcement must be server-side: the story route is currently unauthenticated, so a `?premium=1` query param would be trivially abusable. Phase-2 design: forward the `accessToken` cookie to the backend, verify premium entitlement server-side, only then render the clean variant. Do **not** ship a client-trusted flag.

---

## 8. Analytics

Add events (following existing `analytics.ts` patterns): `story_card_impression` (sheet opened), `story_card_variant_selected`, `story_card_downloaded`, `story_card_shared` (with variant + watchlist id). Purpose: measure variant popularity before deciding Phase-2 ports (Marquee/Red Carpet/Editorial) on data, not taste. Server route hits are also countable from CDN logs as a cross-check.

---

## 9. Testing & QA

1. **Fixture snapshots per variant:** watchlists with 0, 1, 2, 3, 4, 5, and 12 items; missing posters; missing backdrops; very long name/description; dark/light accent colors; 8-digit hex accent (existing `normalizeAccent` case). **Polaroid additionally: 25- and 50-item fixtures** (all-items scaling, overlap density, render time). Render via the route in dev and eyeball against mobile screenshots (capture reference PNGs from the Android app for the same fixture watchlist).
2. **Route tests:** 200 + `image/png` + cache headers for valid id; fallback card (200) for unknown id and backend-down (simulate by bad id); invalid variant → collage; private watchlist → fallback, never leak (depends on §4.3 check).
3. **Perf check:** cold-render latency per variant (Satori fetching TMDB images concurrently — up to 12 for capped variants, **all items for Polaroid**). If Polaroid on a 50-item list exceeds ~2s cold, tighten poster size (`w185`) for high counts first; edge caching absorbs repeat renders.
4. **Typecheck + lint** on touched files; no changes to existing OG route behavior (regression-check `/api/og/{id}` still renders polaroid).

---

## 10. Phased rollout

| Phase | Scope | Exit criteria |
|---|---|---|
| **P0 — Data verification** | Confirm `backdropPath` availability; confirm private-watchlist behavior unauthenticated; extract shared `fetchWatchlist` helper | Decisions recorded in this doc; no code shipped |
| **P1 — Route + 2 variants** | Story route skeleton, shared blocks (header/title/footer/poster cell/empty state), POLAROID_SCATTER (reuse web scatter math, portrait-adapted, all-items scaling) + COLLAGE, fallback card | Fixture snapshots approved vs. mobile, incl. 25/50-item Polaroid |
| **P2 — Fan + Film Strip** | Rotation layout, sprocket-hole generation, adaptive scale math | Snapshots pass for counts 1–12 |
| **P3 — Streaming UI + share sheet** | Approximated backdrop/glow, badge/buttons, watchlist-detail entry point, download/share actions, analytics events | End-to-end share flow works on web; signup-prompt promise true |
| **P4 — Decide & extend** | Review analytics: port Red Carpet if fidelity allows; premium watermark via server-side entitlement (§7) | Data-backed variant roadmap |

**Explicitly out of scope:** PODIUM_3D and VHS_RETRO (3D extrusion impossible in Satori), EDITORIAL_SPREAD until a serif font is justified, client-side card rendering, per-share randomization (breaks caching), profile/stats cards.

---

## 11. Risks & open questions

- **Satori subset drift:** `gap`, `letterSpacing`, `transform: rotate`, `objectFit: cover`, and linear gradients are proven by the existing OG code in prod. Anything beyond that list (blur, radial gradients, shadows on images, line-clamp) must be snapshot-verified per variant — STREAMING_UI is the only chosen variant that needs approximations.
- **Backdrop availability:** if the backend doesn't return `backdropPath`, FILM_STRIP/STREAMING_UI fall back to cropped posters — acceptable. POLAROID_SCATTER/COLLAGE/FAN are poster-only and unaffected. P0 resolves this.
- **Polaroid at very large counts:** all-items rendering means a 200-item list renders 200 rotated frames (dense overlap, small cards, many image fetches). Mitigations in §2.1 (count tiers down to ~75px cards, `w185` posters beyond ~25 items) plus the 50-item fixture gate in §9; if still illegible, floor the visual density (render first N in scatter, remainder implied by the item-count pill) as an explicit, documented deviation from mobile.
- **Private list leakage:** the unauthenticated OG fetch pattern must be verified (P0) before adding a second route on top of it.
- **Cache staleness:** 24h cache means renamed lists show old cards for up to a day. Acceptable for share images; revisit only if users complain.
- **Font payload:** reusing existing Inter woff loads keeps route cold-start unchanged. Adding Playfair/serif for EDITORIAL is a deliberate Phase-2 decision, not a silent addition.
