# BingeWise — GSC investigation

**Date:** 2026-12-19
**Property:** `sc-domain:bingewise.net` (Google Search Console, via Zernio MCP, account `6b1a2956dc14e94cc74af33e`)
**Windows compared:** last 28 days (2026-11-20 → 2026-12-17) vs prior 28 days (2026-10-23 → 2026-11-19). GSC final data lags 2-3 days.

## TL;DR

- Impressions exploded: **54 → 7,351** (28d). Clicks rose **7 → 15**. CTR collapsed from 12.96% to **0.2%**.
- **Almost all of it is one thing:** two watchlist pages ranking for `digitalspy marvel` / `digitalspy marvel order` with **0 clicks** (~6,000+ impressions, avg position 5-9). That is ~82% of the window's impressions.
- **7,049 of the 7,351 impressions came in the last 7 days** (Dec 11-17), the same day the sitemap was resubmitted with 242 URLs (Dec 11). The prior 7 days had 150 impressions.
- This is **not qualified demand**: a competitor-brand query, zero clicks at a position where a normal result would earn 2-5% CTR. Treat the impression spike as noise until it proves otherwise, do not "optimize for" it.
- The one genuinely relevant signal: `/watchlist/best-sci-fi-movies-of-all-time-8` earns 306 impressions at position 13.4 for real sci-fi movie queries (some at position 2-5) with 0 clicks. That is the near-win worth fixing (titles/meta).

## Numbers

| Metric | Prior 28d | Last 28d |
|---|---:|---:|
| Clicks | 7 | 15 |
| Impressions | 54 | 7,351 |
| CTR | 12.96% | 0.20% |
| Avg position | 19.22 | 7.90 |

| Window | Clicks | Impressions |
|---|---:|---:|
| Dec 4-10 | 1 | 150 |
| Dec 11-17 | 7 | 7,049 |

## What is driving the spike

Query + page pairs, 28d, 0 clicks each:

| Query | Page | Impr. | Avg pos |
|---|---|---:|---:|
| digitalspy marvel order | `/watchlist/15` | 3,379 | 5.1 |
| digitalspy marvel order | `/watchlist/mcu-chronological-order-15` | 2,414 | 5.6 |
| digitalspy marvel | `/watchlist/15` | 2,024 | 8.3 |
| digitalspy marvel | `/watchlist/mcu-chronological-order-15` | 916 | 9.4 |

- All impressions are **desktop**, 0 clicks everywhere: Brazil 2,065, USA 1,858, Mexico 355, Canada 270, Argentina 263, Colombia 160, …
- Daily impressions for the two pages (started Dec 11):

| Day | `/watchlist/15` | `/watchlist/mcu-chronological-order-15` |
|---|---:|---:|
| Dec 10 | 18 | – |
| Dec 11 | 534 | – |
| Dec 12 | 550 | 61 |
| Dec 13 | 602 | 282 |
| Dec 14 | 703 | 437 |
| Dec 15 | 735 | 472 |
| Dec 16 | 1,541 | 1,421 |
| Dec 17 | 821 | 668 |

- Both pages are **indexed** (URL inspection: PASS, "Submitted and indexed", self-canonical, robots ALLOWED; crawled Dec 10 and Dec 11).

## Other pages (28d)

| Page | Clicks | Impr. | CTR | Pos |
|---|---:|---:|---:|---:|
| `/watchlist/15` | 0 | 5,504 | 0% | 6.3 |
| `/watchlist/mcu-chronological-order-15` | 0 | 3,341 | 0% | 6.7 |
| `/watchlist/best-sci-fi-movies-of-all-time-8` | 0 | 306 | 0% | 13.4 |
| `/` | 15 | 275 | 5.5% | 24.1 |
| `/watchlists/marvel` | 0 | 145 | 0% | 5.7 |
| `/watchlists` | 0 | 105 | 0% | 10.8 |

All 15 clicks land on the home page. Mobile: 12 clicks / 193 impressions (good CTR); desktop: 3 clicks / 7,099 impressions.

## Sitemap

`https://www.bingewise.net/sitemap.xml`: last submitted 2026-12-11, downloaded 2026-12-17, 0 errors, 0 warnings, **242 URLs submitted**, "0 indexed" reported (GSC's sitemap index count is unreliable; URL inspection shows key pages indexed).

## Duplicate URL signal: code fixed, index entry stale

`/watchlist/15` and `/watchlist/mcu-chronological-order-15` are the same list. Verified 2026-12-19:

- `/watchlist/15` answers **308** → `/watchlist/mcu-chronological-order-15` (also for the Googlebot UA; query params are preserved).
- The slug URL is **self-canonical**, and the sitemap emits only canonical `watchlistPath()` URLs.
- The fix is in commit `c455e6b` ("Watchlist SEO Boost", 2026-12-11).

Search Console still lists `/watchlist/15` as indexed with a **self-canonical from its 2026-12-10 crawl** (pre-fix). Nothing is left to fix in code; Google has to recrawl the URL and see the 308. Until it does, impressions stay split across the two URLs.

## Caveats

- Query and page rows do not reconcile to the property total (GSC omits/anonymizes rows); percentages are directional, not exact.
- `brandedClassification` returned no rows for this property/window.
- Correlation only: the spike began the same day the sitemap was resubmitted; it is plausible that broader crawl/indexing exposed the pages, but GSC cannot prove causation.
- A 0% CTR at position 5-9 is abnormal for a normal web result. Verify by searching the query in an incognito browser; if the pages are not really visible there, the impressions are a SERP-feature artifact.

## Recommended next steps

1. Do not chase `digitalspy marvel*`. It is another site's brand and converts at 0.
2. Fix the real near-win: `/watchlist/best-sci-fi-movies-of-all-time-8` ranks position 2-5 for `sci fi movies of all time`-type queries with 0 clicks. Improve title/meta and check the snippet.
3. Keep `/watchlists/marvel` (145 impressions, pos 5.7) in the same review.
4. Re-run this in 2 weeks: if the digitalspy impressions keep climbing with 0 clicks, ignore them; if clicks appear, investigate what changed.
