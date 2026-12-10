# BingeWise — `/explore` Guest SSR Implementation Plan

**Date:** 2026-12-10
**Status:** Implemented 2026-12-10 (Phases 0–4, Phase 3a + 3b, guest-region follow-up). Phase 5 (deploy/GSC/measure) is ready to execute pending the deploy decision. See §9 for results and deviations.
**Parent plan:** [`IMPLEMENTATION-PLAN.md`](./IMPLEMENTATION-PLAN.md) §7.2
**Pattern precedent:** `/watchlists` SSR + `src/lib/watchlist-server.ts` (see [`PHASE-1-3-EXECUTION.md`](./PHASE-1-3-EXECUTION.md) follow-up section)

---

## 1. Objective

Server-render the first page of the guest trailer feed so `/explore` ships real titles/overview text in the initial HTML for guests and crawlers, without changing:

- signed-in users' personalized recommendations (same endpoint, same query key, same client fetch),
- the reel UX (scroll snap, pooled YouTube player, pull-to-refresh, infinite scroll),
- the page's indexing status (stays indexable; no `robots` change).

**Non-goals**

- SSR for authenticated users (their data is per-user and lives in `localStorage`; see §2).
- Personalized home page (home is already static SSR for guests — see §2.4).
- Targeting trend keywords until destination pages are crawlable (§6, Phase 3).

---

## 2. Current state (verified 2026-12-10)

### 2.1 Rendering today

- `src/app/(main)/explore/page.tsx` is `"use client"` and renders only `TrailerFeed`.
- `src/app/(main)/explore/layout.tsx` is a server layout with metadata (title `Explore`, canonical, OG). The route is in the sitemap (`src/app/sitemap.ts:20`, priority 0.8).
- `TrailerFeed` (`src/components/explore/TrailerFeed.tsx:70-125`) uses `useInfiniteQuery`:
  - query key `["trailers", userId, language, authStatus]`,
  - **disabled** until the client auth store resolves (`authStatus === "guest"`, or `"authenticated"` with a `userId`),
  - guest branch fetches `/api/backend/api/recommendations/guest?language=${lang}&region=${region}&contentType=trailers&limit=15`, then normalizes the backend object into a `ContentResponse` (lines 101–120: `totalCount = posts.length`, fields `success`/`message` synthesized by cast),
  - pagination via `nextCursor`/`hasMore` passthrough.
- Server HTML today: header + description + TrailerFeed's empty state ("Your recommendations are being prepared…", lines 446–453). **No titles, no overviews, no links.**

### 2.2 Auth model (why detection is the hard part)

- Client identity lives in `localStorage` (`src/stores/auth-store.ts`); `authStatus` starts `"restoring"`. If no local session exists, `restoreSession()` returns `false` and stays in `"restoring"` until the cookie-based revalidation decides (`auth-store.ts:199-206`, `src/components/providers.tsx:147-211`).
- Middleware (`src/middleware.ts`) independently gates on httpOnly `accessToken`/`refreshToken` cookies and refreshes expired access tokens. `/explore` is guest-allowed (line 15).
- **Identity transitions clear the query cache.** `AuthInitializer` subscribes to the auth store and calls `queryClient.clear()` whenever identity changes (`providers.tsx:135-143`) — including `restoring → guest`. Any seeding design must be verified against this (§5, Phase 0).

### 2.3 Guest endpoint reality check (live, 2026-12-10)

`GET https://api-bingewise.com/api/recommendations/guest?language=en&region=US&contentType=trailers`:

| `limit` | posts returned | `hasMore` |
|---|---|---|
| 3 | 2 | false |
| 15 | 3 | false |
| 50 | 11 | false |

- Response is a `ContentResponse`-shaped object (`posts`, `totalCount`, `nextCursor`, `hasMore`, …) **without** `success`/`message` — hence the client-side normalization noted above.
- Origin sends `Cache-Control: no-store` — whether Next's Data Cache honors `next.revalidate` over origin `no-store` must be spiked (Phase 0).
- Pool appears sampled/non-deterministic per call. SSR caching actually helps here: one cached set is stable for the TTL window.
- Every post carries `videoKey`, `postId`, `tmdbId`, `title`, `overview` — everything the card renders.

