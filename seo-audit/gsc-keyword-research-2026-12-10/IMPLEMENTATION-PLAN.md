# BingeWise — SEO Implementation Plan

**Built from:** `seo-audit/gsc-keyword-research-2026-12-10/README.md`
**Date:** 2026-12-10
**Scope:** 6 weeks of on-page, content, and indexing work based on the GSC findings.
**Status:** Phases 1–3 implemented 2026-12-10. See [`PHASE-1-3-EXECUTION.md`](./PHASE-1-3-EXECUTION.md). Phases 0, 4, and 5 remain operational/measurement work.

---

## 1. Objective

Move BingeWise from **ambiguous `binge*` visibility with zero non-brand clicks** to **qualified movie/TV discovery visibility with measurable non-brand clicks**.

### Success metrics (30 / 60 / 90 days)

| Metric | Today | 30 days | 60 days | 90 days |
|---|---:|---:|---:|---:|
| Non-brand clicks (28d) | 0 | ≥ 1 | ≥ 10 | ≥ 30 |
| Core-product query impressions (28d) | ~0 | any | 100+ | 500+ |
| `bingewise` brand clicks (28d) | 3 | stable/grow | grow | grow |
| Pages indexed for target intent | 3 | 5 | 7 | 10 |
| CTR on About / FAQ | 1.4% / 2.4% | ≥ 3% | ≥ 5% | ≥ 5% |

> Do **not** use raw impressions as the success metric. The last 28 days show impressions up 5× with clicks flat — that is the exact pattern this plan is designed to stop rewarding.

---

## 2. Principles

1. **One intent → one page.** No second page competing with `/` for recommendation intent or with `/watchlists` for watchlist intent.
2. **Fix what already ranks before building new pages.** About, FAQ, and five blog posts rank positions 6–17. Those are cheaper wins than new URLs.
3. **Never target `binge` head terms.** They are other brands, typos, or the generic verb. Ranking top-5 there produces 0 clicks.
4. **The title tag is the strongest relevance signal.** The current home title (`BingeWise: Find Your Next Binge`) is the single biggest contributor to wrong-intent matching.
5. **No claims we can't support.** In particular: no TV Time data import, no nested lists/tags, no "AI" claims that the product can't demonstrate.
6. **Ship, then measure 28 days.** GSC lags 2–3 days and recrawls on its own schedule. No conclusions before 14 days, no reversals before 28.

---

## 3. Phase 0 — Baseline and instrumentation (Day 1, before deploy)

**Goal:** make pre/post comparison possible.

- [ ] In GSC, save three query filter groups:
  - **Brand:** query contains `bingewise`
  - **Core product:** query matches regex `recommend|watchlist|what to watch|tracker|track movies|track tv|movie app|tv app`
  - **Noise:** query matches regex `bingewatch|bingespree|bingewatcher|bingemaster|binge\.lol|bingw|hingewatch|bingecat|bingepree|bingspree|bingebatch`
- [ ] Record the deploy date (2026-12-XX) as an annotation/note against the property.
- [ ] Export a baseline 28-day CSV (2026-11-11 → 2026-12-08) and keep it next to this plan.
- [ ] Confirm `http://www.bingewise.net/` 301s to `https://www.bingewise.net/` (GSC shows an HTTP page row).
- [ ] Confirm sitemap is still 0 errors after the previous fixes.

**Output:** baseline numbers + filter groups, so every later claim is testable.

---

## 4. Phase 1 — Relevance reset: metadata and copy (Days 2–7)

**Goal:** stop being classified as "another binge site." Highest impact per hour.

### 4.1 Home `/` — `src/app/page.tsx`

Current title: `BingeWise: Find Your Next Binge`
Problem: repeats `binge`, which is the exact ambiguous token pulling wrong traffic.

| Element | Current | Proposed |
|---|---|---|
| Title | `BingeWise: Find Your Next Binge` | `BingeWise — Personalized Movie & TV Recommendations` |
| H1 | `BingeWise: Find Your Next Binge` | `Personalized Movie & TV Recommendations` (brand stays in the logo above it) |
| Meta description | "Discover your next favorite TV show and movie…" | `BingeWise learns what you like and recommends movies and TV shows across Netflix, Prime Video, Disney+, and more. Build watchlists, track what you watch, and decide what to watch next.` |
| OG/Twitter title | same as title | same as new title |
| OG alt | `BingeWise – Find Your Next Binge` | `BingeWise – Personalized Movie & TV Recommendations` |

- [ ] Keep "Find your next binge" only as **supporting hero copy**, never in title/H1/OG title.
- [ ] Add the category phrase to the first paragraph: "BingeWise is a personalized movie and TV recommendation app…"
- [ ] Keep the FAQ schema; update the `What is BingeWise?` answer to lead with "personalized movie and TV recommendation app."
- [ ] Do **not** change the URL or canonical.

