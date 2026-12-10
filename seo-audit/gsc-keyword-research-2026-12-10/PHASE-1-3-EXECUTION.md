# Phases 1–3 Execution Record

**Date:** 2026-12-10
**Plan:** [`IMPLEMENTATION-PLAN.md`](./IMPLEMENTATION-PLAN.md)
**Scope:** Metadata relevance reset, blog content refresh, and the TV Time alternatives page.

---

## Summary

The site previously ranked for ambiguous `binge*` queries with zero non-brand clicks. Phases 1–3 replace the "Find Your Next Binge" framing with explicit movie/TV recommendation and watchlist language, refresh the blog with dated and verifiable content, and add an honest TV Time alternatives page for post-shutdown demand.

All work is in the working tree and was verified against a production build. No commit, push, or deploy was performed.

---

## Phase 1 — Relevance reset

| Route | New title | Notes |
|---|---|---|
| `/` | `BingeWise — Personalized Movie & TV Recommendations` | H1 changed to `Personalized Movie & TV Recommendations`; description leads with recommendations, watchlists, and tracking; OG/Twitter/alt updated; intro and `What is BingeWise?` FAQ rewritten. |
| `/watchlists` | `Public Movie & TV Watchlists \| BingeWise` | H1 changed from `Lists` to `Movie & TV Watchlists`; added a static crawlable intro above the tabs; Discover remains the guest default. |
| `/legal/about` | `About BingeWise \| Movie & TV Recommendation App` | Description leads with free account, recommendations, watchlists, and tracking; opening paragraph names the product category. |
| `/legal/faq` | `BingeWise FAQ \| Recommendations, Watchlists & Streaming` | Description leads with the three highest-intent questions; visible FAQ and `FAQPageJsonLd` remain the same source. |
| `/blog` | `Movie & TV Blog \| BingeWise` | H1 changed from `Blog` to `Movie & TV Blog`; description now includes watchlists and "what to watch." |

**Blog index de-duplication:** `src/app/blog/page.tsx` now imports `BLOG_POSTS` from `src/lib/blog/posts.ts` instead of maintaining a second hardcoded array. Cards use per-post OG images.

### Files

- `src/app/page.tsx`
- `src/app/(main)/watchlists/layout.tsx`
- `src/app/(main)/watchlists/watchlists-client.tsx`
- `src/app/legal/about/page.tsx`
- `src/app/legal/faq/page.tsx`
- `src/app/blog/page.tsx`

---

## Phase 2 — Blog content refresh

All five posts were refreshed with `updated` / `dateModified` fields, reviewed for unsupported claims, and given internal links to `/watchlists`, `/`, `/alternatives/tv-time`, and related posts.

### Post changes

- **`best-movies-2026`** — replaced generic copy with a dated editorial list (The Odyssey, Project Hail Mary, You Can See Everything, Hamnet, Tender Loving Care, The Secret Agent, Resident Evil, Exit 8, Rose of Nevada, Familiar Touch, Naza, Blue Heron, The Testament of Ann Lee, Pressure, and others), plus watchlist-planning and streaming-availability guidance.
- **`building-the-perfect-watchlist`** — expanded into a practical framework: separate lists by mood/occasion, short-list sizing, monthly review, and a concrete list → add → share/clone workflow. Removed the false "BingeWatch supports nested lists and tags" claim.
- **`streaming-fatigue-solutions`** — tightened around decision reduction, one cross-service watchlist, better feedback signals, and the ten-minute rule.
- **`hidden-gems-on-netflix`** — refreshed with specific underrated titles and region/availability caveats.
- **`tv-series-to-binge-this-year`** — refreshed with 2026 shows and service names, plus tracking guidance.

### AI / misinformation cleanup

- Removed the `BingeWatch` product-name error.
- Removed nested-list and tag claims that the product does not support.
- Softened unverifiable claims; retained TMDB coverage details (73 languages / 139 regions) as TMDB-supported locales.
- Clarified that watch tracking is title-level (`want to watch`, `watching`, `watched`).