### 2.4 Home, for the record

`src/app/page.tsx` is a static server component; middleware redirects signed-in users from `/` to `/feed` (`middleware.ts:151-155`). Guests already get full SSR HTML. No home work is in scope.

### 2.5 Card rendering is SSR-safe — with one caveat

`TrailerCard` renders title/year/overview/YouTube link as plain HTML (`TrailerCard.tsx:154-191`); the player pool attaches via `useYoutubePlayer` effects (no `window` access in render — verified). Caveats:

- **No poster `<img>` is rendered at all** — the card is a player `<div>` over black. SSR HTML will contain text and the YouTube anchor, but no poster image and no video frame. The LCP/SEO win is crawlable text, not imagery.
- `useReelHeight` initializes `null` and measures in an effect (`src/hooks/use-reel-height.ts:19-21`) — deterministic initial render, safe.
- Title is an `<h3>`; Info is a `<button>` calling `router.push('/post/${tmdbId}?type=${type}')` (`TrailerFeed.tsx:381-386`) — **no crawlable anchor** (§6).

---

## 3. Design decisions

| # | Decision | Choice | Rationale / alternative rejected |
|---|---|---|---|
| D1 | Guest detection | `accessToken` cookie presence in the server page (`cookies()` from `next/headers`). No token → guest SSR; token → render shell, client fetches as today. | Matches middleware's own guest definition. Alternative (middleware-injected `x-bw-auth` header) is cleaner for refresh-only edges but adds coupling; revisit only if Phase 0 shows parity failures. Known edge: expired access token + valid refresh → cookie present → no SSR (degrades to today's behavior — safe). |
| D2 | Fetch params | Exactly the client's: `language=en&region=US&contentType=trailers&limit=15`. | Guests have no user locale; `getLanguageRegion(null)` already yields `en-US` client-side. Geo-derived region (e.g. `cf-ipcountry`) is a follow-up that must change server **and** client together to keep parity. |
| D3 | Cache | Anonymous fetch (no `Authorization`, no `X-Forwarded-For`), `next: { revalidate: 60 }`. | Per-visitor headers enter Next's fetch cache key and destroy sharing (watchlist lesson). Trade-off: backend rate-limit buckets by server IP — monitor `X-RateLimit-*` on the server fetch; if 429s appear, raise TTL or forward IP and accept per-visitor fetches. |
| D4 | Failure mode | Fail-open: any fetch error/non-200 → `null` → render today's shell; client fetches normally. Never 500, never change `robots`. | Same discipline as the watchlist metadata fix. |
| D5 | Seeding | Pass first page as a prop; `useInfiniteQuery` gets `initialData` **only when `authStatus === "guest"`**: `{ pages: [initialPage], pageParams: [null] }`. Global `staleTime` is already 5 min (`providers.tsx:34`), ≥ cache TTL. | Gating on `guest` prevents seeding a signed-in query with guest data in refresh-only edge cases. Signed-in path is byte-for-byte today's behavior. |
| D6 | Normalization parity | Server helper mirrors `TrailerFeed.tsx:101-120` exactly (bare-array fallback, synthesized counts, `nextCursor`/`hasMore` passthrough, full `ContentResponse` shape). | Prevents SSR/client shape drift reshuffling the feed on hydration. |
| D7 | Route mode | Accept `ƒ` (dynamic) for `/explore`. | `cookies()` opts out of static rendering. Data Cache still shares the backend read for 60s. Full-route caching is impossible while the client tree reads `useSearchParams`-adjacent auth state anyway (watchlist lesson). |

---

## 4. Files