### 4.2 `/watchlists` — `src/app/(main)/watchlists/layout.tsx` + page/h1

Current title: `Watchlists` (generic, and the page ranks for the wrong intent).
Problem: 107 impressions, 0 clicks, top-5 for `binge list` / `binge watch`.

| Element | Proposed |
|---|---|
| Title | `Public Movie & TV Watchlists \| BingeWise` |
| Description | `Discover public movie and TV watchlists from the BingeWise community. Find what to watch next, share your own lists, and track movies and shows across streaming services.` |
| H1 (in page/client header) | `Movie & TV Watchlists` |
| Intro above the Discover grid | `Browse public watchlists for movies and TV shows, or create your own. BingeWise watchlists work across streaming services, and you can share or clone lists with friends.` |
| OG title/description | match title/description |
| Canonical | unchanged: `/watchlists` |

- [ ] Verify the intro renders in the **server HTML** (it must be crawlable, not client-only).
- [ ] Confirm guest Discover view still renders list cards in initial HTML (SSR already implemented — verify with `curl`).
- [ ] Do not add `binge` to the copy. Let those impressions decay.

### 4.3 `/legal/about` — `src/app/legal/about/page.tsx`

Ranks ~#5.9 with **1.43% CTR** — a title/description problem, not a ranking problem.

- [ ] Title: `About BingeWise | Movie & TV Recommendation App`
- [ ] Description: lead with free account, personalized recommendations, watchlists, streaming availability.
- [ ] H1 may stay `About BingeWise`; add category phrase in the opening paragraph.
- [ ] Keep canonical and OG URL.

### 4.4 `/legal/faq` — `src/app/legal/faq/page.tsx`

Ranks ~#5.9 with **2.44% CTR**.

- [ ] Title: `BingeWise FAQ | Recommendations, Watchlists & Streaming`
- [ ] Description: lead with the top three questions (`Is BingeWise free?`, `How does it work?`, `Which services are supported?`).
- [ ] Ensure FAQ answers still match `FAQPageJsonLd` content exactly (schema/visible-copy mismatch is a risk).

### 4.5 Blog index `/blog` — `src/app/blog/page.tsx`

- [ ] Title: `Movie & TV Blog | BingeWise` (currently just `Blog`).
- [ ] Keep description; add "watchlists" and "what to watch."
- [ ] **De-duplicate post data**: the index currently hardcodes a `posts` array that duplicates `src/lib/blog/posts.ts`. Import `BLOG_POSTS` instead so metadata and cards cannot drift.

### 4.6 Correctness fixes in existing posts — `src/lib/blog/posts.ts`

- [ ] `building-the-perfect-watchlist`: replace "BingeWatch supports nested lists and tags" with accurate BingeWise language (separate lists; no nested-list/tag claim unless verified).
- [ ] Audit the other four posts for competitor-brand references, unverifiable AI claims, and stale years.
- [ ] Add a short author/updated line if the design supports it.

**Phase 1 exit criteria:** all seven routes return the new title/H1/description in raw HTML (verified with `curl`, not a browser), canonicals unchanged, typecheck passes.

---

## 5. Phase 2 — Refresh the posts that already rank (Days 8–21)

**Goal:** convert positions 6–17 into clicks. These are near-wins, not new bets.

### 5.1 `best-movies-2026` (19 imp, pos 17.5, 0 clicks)

- [ ] Add an actual, dated list of films (10–15) with one-line reasons and where to watch.
- [ ] Add a "how to plan your 2026 watchlist" section linking to `/watchlists`.
- [ ] Update `date`/`datePublished` only if the content is genuinely refreshed; keep the URL.
- [ ] Retitle to match query language: `Best Movies to Watch in 2026` (keep "The").

### 5.2 `building-the-perfect-watchlist` (10 imp, pos 8.4)

- [ ] Expand into a real framework: separate lists by mood/occasion, monthly review, cross-service notes.
- [ ] Add a concrete BingeWise walkthrough (create list → add title → share/clone).
- [ ] Internal links: `/watchlists`, `/`, and `best-movies-2026`.
- [ ] Target phrase in H2s: "how to build a movie watchlist."

### 5.3 `streaming-fatigue-solutions` (4 imp, pos 7.5)

- [ ] Add specifics: number of services, time-to-decide, examples. Replace generic claims with concrete ones.
- [ ] Link to `/` and `/watchlists`.

### 5.4 `tv-series-to-binge-this-year` (2 imp, pos 8.0) and `hidden-gems-on-netflix` (1 imp, pos 6.0)

- [ ] Refresh with current titles and year; keep "binge" as editorial language only.
- [ ] Add internal links to product pages.

### 5.5 Internal link graph