### Files

- `src/lib/blog/posts.ts`
- `src/app/blog/[slug]/page.tsx`
- `src/app/sitemap.ts`
- `public/llms.txt`

---

## Phase 3 — TV Time alternatives page

**New route:** `/alternatives/tv-time`

The page targets post-shutdown TV Time demand honestly:

- Explains the July 15, 2026 shutdown and why there is no one-to-one replacement.
- Gives a decision framework: tracking depth, import support, calendar, discovery, community.
- States clearly that BingeWise does **not** import TV Time data and does **not** track individual episodes or offer a nightly release calendar.
- Compares BingeWise with Trakt, Serializd, and Simkl by job-to-be-done rather than claiming a feature sweep.
- Includes a migration checklist, FAQ, `FAQPageJsonLd`, app-store links, and CTAs to register and browse public watchlists.

### Wiring

- `src/app/sitemap.ts` — added `/alternatives/tv-time` with a fixed last-modified date.
- `src/app/api/og/static/[slug]/route.tsx` — added the `tv-time-alternative` OG image entry.
- `src/components/layout/Footer.tsx` — added `TV Time Alternatives` under Company.
- `src/app/blog/page.tsx` and `src/app/blog/[slug]/page.tsx` — added contextual links to the new page.
- `src/middleware.ts` — added `/alternatives` to guest-readable paths. Without this, the page returned a 307 to `/auth/login` for signed-out visitors and crawlers.

---

## Additional fixes made during verification

1. **Duplicate H1 on every page (mobile):** `src/components/layout/Header.tsx` rendered the BingeWise wordmark inside an `<h1>`, so pages had two H1s. Changed the wrapper to a `<span>`; each page now has one H1.
2. **No crawlable watchlist links:** `WatchlistCard` navigated with `router.push` on a `<div>`, so server-rendered Discover cards contained zero anchors. The watchlist name is now a real `<Link href="/watchlist/{id}">`.
3. **Wrong public feed endpoint:** `fetchPublicWatchlistsForRender` called `/api/watchlists`, which requires auth context. Switched to the public endpoint used by the guest proxy (`/api/watchlists/public`) so SSR actually returns data.
4. **`llms.txt` cleanup:** added Watchlists, Blog, and TV Time alternatives links; updated the TV Time comparison to reflect the shutdown and the no-import limitation.

---

## Verification

Run on 2026-12-10 against a production build:

| Check | Result |
|---|---|
| `npm run typecheck` | Passed |
| `npm run build` | Passed |
| `/` title / H1 / canonical | Correct, one H1 |
| `/watchlists` title / H1 / canonical | Correct, one H1, static intro present |
| `/watchlists` SSR cards | 17 public watchlists and 17 crawlable `/watchlist/{id}` anchors in initial HTML |
| `/blog` title / H1 / canonical | Correct |
| All five blog posts | Rendered with refreshed content, canonical, per-post OG, `dateModified` |
| `/alternatives/tv-time` | HTTP 200 signed out, canonical correct, 3 JSON-LD blocks including `FAQPage` |
| `/api/og/blog/best-movies-2026` | HTTP 200, `image/png`, ~181 KB |
| `/api/og/static/tv-time-alternative` | HTTP 200, `image/png`, ~237 KB |
| `/search`, `/feed`, `/following` | `noindex, follow` |
| `/user/*` | `noindex, nofollow` |
| `/explore`, `/watchlists`, `/alternatives/tv-time` | Indexable, no noindex |
| `sitemap.xml` | 200, 16 URLs, includes `/alternatives/tv-time` and `/watchlists` |
| `llms.txt` | 200, updated links and TV Time comparison |

---

## Follow-up (2026-12-10): SSR watchlist hardening