| File | Change |
|---|---|
| `src/lib/explore-server.ts` | **New.** `fetchGuestTrailersForRender(): Promise<ContentResponse \| null>` — anonymous cached fetch + normalization (D3/D4/D6). |
| `src/app/(main)/explore/page.tsx` | Convert to async server component: cookie check (D1), server fetch, render existing header/description markup server-side, pass `initialPage` to `TrailerFeed`. Layout/metadata untouched. |
| `src/components/explore/TrailerFeed.tsx` | Accept `initialPage?: ContentResponse \| null` prop; guest-gated `initialData` (D5). Everything else unchanged. |
| `src/components/explore/TrailerCard.tsx` | Phase 3 only: title becomes a crawlable `<Link>` (§6). |
| `src/components/providers.tsx` | Contingency only: if Phase 0 shows `queryClient.clear()` wiping the seed on `restoring → guest`, exempt that single transition (public data; the clear exists to prevent cross-identity leakage, and guest→user still clears). |
| `src/app/sitemap.ts`, `explore/layout.tsx` | No change. |

---

## 5. Implementation phases

### Phase 0 — Spikes (½ day, blocking)

- [ ] **Cache spike:** in a scratch build, two GETs of `/explore` 10s apart → confirm identical post IDs and (via backend timing/logs) one upstream fetch. If origin `no-store` defeats `next.revalidate`, escalate: options are `cache: 'force-cache'` + route `revalidate`, or accept per-request fetch.
- [ ] **Seed-survival spike:** seed guest `initialData`, hard-load signed-out, confirm no spinner flash and **no** `/api/backend/...guest` request on mount (DevTools network). Specifically watch the `queryClient.clear()` on identity change (`providers.tsx:142`).
- [ ] **Hydration spike:** server-render the seeded feed; check console for hydration warnings (`useReelHeight`, player pool, `activeIndex` effects). Impressions analytics must fire only post-hydration (effect-only today — verify no double-fire).
- [ ] **Parity check:** back-to-back guest requests — server-fetched IDs vs client-fetched IDs (allow for backend sampling variance; investigate if systematically disjoint).

### Phase 1 — Server fetch + page conversion

- [ ] Create `src/lib/explore-server.ts` (D3/D4/D6), mirroring the watchlist-server result style.
- [ ] Rewrite `explore/page.tsx` as async server component (D1): cookie absent → fetch; present → `initialPage={null}`.
- [ ] Keep header/description markup identical (mobile/desktop classes included).

### Phase 2 — Client seeding

- [ ] Add `initialPage` prop to `TrailerFeed`; guest-gated `initialData` (D5).
- [ ] Confirm pagination still works from seeded `nextCursor` (note: live endpoint currently returns `hasMore: false` — pagination path may be untestable until backend pool grows; unit-check the wiring instead).
- [ ] Confirm pull-to-refresh and "You're all caught up" states unchanged.

### Phase 3 — Crawlable destinations (decision gate)

Pick one before claiming any SEO benefit beyond raw HTML text:

- **(a) Title links only:** `<h3>` title → `<Link href={/post/${tmdbId}?type=${type}}>` in `TrailerCard`. `/post/[id]` remains client-rendered (`post/[id]/page.tsx:1` `"use client"`, `PosterDetailContent` fetches in effects) — Google will JS-render it, but it's a thin destination.
- **(b) Title links + `/post/[id]` guest SSR** (same pattern as §3, larger scope — separate plan).
- **(c) Ship text-only SSR** (Phases 1–2) and defer linking; do not target trend terms.

Do **not** link to `/activity/item/{postId}` — that subtree is `noindex, nofollow` (`activity/layout.tsx:4`).

### Phase 4 — Verification

```bash
npm run typecheck && npm run build   # expect ƒ /explore, no errors
npx eslint <touched files>
```

Runtime matrix (production build):

