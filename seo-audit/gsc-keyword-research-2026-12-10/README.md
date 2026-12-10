# BingeWise — GSC keyword research

**Date:** 2026-12-10  
**Property:** `sc-domain:bingewise.net` (Google Search Console, connected through Zernio MCP)  
**Window:** 2026-09-08 → 2026-12-08 (last 3 months, web search)  
**Data note:** Search Console settles its final 2–3 days, so 2026-12-08 is the last usable date.

## TL;DR

- **25 clicks / 345 impressions / 7.25% CTR / avg position 18.1** in the window.
- **Almost all query-level impressions are wrong-intent “binge*” searches**, not BingeWise product searches. Of the 42 queries GSC exposes, 164 of 172 impressions are competitor/ambiguous `binge*` terms, 5 are `bingewise`, and 3 are movie/trending content; the only 3 clicks came from `bingewise`.
- **`/watchlists` is a false positive:** 107 impressions, 0 clicks, avg position 11.2. It ranks top-5 for `binge list`, `binge watch`, and `bingewatch` — other brands/ambiguous intent, not BingeWise.
- **Recent impression growth is low-quality:** last 28 days 249 impressions vs 48 in the prior 28, but clicks only 9 vs 7. More people are seeing the site for `binge*` queries, not more buyers.
- **Do not chase `binge`, `binge list`, `binge watch`, `bingewatch`, `bingespree`, etc.** Target BingeWise + clear movie/TV discovery, watchlist, and tracking intent instead.
- **Best near-term targets:** `movie/TV recommendation app`, `what to watch app`, `movie/TV watchlist app`, `track movies and TV shows`, the existing near-win blog posts, and a **TV Time alternative** page (TV Time shut down 2026-07-15).
- **Blocker for trend terms:** `/explore` is still unknown to Google and its initial HTML is a client-side personalization placeholder. Do not target `trending movies/shows` with it until it is server-rendered like `/watchlists`.

## 1. What GSC shows

### Totals

| Metric | Value |
|---|---:|
| Clicks | 25 |
| Impressions | 345 |
| CTR | 7.25% |
| Avg. position | 18.13 |
| Days with impressions | 69 of 91 |

### Trend: prior 28 days vs last 28 days

| Window | Clicks | Impressions |
|---|---:|---:|
| 2026-10-14 → 2026-11-10 | 7 | 48 |
| 2026-11-11 → 2026-12-08 | 9 | 249 |

Impressions grew ~5× while clicks barely moved. That is the signature of ranking for broad, irrelevant terms — not growing qualified demand.

### Queries (top 15 by impressions)

| Query | Clicks | Impr. | CTR | Avg. pos | What it really is |
|---|---:|---:|---:|---:|---|
| binge list | 0 | 26 | 0% | 4.81 | Ambiguous / other “binge” brand |
| binge watch | 0 | 19 | 0% | 5.42 | Ambiguous verb / other brand |
| bingewatch | 0 | 18 | 0% | 26.67 | Competitor/typo brand |
| bingespree | 0 | 14 | 0% | 35.00 | Competitor/typo brand |
| binge | 0 | 13 | 0% | 24.15 | Ambiguous |
| binge watcher | 0 | 10 | 0% | 81.60 | Ambiguous / unrelated |
| bingewatch com | 0 | 8 | 0% | 5.12 | Competitor/typo brand |
| binge-watcher | 0 | 7 | 0% | 83.00 | Competitor/typo brand |
| binge spree | 0 | 6 | 0% | 24.67 | Competitor/typo brand |
| bingewatcher | 0 | 6 | 0% | 50.33 | Competitor/typo brand |
| bingewise | 3 | 5 | 60% | 1.00 | **Brand — protect** |
| bingemaster | 0 | 3 | 0% | 54.00 | Competitor/typo brand |
| binge-watch | 0 | 2 | 0% | 3.00 | Ambiguous |
| binge tv | 0 | 2 | 0% | 7.00 | Ambiguous |
| binge-watched | 0 | 2 | 0% | 31.00 | Ambiguous |

Full classification: `gsc-queries-annotated.csv`.

**Important:** the query table is partial. The 42 exposed queries sum to 172 impressions, while the property total is 345. GSC omits/anonymizes low-volume queries and some query data. Use the query table for direction and examples, not for exact totals.

### Pages