Review of the SSR public-watchlist implementation found seven issues; all were addressed:

1. **Transient failures no longer emit `noindex`.** `fetchWatchlistDetailForRender` returned `null` for every failure, and `generateMetadata` mapped that to `noindex, follow` — a backend blip during a crawl could deindex real pages. It now returns a discriminated result (`ok` / `unavailable` / `error`): only confirmed 403/404 (private, deleted, or token-gated) render `noindex,follow`; timeouts/5xx keep the page indexable with its canonical.
2. **Fetch cache is actually shared.** Per-visitor headers (`Authorization`, `X-Forwarded-For`) were part of Next's fetch cache key, so `revalidate: 60` missed on nearly every request and Googlebot IPs fed a per-IP rate limiter. The server now fetches anonymously (public view only — private/share-token lists resolve client-side with the visitor's own credentials) and the backend read is shared-cached for 60s.
3. **Detail route stays per-request (ƒ), deliberately.** `generateStaticParams` was tried and reverted: the client detail component reads tokens via `useSearchParams`, which bails to the Suspense fallback during prerendering, leaving shell-only HTML. Per-request rendering with the shared data cache keeps list content in the initial HTML.
4. **`/watchlists` is `force-dynamic`**, so a backend outage at deploy time cannot bake an empty Discover page into a static build. Backend reads remain 60s-cached, and a failed SSR fetch is distinguished from a genuinely empty feed (`ok` flag) so the client retries instead of showing "No public lists yet."
5. **Signed-in users land on My Lists.** The tab defaulted from the auth store before session restore (`"restoring"`), pinning everyone to Discover. It now defaults to Discover (matching server HTML) and flips to My Lists when auth resolves, unless the user already picked a tab.
6. **Poster previews are server-rendered.** The top 24 cards get poster paths from the cached detail reads, so SSR HTML contains real images (93 TMDB images, 0 ghost frames across 17 cards) instead of an N+1 client fetch per card.
7. **Thin lists stay out of the index and sitemap.** Public watchlists need ≥5 items to be indexable (`MIN_INDEXABLE_WATCHLIST_ITEMS` in `src/lib/watchlist-indexing.ts`); shorter lists remain crawlable (`noindex, follow`). The sitemap now lists the 14 qualifying `/watchlist/{id}` URLs (30 URLs total) with real `updatedAt` lastmod values.

### Verification (follow-up)

| Check | Result |
|---|---|
| `npm run typecheck`, `npm run build`, ESLint (touched files) | Passed |
| `/watchlists` | 200; 17 anchors; 93 TMDB images; 0 ghost frames; one H1 |
| `/watchlist/30` (public, 6 items) | 200; `index, follow`; canonical correct; H1 + item titles in visible HTML |
| `/watchlist/13` (public, 3 items) | 200; `noindex, follow`; content still SSR'd |
| `/watchlist/99999999` (missing) | 200; `noindex, follow`; no canonical |
| Backend-down simulation (`BACKEND_URL` → dead port) | `/watchlist/30`: no `robots` meta (indexable), canonical preserved. `/watchlists`: no false empty-state (client retries) |
| `sitemap.xml` | 200; 30 URLs including 14 watchlist entries |

---

## Remaining operational work (Phases 0, 4, 5)

These require deploy access or elapsed time, not more code:

1. Deploy the working tree.
2. Confirm `http://www.bingewise.net/` 301s to `https://www.bingewise.net/`.
3. Resubmit `https://www.bingewise.net/sitemap.xml` in GSC.
4. Request indexing for `/`, `/watchlists`, `/blog`, the five posts, About, FAQ, and `/alternatives/tv-time`.
5. Save the GSC query filter groups and 28-day baseline described in Phase 0.
6. Recheck in 14 days; judge at 28 days on non-brand clicks, cluster impressions, and CTR — not raw impressions.
7. Decide the `/explore` SSR question in Phase 4 before targeting any trend terms.