| Scenario | Expected |
|---|---|
| Signed-out GET `/explore` (curl) | 200; ≥1 trailer title + overview in raw HTML; YouTube `href` present; canonical + title correct; one H1 |
| Signed-out hard load (browser) | No spinner flash; **no** guest recommendations request on mount; reel plays after hydration |
| Signed-in hard load (valid cookie) | Server renders shell (no guest fetch); personalized feed loads exactly as today; no guest flash |
| Backend down (`BACKEND_URL` → dead port) | 200 shell; client retries and recovers; no `robots` change |
| Pull-to-refresh / scroll | Unchanged behavior |

### Phase 5 — Ship & measure

- [ ] Deploy; resubmit `sitemap.xml`; request indexing for `/explore` in GSC.
- [ ] Week 1: watch backend logs for 429s on the guest endpoint from server IP; watch `/explore` LCP in CrUX/GSC.
- [ ] Days 14/28: judge on **indexed impressions and clicks for trend queries**, not raw impressions (parent plan §1). Rollback criterion: sustained 429s or hydration-error reports → revert to client-only page (single-prop gate makes this trivial: pass `initialPage={null}`).

---

## 6. Risks

| Risk | Mitigation |
|---|---|
| `queryClient.clear()` wipes seed on `restoring → guest` | Phase 0 spike; contingency edit in `providers.tsx` (§4) |
| Origin `no-store` defeats Data Cache → backend hit per request | Phase 0 spike with fallback options |
| Server-IP rate-limit bucket throttles all guests | 60s shared cache bounds the rate; monitor; raise TTL if needed |
| Refresh-only / expired-cookie edge renders wrong variant | D1 degrades to today's client behavior; D5 guest-gate prevents signed-in seeding |
| Hydration mismatch (reel height, player pool) | Phase 0 spike; deterministic initial renders verified in §2.5 |
| Analytics double-fire on SSR mount | Effects are client-only; verify in Phase 0 |
| Thin content: guest pool is 2–11 posts today | SSR still beats a placeholder; flag pool size to backend team (open question) |
| Investing before destinations are indexable | Phase 3 gate; (c) is an acceptable stopping point |

## 7. Open questions

1. Why does `limit=15` return ~3 posts with `hasMore: false`? Backend semantics (sampling? quality gate?) — ask backend team; SSR is correct regardless, but content depth affects whether `/explore` can rank.
2. Should guest region come from request geo headers? Requires coordinated server+client change (D2 follow-up).
3. TTL: 60s (match watchlists) vs 300s (match client `staleTime`)? Start at 60s; revisit with 429/LCP data.

## 8. Acceptance criteria

- [ ] Signed-out raw HTML for `/explore` contains real trailer titles/overviews (no JS execution needed to read them).
- [ ] Signed-out browser load makes zero guest-recommendations requests on mount and shows no spinner.
- [ ] Signed-in experience byte-identical to today (same endpoint/key/fetch timing; no guest flash).
- [ ] Backend outage degrades to today's shell + client fetch; indexing directives unchanged in all paths.
- [ ] `typecheck`, `build`, ESLint pass; `/explore` builds as `ƒ` with no prerender bailouts.
- [ ] (Phase 3a/b only) Card titles are crawlable anchors to an indexable destination.

**Estimate:** Phases 0–2 + 4: ~1–2 days including verification. Phase 3b (`/post/[id]` SSR): separate plan, size L.

---

## 9. Implementation record (2026-12-10)

Changes:

- `src/lib/explore-server.ts` (new): anonymous, 60s-cached guest fetch mirroring the client's normalization; `null` on any failure.
- `src/app/(main)/explore/page.tsx`: async server component; cookie check per D1; identical header/description markup.
- `src/components/explore/TrailerFeed.tsx`: `initialPage` prop seeding. **Deviation from D5 as written:** the gate is `authStatus !== "authenticated"`, not `=== "guest"` — during SSR the store is still `"restoring"`, and a guest-only gate would have rendered the empty state server-side. The server cookie check remains the primary guard; authenticated queries never receive the seed.
- `src/components/explore/TrailerCard.tsx`: Phase 3(a) — title is now a crawlable `<Link href={/post/${tmdbId}?type=${type}}>`.
- **Deviation from D2 (evidence-driven):** guest `limit` raised 15 → **100** in both the server fetch and the client guest branch. At small limits the US slate returned fallback cards with `videoKey: null`/`postId: null`, which the feed filters out entirely (guests saw an empty Explore). At 100 the backend returned playable posts. Slate composition rotates over time, so this may need revisiting; parity between server and client is preserved. Flagged for the backend team (open question 1).