- [ ] Every post → `/watchlists` and `/` with descriptive anchors ("build a movie watchlist", "get personalized recommendations").
- [ ] Home → two strongest posts.
- [ ] `/watchlists` → watchlist guide post.
- [ ] About → blog + `/watchlists`.

**Phase 2 exit criteria:** each post has a real list/framework, no unsupported claims, and at least two descriptive internal links.

---

## 6. Phase 3 — TV Time alternative page (Days 14–28)

**Goal:** capture time-sensitive, high-intent demand created by TV Time's shutdown (2026-07-15).

### Route

`src/app/alternatives/tv-time/page.tsx`
(If the domain prefers flat routes, `/tv-time-alternative` is acceptable — pick one and keep it.)

### Content spec

1. **H1:** `TV Time Is Gone: The Best TV Time Alternatives in 2026`
2. **Intro:** acknowledge the shutdown and what users lost (episode tracking, calendar, community, lists). No fear-mongering.
3. **"What BingeWise does":** watching / watched / want-to-watch tracking; cross-service watchlists; personalized recommendations from your taste and activity.
4. **"What BingeWise does not do":** explicit. If there is no TV Time import, say "BingeWise does not import your TV Time history." Do not imply migration.
5. **Honest comparison table:** BingeWise vs Trakt vs Serializd vs Simkl on tracking, calendar, community, recommendations, platforms. Only include cells we can verify.
6. **"How to switch":** recreate your list manually; start tracking; get recommendations. Keep it short and real.
7. **FAQ + `FAQPageJsonLd`:** `Is BingeWise a TV Time replacement?`, `Can I import my TV Time data?`, `Is BingeWise free?`, `Does BingeWise track episodes?`
8. **CTA:** app store links + `/watchlists`.

### Technical

- [ ] Unique title/description/canonical; OG image via `/api/og/static/tv-time-alternative` or the blog OG pattern.
- [ ] Add to `src/app/sitemap.ts` with a fixed `lastModified`.
- [ ] Add to the footer/Comapny links only if it fits the IA; otherwise link from blog and About.
- [ ] No thin content. If it can't be substantive, do not publish it.

**Phase 3 exit criteria:** page is indexed, has FAQ schema, is honest about import limits, and links to product.

---

## 7. Phase 4 — Comparisons and Explore decision (Days 28–45)

Only start this after Phase 1–3 have data.

### 7.1 Alternative pages (one at a time)

Order: `/alternatives/justwatch` → `/alternatives/letterboxd` → `/alternatives/trakt`.

Rules:
- Position BingeWise as **taste-based discovery + tracking**, not a replacement for availability search (JustWatch), film logging (Letterboxd), or scrobbling (Trakt).
- No five near-identical pages. Ship one, wait 2–4 weeks, then decide.
- Each page gets its own title, intro, comparison table, FAQ, and internal links.

### 7.2 `/explore` — prerequisite before any trend targeting

Current state: unknown to Google; initial HTML is a client-side "still personalizing" placeholder.

- [ ] Decide: server-render public trending titles (same pattern as the `/watchlists` SSR), or keep `/explore` out of the sitemap and stop treating it as a target.
- [ ] Recommended: SSR a public trending set with `revalidate`, then target `trending movies 2026` / `trending TV shows 2026`.
- [ ] Detailed design (guest-only SSR, seeding, spikes, acceptance criteria): [`EXPLORE-SSR-PLAN.md`](./EXPLORE-SSR-PLAN.md) (2026-12-10).
- [ ] Do **not** target trend keywords while the page renders a placeholder.

---

## 8. Phase 5 — Ship, index, measure (continuous)

### Deploy checklist

```bash
npm run typecheck
npm run lint        # if available
npm run build       # confirm static/route generation
```

Verify raw HTML for each changed route:

```bash
for p in / /watchlists /blog /blog/best-movies-2026 \
         /blog/building-the-perfect-watchlist /legal/about /legal/faq; do
  echo "=== $p ==="
  curl -sS -A "Mozilla/5.0 (compatible; Googlebot/2.1)" "https://www.bingewise.net$p" \
    | rg -o -i '<title>[^<]*</title>|<meta name="robots"[^>]*>|<link rel="canonical"[^>]*>|<h1[^>]*>[^<]*</h1>' | head -6
done
```

- [ ] Title/H1/description present in raw HTML (not only after JS).
- [ ] Canonicals unchanged and self-referential.
- [ ] `/watchlists` initial HTML includes the intro and list cards.
- [ ] `/alternatives/tv-time` in sitemap, 200, canonical correct.
- [ ] `noindex,follow` still on `/search` and `/feed`; `noindex,nofollow` on `/user/*`.

### GSC actions after deploy

- [ ] Resubmit `https://www.bingewise.net/sitemap.xml`.
- [ ] Request indexing (manual button) for `/`, `/watchlists`, `/blog`, the five posts, About, FAQ, and the TV Time page.
- [ ] Inspect `/explore` only after the SSR decision.
- [ ] Ignore the sitemap "indexed: 0" field; use Page Indexing + URL Inspection.

