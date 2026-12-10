# SEO Action Plan — BingeWise (Manual)

## Phase 1 — Critical/High fixes (Week 1)

### 1. Decide and enforce user-profile indexing policy
- **Priority:** High
- **Surface:** Codebase/CMS (`src/app/robots.ts`, `src/app/user/[username]/page.tsx`, sitemap strategy)
- **Effort:** Medium
- **Action (choose one):**
  - **Index profiles:** allow `/user/` in robots; create/extend sitemap source for public profiles; ensure 404/410 for missing users.
  - **Do not index profiles:** keep robots disallow; add `robots: {index:false, follow:false}` to user metadata.
- **Verify/falsify:** Fetch a real profile URL and confirm robots/meta/canonical/sitemap policy match intended behavior.
- **Leading indicator:** GSC "Crawled - currently not indexed"/"Blocked by robots.txt" trends for `/user/*` align with policy.

### 2. Fix blog social metadata (OG/Twitter image)
- **Priority:** High
- **Surface:** Codebase (`src/app/blog/[slug]/page.tsx`)
- **Effort:** Low
- **Action:** Add `openGraph.images` and `twitter.images` (start with `/api/og/static/blog`; optionally per-post later).
- **Verify/falsify:** `curl` page HTML contains `og:image` and `twitter:image`; social debugger shows preview.
- **Leading indicator:** Improved link preview rendering on X/Slack/Discord.

### 3. Standardize support contact email
- **Priority:** High
- **Surface:** Codebase/content (`src/app/legal/privacy/page.tsx`, `src/app/legal/account-deletion/page.tsx`, `src/app/legal/support/page.tsx`, `src/app/layout.tsx`, `public/llms.txt`)
- **Effort:** Low
- **Action:** Pick canonical support email and replace all mismatches.
- **Verify/falsify:** `rg "support@.*bingewise"` returns only intended address.
- **Leading indicator:** No conflicting contact signals in crawled pages/docs.

## Phase 2 — Index quality cleanup (Weeks 2-3)

### 4. Tighten sitemap to public SEO landing pages
- **Priority:** High
- **Surface:** Codebase (`src/app/sitemap.ts`)
- **Effort:** Low/Medium
- **Action:** Remove low-value app surfaces from sitemap (`/search`, likely `/feed`, `/watchlists`, `/following`; reassess `/explore`). Keep home/blog/legal.
- **Verify/falsify:** `/sitemap.xml` contains only intended canonical public URLs.
- **Leading indicator:** Better sitemap coverage ratio in GSC; fewer low-value indexed URLs.

### 5. Add explicit robots directives for app-only pages
- **Priority:** Medium
- **Surface:** Codebase (`src/app/(main)/search/layout.tsx`, possibly feed/watchlists/following/explore layouts)
- **Effort:** Low
- **Action:** Add `robots: { index: false, follow: true }` for pages not intended as search landings.
- **Verify/falsify:** HTML/meta robots and X-Robots behavior match intent.
- **Leading indicator:** Reduction in indexed utility/app pages.

### 6. Make sitemap lastmod truthful
- **Priority:** Medium
- **Surface:** Codebase/content pipeline (`src/app/sitemap.ts`)
- **Effort:** Low
- **Action:** Replace `new Date()` defaults with actual update dates; omit when unknown.
- **Verify/falsify:** Sitemap lastmod changes only when content changes.
- **Leading indicator:** Lastmod accepted as meaningful signal (no constant churn).

## Phase 3 — Content & schema enhancements (Month 2)

### 7. Expand indexable content hub
- **Priority:** Medium
- **Surface:** Content/CMS
- **Effort:** Medium/High
- **Action:** Publish more blog/guide pages targeting intent (what to watch, watchlist management, streaming discovery). Interlink blog <-> landing pages.
- **Verify/falsify:** New pages indexed, receive impressions/clicks in GSC.
- **Leading indicator:** Growth in non-brand impressions and internal click paths.

### 8. Improve structured data coverage where truthful
- **Priority:** Low/Medium
- **Surface:** Codebase
- **Effort:** Medium
- **Action:** Add `BreadcrumbList` on blog/legal pages where useful; consider `WebPage`/`AboutPage`/`ContactPage` schema if easy and accurate. Keep Article image/meta consistent.
- **Verify/falsify:** Rich Results Test / Schema validator passes with no critical errors.
- **Leading indicator:** Enhanced result eligibility / fewer schema warnings.

## Phase 4 — Performance & monitoring (Ongoing)

### 9. Measure and optimize CWV
- **Priority:** Medium
- **Surface:** Codebase/infra
- **Effort:** Medium
- **Action:** Run PageSpeed Insights/CrUX for home, blog post, explore. Evaluate impact of `images.unoptimized: true` and AdSense script loading.
- **Verify/falsify:** LCP/INP/CLS improve in lab and field.
- **Leading indicator:** PSI scores and CWV passing URLs trend up.

### 10. Set up SEO QA checks
- **Priority:** Medium
- **Surface:** Process/CI
- **Effort:** Medium
- **Action:** Add periodic checks for robots/sitemap/canonical/noindex/OG image presence and contact-email consistency.
- **Verify/falsify:** CI or scheduled script catches regressions.
- **Leading indicator:** No repeat of metadata/indexation drift.

## 30-day recheck protocol
- Re-crawl key URLs (home, 2 blog posts, search, feed, watchlists, user profile, one watchlist) and confirm intended index/noindex.
- Validate `/robots.txt` and `/sitemap.xml` against policy.
- Re-run Rich Results Test for home + blog article.
- Check GSC index coverage/sitemaps/pages (if available).
- Re-run PSI mobile on home and a blog page.
- Diff-check support email strings and OG/Twitter image tags.