Phase 0 spike results (stub backend + headless Chrome, 2026-12-10):

| Spike | Result |
|---|---|
| Data Cache vs origin `no-store` | **Pass** — two signed-out SSR requests produced one upstream hit (stub sent `Cache-Control: no-store`); second response ~0.02s vs ~0.19s |
| Seed survival (`queryClient.clear()`) | **Pass** — signed-out browser load: cards rendered, **zero** guest-API requests on mount, no spinner flash |
| Hydration | **Pass** — no hydration/console mismatch warnings in either scenario |
| Authed-cookie path | **Pass** — server makes no fetch (shell HTML); client fetches once with `limit=100` and renders cards |
| Backend-down | **Pass** — HTTP 200 shell, no `robots` change (verified against real backend env override) |

Verification (production build):

| Check | Result |
|---|---|
| `npm run typecheck`, `npm run build`, ESLint (touched files) | Passed; `/explore` builds as `ƒ` |
| Signed-out raw HTML (stub fixture) | 2 trailer cards, titles/overview visible, 2 `/post/{id}` links, 2 YouTube anchors, one H1, canonical intact |
| Signed-out raw HTML (live backend, during fallback-slate window) | Empty state — identical to today's client behavior for that slate; SSR renders cards whenever the slate contains playable posts |

Remaining: Phase 5 (deploy, GSC indexing request, 429/LCP monitoring, 14/28-day judgment) and optional Phase 3b (`/post/[id]` guest SSR). Nothing is committed.

### Phase 3b + follow-ups (2026-12-10, later session)

- **`/post/[id]` guest SSR implemented** (`src/lib/post-server.ts`, server `page.tsx`, `PostDetailChrome` client island): TMDB detail fetched server-side with the client's exact parameters (`append_to_response=videos,credits,recommendations` + watch/providers), 3600s shared cache, preferred-type-then-fallback resolution identical to the client loader, entity decoding parity with the `/api/tmdb` proxy. Results are discriminated (`ok`/`unavailable`/`error`): confirmed-nonexistent IDs get `noindex, follow` metadata; transient TMDB failures stay indexable with canonical. `PosterDetailContent` accepts seeded `initialMedia` and skips its loader only while the render locale matches the seed (`en-US`), so signed-in non-EN locales still refetch client-side; the modal surface is unchanged. Metadata now includes title/type, description, canonical `?type=`, and poster OG image.
  - Verified with a TMDB stub: movie page, TV fallback (no `?type=`), nonexistent ID (`noindex`), TMDB-down fresh ID (indexable generic metadata); headless-browser load shows seeded content with **zero** client `/api/tmdb` requests and no hydration errors. `TMDB_API_BASE_URL` env override added to the helper for stubbing (defaults to the real TMDB API).