### Measurement cadence

| When | What to check |
|---|---|
| +3 days | Pages are recrawled; titles updated in SERP snippets |
| +14 days | First query impressions for `recommendation app`, `watchlist app`, `tv time alternative` |
| +28 days | Non-brand clicks vs baseline; CTR on About/FAQ; `binge*` impression share falling |
| +60 days | Which clusters produce impressions at positions 5–20; double down or prune |
| +90 days | Merge/prune pages with zero non-brand impressions; decide on service hubs |

**Do not** judge a change on 3–7 days of data. GSC lags and Google recrawls unevenly.

---

## 9. Task board

| # | Task | Phase | Files | Effort | Impact |
|---|---|---|---|---|---|
| 1 | GSC filter groups + baseline export | 0 | — | S | Enables measurement |
| 2 | Home title/H1/description/OG + first paragraph | 1 | `src/app/page.tsx` | S | **Highest** |
| 3 | `/watchlists` title/H1/intro/OG | 1 | `watchlists/layout.tsx`, page/client | S | **High** |
| 4 | About title/description | 1 | `legal/about/page.tsx` | XS | High (CTR) |
| 5 | FAQ title/description | 1 | `legal/faq/page.tsx` | XS | High (CTR) |
| 6 | Blog index title + de-duplicate posts | 1 | `blog/page.tsx` | S | Medium |
| 7 | Fix BingeWatch/nested-list claim | 1 | `lib/blog/posts.ts` | XS | Correctness |
| 8 | Refresh `best-movies-2026` | 2 | `lib/blog/posts.ts` | M | High |
| 9 | Expand `building-the-perfect-watchlist` | 2 | `lib/blog/posts.ts` | M | High |
| 10 | Internal link graph across posts + product | 2 | posts, home, watchlists, about | S | Medium |
| 11 | Refresh streaming-fatigue / TV-series / hidden-gems | 2 | `lib/blog/posts.ts` | M | Medium |
| 12 | Build `/alternatives/tv-time` | 3 | new route, sitemap, OG, schema | L | **High** |
| 13 | Comparison pages (JustWatch, Letterboxd, Trakt) | 4 | new routes | L each | Medium, later |
| 14 | `/explore` SSR decision + implementation | 4 | `explore/page.tsx`, TrailerFeed | L | Blocks trend terms |
| 15 | Deploy verification + GSC indexing requests | 5 | — | S | Necessary |
| 16 | 28-day review and prune/double-down | 5 | — | S | Necessary |

`XS` < 1h · `S` ~1–3h · `M` ~half day · `L` ~1–2 days

---

## 10. What NOT to do

- **Do not** target `binge`, `binge list`, `binge watch`, `bingewatch`, `bingespree`, `bingemaster`, `bingecat`, `bingepree`, `bingspree`, `bingebatch`, `binge.lol`, `hingewatch`, `bingw`.
- **Do not** optimize `/watchlists` for `binge list` because it currently ranks there. That is the false positive.
- **Do not** publish five thin `/alternatives/*` pages at once.
- **Do not** claim TV Time import, nested lists, tags, scrobbling, or offline features unless verified in the product.
- **Do not** turn on Next.js image optimization (project decision: keep `images.unoptimized: true`).
- **Do not** change `support@api-bingewise.com`; it is the canonical support address.
- **Do not** add `binge` back into title tags to chase impressions.

---

## 11. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Home rewrite hurts brand CTR | Keep `BingeWise` first in the title; keep the brand visual in the hero; monitor 14 days |
| Removing "binge" from the title loses the few current impressions | Those impressions produce 0 clicks; losing them is the goal |
| `/watchlists` SSR breaks guest Discover or list cards | Verify raw HTML with `curl` before and after deploy; fallback already exists |
| New comparison pages read as affiliate/thin | One page at a time, fair comparisons, real differences, no unverifiable claims |
| Schema/copy mismatch on FAQ | Keep `FAQPageJsonLd` fed from the same source as visible answers |
| GSC data misread (page rows don't reconcile) | Use direction and query examples, not summed page totals |

---

## 12. Definition of done

- [ ] Home, `/watchlists`, About, FAQ, Blog, and all posts return the new metadata in raw HTML with correct canonicals.
- [ ] No unsupported product claims remain in blog content.
- [ ] `/alternatives/tv-time` is live, indexed, honest, and in the sitemap.
- [ ] Sitemap has 0 errors; noindex policy verified on `/search`, `/feed`, `/following`, `/user/*`.
- [ ] GSC filter groups and a 28-day baseline exist.
- [ ] A +28-day review has been scheduled and will compare non-brand clicks, cluster impressions, and CTR — not raw impressions.