| Page | Clicks | Impr. | CTR | Avg. pos |
|---|---:|---:|---:|---:|
| `https://www.bingewise.net/` | 22 | 202 | 10.89% | 22.63 |
| `https://www.bingewise.net/watchlists` | 0 | 107 | 0% | 11.21 |
| `https://www.bingewise.net/legal/about` | 1 | 70 | 1.43% | 5.94 |
| `https://www.bingewise.net/legal/faq` | 1 | 41 | 2.44% | 5.90 |
| `https://www.bingewise.net/blog/best-movies-2026` | 0 | 19 | 0% | 17.47 |
| `https://www.bingewise.net/legal/terms` | 0 | 12 | 0% | 9.17 |
| `https://www.bingewise.net/legal/account-deletion` | 0 | 11 | 0% | 7.00 |
| `https://www.bingewise.net/legal/privacy` | 0 | 11 | 0% | 12.64 |
| `https://www.bingewise.net/blog/building-the-perfect-watchlist` | 0 | 10 | 0% | 8.40 |
| `https://www.bingewise.net/blog` | 0 | 5 | 0% | 8.60 |
| `http://www.bingewise.net/` | 1 | 4 | 25% | 2.50 |
| `https://www.bingewise.net/blog/streaming-fatigue-solutions` | 0 | 4 | 0% | 7.50 |
| `https://www.bingewise.net/blog/tv-series-to-binge-this-year` | 0 | 2 | 0% | 8.00 |
| `https://www.bingewise.net/blog/hidden-gems-on-netflix` | 0 | 1 | 0% | 6.00 |

**Data caveat:** page rows sum to 499 impressions while the property total is 345. The individual page numbers match the GSC CSV export, but the totals do not reconcile. Use page-level numbers directionally; do not add them up.

**HTTP duplicate:** this is a domain property (`sc-domain:bingewise.net`), so `http://www.bingewise.net/` appears as a separate page row (4 impressions, 1 click, position 2.5). Confirm it 301s to HTTPS and that Google selects the HTTPS canonical. The HTTPS home inspection currently shows matching user/Google canonicals, which is a good sign.

### Devices

| Device | Clicks | Impr. | CTR | Avg. pos |
|---|---:|---:|---:|---:|
| Mobile | 19 | 107 | 17.76% | 12.08 |
| Desktop | 6 | 218 | 2.75% | 22.50 |
| Tablet | 0 | 20 | 0% | 2.85 |

Mobile is the stronger surface. Desktop has the most impressions but poor position/CTR — a symptom of broad `binge*` matching, not a reason to write desktop-only content.

### Countries (top)

| Country | Clicks | Impr. | CTR | Avg. pos |
|---|---:|---:|---:|---:|
| United States | 15 | 98 | 15.31% | 21.99 |
| Tanzania | 2 | 5 | 40% | 5.60 |
| Turkey | 1 | 6 | 16.67% | 4.50 |
| Algeria | 1 | 6 | 16.67% | 5.00 |
| Indonesia | 1 | 4 | 25% | 2.25 |
| Czechia | 1 | 4 | 25% | 4.50 |
| Spain | 1 | 3 | 33.33% | 2.67 |
| New Zealand | 0 | 25 | 0% | 4.56 |
| Canada | 0 | 14 | 0% | 24.00 |
| United Kingdom | 0 | 14 | 0% | 38.07 |
| India | 0 | 12 | 0% | 8.67 |
| France | 0 | 12 | 0% | 25.25 |

The US is the only market with meaningful clicks. NZ/CA/UK/IN/FR have impressions but no clicks — again consistent with broad, low-intent matching.

## 2. Diagnosis

### 2.1 You are being found for the wrong word

The brand name contains “Binge”. Google is matching BingeWise to `binge`, `binge watch`, `bingewatch`, `bingespree`, `bingemaster`, `binge.lol`, and similar queries. Those searchers are usually looking for something else: another streaming brand, a typo of a competitor, or the generic verb “binge-watch”.

Evidence:

- 164 of 172 exposed query impressions are competitor/ambiguous `binge*` terms; 5 are `bingewise`; 3 are movie/trending content.
- The only query with clicks is `bingewise` (#1, 60% CTR). Non-brand clicks are 0 in the exposed query data.
- Non-brand clicks are effectively zero.
- The homepage title is **“BingeWise: Find Your Next Binge”**, which reinforces the ambiguous `binge` association.

This is not a traffic problem yet. It is a **relevance and intent problem**.

### 2.2 `/watchlists` is ranking for the wrong thing

`/watchlists` has 107 impressions at avg position 11.2 and **0 clicks**. It ranks:

- `binge list` — position 4.8, 26 impressions
- `binge watch` — position 3.8, 11 impressions
- `bingewatch` — position 8.1, 13 impressions
- `bingespree` — position 11.4, 5 impressions

Those are not “public movie and TV watchlists” searches. The page is a high-ranking false positive. Do not “optimize” it for `binge list`.

The right move is to make the page unmistakably about **movie and TV watchlists** and let the `binge*` impressions fade.

### 2.3 The blog has real near-wins

The blog is small but relevant:

- `building-the-perfect-watchlist`: 10 impressions, avg pos 8.4
- `streaming-fatigue-solutions`: 4 impressions, avg pos 7.5
- `tv-series-to-binge-this-year`: 2 impressions, avg pos 8.0
- `hidden-gems-on-netflix`: 1 impression, avg pos 6.0
- `best-movies-2026`: 19 impressions, avg pos 17.5

These are the closest thing to qualified visibility. They are also thin: the “best movies” post has no actual movie list, and the watchlist post contains an incorrect competitor-brand reference (“BingeWatch supports nested lists and tags”). Fixing those is higher ROI than chasing `binge` terms.

### 2.4 `/explore` is not ready to target anything

URL Inspection says `/explore` is **unknown to Google**. The live initial HTML contains:

> “Your recommendations are being prepared — we’re still personalizing Explore. Check back in a moment.”

`TrailerFeed` is client-rendered. That means Googlebot sees a placeholder, not trending titles. The page is in the sitemap but has no crawlable content. Do not target `trending movies 2026` or `trending TV shows 2026` with `/explore` until it server-renders public content (the same treatment `/watchlists` now gets).

### 2.5 Indexing is not the main problem

URL Inspection:

| URL | Status | Last crawl |
|---|---|---|
| `/` | Submitted and indexed; canonical matches | 2026-11-23 |
| `/watchlists` | Submitted and indexed; canonical matches | 2026-11-24 |
| `/blog/best-movies-2026` | Submitted and indexed; canonical matches | 2026-11-16 |
| `/explore` | Unknown to Google | — |
| `/search` | Unknown to Google | — |
| `/feed` | Unknown to Google | — |

The sitemap (`https://www.bingewise.net/sitemap.xml`) was last submitted 2026-12-10, downloaded successfully, with 0 errors and 0 warnings, 14 URLs submitted. The sitemap report’s “indexed: 0” is not reliable; use the Pages report and URL Inspection.

The immediate issue is that the recent fixes have not been crawled yet. Home was last crawled 2026-11-23, `/watchlists` 2026-11-24, and the blog post 2026-11-16 — all before the changes.

## 3. Keyword strategy

### 3.1 The principle

One intent → one page. Win the brand and the product category first. Do not compete for `binge` head terms.

BingeWise is not a “binge” site. It is a **personalized movie and TV recommendation app with watchlists and watch tracking**. Every target should sound like that.

### 3.2 Priority tiers

| Tier | Cluster | Target examples | Best page | When |
|---|---|---|---|---|
| 0 | Brand | `bingewise`, `bingewise app` | `/` | Now |
| 1 | Core recommendation | `movie recommendation app`, `tv show recommendation app`, `what to watch app`, `personalized movie recommendations` | `/` | Now |
| 2 | Watchlist / tracking | `movie watchlist app`, `tv show watchlist app`, `watchlist app for streaming services`, `track movies and tv shows` | `/watchlists` | Now |
| 3 | TV Time opportunity | `tv time alternative`, `apps like tv time`, `tv time replacement` | New `/alternatives/tv-time` | Now / next 30 days |
| 4 | Comparison | `justwatch alternative`, `letterboxd alternative`, `trakt alternative`, `reelgood alternative` | New `/alternatives/*` | Days 30–60 |
| 5 | Content | `best movies to watch in 2026`, `how to build a movie watchlist`, `streaming fatigue` | Existing blog posts | Now |
| 6 | Explore / trends | `trending movies 2026`, `what to watch on netflix tonight` | `/explore` or service hubs | Only after SSR |

Full list: `keyword-targets.csv` (45 rows, with intent, target page, demand signal, and notes).

### 3.3 Do not target

`binge`, `binge list`, `binge watch`, `binge-watch`, `binge watcher`, `bingewatch`, `bingewatch com`, `bingespree`, `bingemaster`, `bingecat`, `bingepree`, `bingspree`, `bingebatch`, `binge.lol`, `binge live tv guide`, `bingw`, `hingewatch`.

Why:

- Wrong brand or typo intent.
- Top-5 rankings already produce 0 clicks.
- The audience is not looking for BingeWise.
- Chasing these terms keeps the site associated with the wrong entity.

You can still use “binge-worthy” as natural editorial language in a post. Do not make it a page’s primary target.

### 3.4 The TV Time opportunity

TV Time shut down on **2026-07-15**. Millions of users looked for replacements, and the search results are full of “TV Time alternatives” listicles. This is a rare, high-intent, time-sensitive opportunity that fits BingeWise’s tracking + recommendation combination.

Recommended page: `/alternatives/tv-time`

What it should say:

- Acknowledge TV Time’s shutdown and what users lost (episode tracking, community, watchlists).
- Explain what BingeWise does: watching / watched / want-to-watch tracking, cross-service watchlists, and taste-based recommendations.
- Be explicit about what BingeWise does **not** do. If there is no TV Time import, say so. Do not imply data migration.
- Compare honestly with Trakt, Serializd, Simkl, and other alternatives.
- Link to the app stores and to `/watchlists`.

Only publish this if the page is substantive. A thin “TV Time alternative” page will not rank against the existing coverage.

## 4. Page-by-page target map

| Page | Primary target | Supporting terms | Readiness | Action |
|---|---|---|---|---|
| `/` | `movie and tv recommendation app` | `what to watch app`, `personalized movie recommendations`, `what should I watch tonight` | Indexed; title is brand-led but “binge”-heavy | Rewrite title/description to include the category; add category phrase to H1 subcopy and first paragraph |
| `/watchlists` | `movie and tv watchlist app` | `public watchlists`, `watchlist app for streaming services`, `share watchlist` | Being SSR’d; needs recrawl | Change title/H1/intro from generic “Watchlists” to “Movie & TV Watchlists” |
| `/explore` | `trending movies and TV shows` | `new releases`, `what to watch` | Not crawlable (client placeholder) | SSR public trending content before targeting |
| `/blog/building-the-perfect-watchlist` | `how to build a movie watchlist` | `movie watchlist app`, `cross-service watchlist` | Indexed; pos 8.4; thin; contains “BingeWatch” error | Expand, fix brand/feature claims, add product screenshots and internal links |
| `/blog/best-movies-2026` | `best movies to watch in 2026` | `best movies to stream in 2026` | Indexed; pos 17.5; no actual list | Rewrite with a real, dated list and streaming context |
| `/blog/streaming-fatigue-solutions` | `streaming fatigue` | `too many streaming services`, `what to watch` | Indexed; pos 7.5 | Strengthen with examples/data; link to `/` and `/watchlists` |
| `/blog/tv-series-to-binge-this-year` | `best tv shows to binge 2026` | `tv series to watch 2026` | Indexed; pos 8.0 | Add current shows and a clear list format |
| `/blog/hidden-gems-on-netflix` | `hidden gems on netflix 2026` | `underrated netflix movies` | Indexed; pos 6.0 | Refresh with current titles and year |
| `/legal/about` | `about bingewise` | `bingewise movie app` | Pos 5.9, 1.43% CTR | CTR fix: title/meta should describe the product, not just “About” |
| `/legal/faq` | `bingewise faq` | `how does bingewise work`, `is bingewise free` | Pos 5.9, 2.44% CTR | CTR fix: title/meta with the top questions |
| New `/alternatives/tv-time` | `tv time alternative` | `apps like tv time`, `tv time replacement` | Not built | Build a fair, substantive page |
| New `/alternatives/justwatch` | `justwatch alternative` | `justwatch vs bingewise` | Not built | Build after the TV Time page |
| New `/alternatives/letterboxd` | `letterboxd alternative` | `letterboxd for tv shows` | Not built | Build after the TV Time page |
| New `/alternatives/trakt` | `trakt alternative` | `trakt vs bingewise` | Not built | Build after the TV Time page |

## 5. Concrete on-page changes

### 5.1 Home

Current title: `BingeWise: Find Your Next Binge`

Recommended title:

> `BingeWise — Personalized Movie & TV Recommendations`

or

> `BingeWise: Movie & TV Recommendations for What to Watch Next`

Recommended description:

> `BingeWise learns what you like and recommends movies and TV shows across Netflix, Prime Video, Disney+, and more. Build watchlists, track what you watch, and decide what to watch next.`

Keep “Find your next binge” as a supporting line in the hero if it fits the brand voice. Do not make it the title tag; it is the single strongest signal pulling in the wrong `binge*` queries.

Add the category phrase to the H1 subcopy or the first paragraph, e.g.:

> “BingeWise is a personalized movie and TV recommendation app. Tell us what you like, and we’ll surface titles across your streaming services.”

### 5.2 `/watchlists`

Current title: `Watchlists`

Recommended title:

> `Public Movie & TV Watchlists | BingeWise`

Recommended description:

> `Discover public movie and TV watchlists from the BingeWise community. Find what to watch next, share your own lists, and track movies and shows across streaming services.`

Recommended H1:

> `Movie & TV Watchlists`

Add a crawlable intro above the Discover grid:

> “Browse public watchlists for movies and TV shows, or create your own. BingeWise watchlists work across streaming services, and you can share or clone lists with friends.”

This directly targets the intent the page already ranks for — just the right version of it.

### 5.3 About and FAQ (CTR wins)

Both rank around position 6 with very low CTR. Small title/meta changes can produce clicks without new content.

- About title: `About BingeWise | Movie & TV Recommendation App`
- About description: mention free account, personalized recommendations, watchlists, and streaming availability.
- FAQ title: `BingeWise FAQ | Recommendations, Watchlists & Streaming`
- FAQ description: lead with the top questions (`Is BingeWise free?`, `How does it work?`, `Which services are supported?`).

### 5.4 Blog fixes

- `building-the-perfect-watchlist`: replace “BingeWatch supports nested lists and tags” with accurate BingeWise language. BingeWise lets you create separate lists; do not claim nested lists/tags unless the product supports them.
- `best-movies-2026`: add an actual, dated list of films with a short reason for each and where to watch. Update the published/updated date. A “best movies” page without movies will not hold position 17, let alone improve.
- Add internal links from every post to `/watchlists` and `/` with descriptive anchors (“build a movie watchlist”, “get personalized recommendations”).
- Link from `/watchlists` and home to the two strongest posts.

### 5.5 `/explore`

Before targeting `trending movies` or `trending TV shows`, make `/explore` server-render a public, crawlable set of trending titles (same pattern as the new `/watchlists` SSR). Right now Google sees a loading placeholder. This is a prerequisite, not a nice-to-have.

### 5.6 New comparison pages

Start with `/alternatives/tv-time`. If it works, build `/alternatives/justwatch`, `/alternatives/letterboxd`, and `/alternatives/trakt`. Keep each page fair, specific, and honest about where the competitor is stronger. Do not publish five near-identical pages.

## 6. Indexing and GSC actions

### Already true

- GSC property is connected and returning data through the API.
- Sitemap is submitted, downloaded successfully, 0 errors, 0 warnings, 14 URLs.
- Home, `/watchlists`, and `/blog/best-movies-2026` are indexed with matching canonical.
- `/search` and `/feed` are unknown to Google (consistent with noindex intent).

### After the next deploy

1. **Request indexing in GSC** for:
   - `https://www.bingewise.net/`
   - `https://www.bingewise.net/watchlists`
   - `https://www.bingewise.net/blog/best-movies-2026`
   - `https://www.bingewise.net/blog/building-the-perfect-watchlist`
   - `https://www.bingewise.net/blog/streaming-fatigue-solutions`
   - `https://www.bingewise.net/blog/hidden-gems-on-netflix`
   - `https://www.bingewise.net/blog/tv-series-to-binge-this-year`
   - `https://www.bingewise.net/legal/about`
   - `https://www.bingewise.net/legal/faq`
   - any new `/alternatives/*` page
2. **Inspect `/explore`** after SSR. Confirm the initial HTML contains actual titles, then request indexing.
3. **Confirm the noindex policy** in the Page Indexing report for `/search`, `/feed`, `/following`, and `/user/*`.
4. **Ignore the sitemap “indexed” count.** Use Pages / URL Inspection.
5. **Create GSC filter groups**:
   - Brand: query contains `bingewise`
   - Core product: query contains `recommend`, `watchlist`, `what to watch`, `tracker`, `movie`, `tv`
   - Noise: query matches regex `bingewatch|bingespree|bingewatcher|bingemaster|binge\.lol|bingw|hingewatch|bingecat|bingepree|bingspree|bingebatch`
6. **Annotate the deploy date** in GSC (or keep a dated note) so pre/post comparisons are possible.

## 7. 30 / 60 / 90 day plan

### Days 1–7

- Deploy the `/watchlists` SSR and metadata changes.
- Update home title/description and first paragraph.
- Update `/watchlists` title/H1/intro.
- Fix the “BingeWatch” error and unsupported nested-list/tag claim in the watchlist post.
- Request indexing for changed URLs.
- Set up the brand/core/noise GSC filters.

### Days 8–30

- Refresh `best-movies-2026` with a real list and update date.
- Expand `building-the-perfect-watchlist` and add internal links.
- Improve About/FAQ titles and descriptions for CTR.
- Build `/alternatives/tv-time`.
- Decide whether to SSR `/explore` public trending content.

### Days 31–60

- Build `/alternatives/justwatch`, `/alternatives/letterboxd`, and `/alternatives/trakt` if the TV Time page earns impressions.
- Refresh `streaming-fatigue-solutions`, `tv-series-to-binge-this-year`, and `hidden-gems-on-netflix`.
- Add a “what to watch on [service]” hub only if you can keep it current and unique.
- Review GSC queries for new non-brand terms; map each to one page.

### Days 61–90

- Double down on pages with non-brand impressions and positions 5–20.
- Merge or prune pages that still have zero non-brand impressions after 60–90 days.
- Consider a tracking-first landing page if `track movies and tv shows` / `movie tracker app` show traction.
- Review comparison pages for accuracy and update dates.

## 8. How to measure success

Track these in GSC Performance, comparing 28 days before vs 28 days after each change:

- **Non-brand clicks** (filter out `bingewise` and the noise regex). The first goal is any sustained non-brand clicks.
- **Brand clicks** — should stay stable or grow.
- **Query impressions** for the core clusters.
- **Average position** for target queries — target positions 5–20 first, not #1.
- **CTR** for pages already ranking (About, FAQ, blog posts).
- **Indexed pages** for `/watchlists`, `/explore`, and new pages.

Do not judge a change before 2–4 weeks. Search Console data is delayed, and Google needs to recrawl.

## 9. Limitations

- **GSC has no search volume.** It only shows queries where the site already appeared. Use Google Ads Keyword Planner, Ahrefs, Semrush, or a similar tool to size the new targets before investing heavily.
- **Query rows are incomplete/anonymized.** The exposed queries sum to 172 impressions vs 345 total. Treat the query table as directional.
- **Page rows do not reconcile** with the property total (499 vs 345). Use page-level numbers directionally.
- **The current data predates the fixes.** Home was last crawled 2026-11-23, `/watchlists` 2026-11-24, and the main blog post 2026-11-16. The effect of the recent changes is not in this dataset.
- **TV Time demand is external.** The shutdown date and search interest are from public coverage, not from GSC. Verify the current competitive landscape before publishing.
- **`/explore` is not crawlable today.** Any trend-keyword recommendation depends on fixing that first.

## 10. Files

- `raw/` — the original GSC CSV exports (Filters, Chart, Queries, Pages, Countries, Devices, Search appearance).
- `gsc-queries-annotated.csv` — all 42 exposed queries with intent class and verdict.
- `keyword-targets.csv` — 45 prioritized keyword targets with intent, target page, demand signal, and notes.

## Bottom line

The site does not have a traffic problem yet; it has a **relevance problem**. Google knows BingeWise as “another binge site” and shows it for ambiguous `binge*` queries that produce impressions but no clicks.

The fastest path to qualified traffic is:

1. Make the brand and product category unambiguous (`movie & TV recommendation app`, `watchlist app`).
2. Make `/watchlists` about movie/TV watchlists, not `binge list`.
3. Fix and expand the blog posts that already rank at positions 6–17.
4. Publish a genuinely useful TV Time alternative page.
5. Ignore `binge` head terms.