- **Guest region (open question 2) implemented:** server reads `x-vercel-ip-country`/`cf-ipcountry` (US fallback, strict `^[A-Z]{2}$`), uses it for the SSR fetch, and passes it to `TrailerFeed` as `guestRegion` so later client guest fetches use the same region. Verified against the stub: no header → `region=US`, `x-vercel-ip-country: GB` → `region=GB`, separate cache entries, cards SSR'd in both cases. Signed-in locales unchanged.
- **Phase 5 monitoring prep:** SSR guest-fetch failures now log `[explore-ssr] ... status=... region=...` server-side (watch for 429s in Week 1).
- **TTL (open question 3):** kept at 60s pending post-deploy data.
- **E2E:** `e2e/explore.spec.ts` + `e2e/poster-detail-actions.spec.ts` could not run in this environment (Playwright's bundled Chromium is not installed; tests fail at browser launch/beforeEach, before any assertion). Equivalent coverage was provided by the headless-Chrome spikes above. One pre-existing ESLint warning in `PosterDetailContent` (`handleTrackClick` missing `id` dep) is untouched by this work.

Remaining: Phase 5 operational steps only — deploy/commit decision, GSC sitemap resubmit + indexing requests, Week-1 429/LCP watch, 14/28-day judgment.

### Phase 5 status (2026-12-10, later)

- **Committed and pushed** as `973955c SEO + SSR` (origin/master); production deploy went live within minutes.
- **Live verification:** `/post/550?type=movie` serves `Fight Club (Movie) | BingeWise` metadata (new SSR); `sitemap.xml` serves 30 URLs including 14 watchlists and `/alternatives/tv-time`. `/explore` SSR fetch runs in production (`initialPage` present in payload); it renders the empty state only while the live US guest slate contains no playable trailers — the GB slate (and GB-geo visitors) get playable cards SSR'd.
- **GSC (via Zernio):** `https://www.bingewise.net/sitemap.xml` is submitted, 0 errors/warnings. Zernio exposes no sitemap-submit operation, and Google re-downloads the sitemap on its own schedule (submitted count will update from 14 to 30). URL Inspection for `/explore` and `/post/550?type=movie` both report "URL is unknown to Google" (expected minutes after deploy). Request-indexing is not available via the API — use the inspection result links in the GSC UI if expedited discovery is wanted.
- **Still outstanding (operational):** Week-1 watch of `[explore-ssr]` server logs (429s) and `/explore` LCP; 14/28-day judgment on trend-query impressions/clicks.

### Guest empty-feed bugfix (2026-12-10, later)

Reported: guest Explore videos never load; guest feed doesn't refresh. Root causes:

1. The US guest trailer slate currently consists of fallback cards with `videoKey: null` (backend-side; GB/AU slates are playable). Our SSR seed faithfully rendered that slate, the feed filtered every card out, and the fresh seed (5-min `staleTime`) suppressed the client's own fetch — guests were stranded on the empty state with no recovery.
2. Feed pull-to-refresh didn't await the refetch (spinner flashed and reset instantly), and guest slates rotate slowly/alternate per request, so refresh often returned identical content and looked broken.

Fixes:

- `explore-server` + `TrailerFeed` guest branch: region escalation (geo → GB → AU) returning the first slate with ≥1 playable post; server returns `null` (no seed) when none is playable; client additionally refuses to seed a zero-playable page.
- Explore empty state gained a **Try again** button wired to the existing refresh path.
- Feed: `refresh()` now returns the refetch promise (spinner tracks the real fetch); guest refresh retries once when returned IDs are unchanged (lands on the alternate slate); guest feed limit alternates 25 ↔ 100 per fetch; feed empty state gained a **Try again** button.

Verified locally against the real backend: `/explore` SSR renders 10 playable cards with a mounted YouTube iframe and zero client guest-API calls; feed re-tap refresh fires and visibly changes titles. Proper fix for the empty US slate itself is backend-side (trailer pool for `region=US` guest recommendations).

**Backend fix + workaround removal (2026-12-10, later):** REST-API `VectorService.findSimilarPosts` now applies quality thresholds in SQL before `LIMIT` (strict, then relaxed fill) and popularity-weighted ordering for the zero-vector/guest branch — no Redis (the in-memory exclusion map suffices once the pool is large). The web GB/AU escalation and `limit=100` bump were then removed from `explore-server.ts` and `TrailerFeed` (back to single-region `limit=15`, mobile parity; stub-verified: exactly one backend request per region, cards SSR'd); the seed-playable gate and Try-again buttons remain as cheap resilience. Backend change is uncommitted in REST-API and not yet deployed; web removal is uncommitted in bingewise-web. Until the backend deploys, web guests may still hit the empty US slate (with Try-again recovery).
