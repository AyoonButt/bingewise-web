# SEO Audit Report — BingeWise (Manual)

- **Site:** https://www.bingewise.net
- **Date:** 2026-12-10
- **Audit type:** Manual best-effort (seo-audit skill framework; scripts unavailable)
- **Overall assessment:** Solid technical/content foundation (canonicals, schema, security headers, robots/sitemap present), but there are important indexation-policy mismatches and metadata consistency issues that should be fixed before scaling SEO.

## Executive verdict

### What is working
- Homepage is indexable and has strong basics: title/description/canonical, OG/Twitter, `Organization` + `WebSite/SearchAction` JSON-LD, and visible FAQ content with matching `FAQPage` JSON-LD (`src/app/layout.tsx`, `src/app/page.tsx`, live HTML).
- Security/transport headers are strong on live responses: HSTS, CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` (`next.config.mjs`, live headers).
- Crawl controls exist: `robots.txt` and sitemap are live and aligned with code (`src/app/robots.ts`, `src/app/sitemap.ts`).
- Blog posts are statically generated with canonical/OG/article metadata and `Article` JSON-LD (`src/app/blog/[slug]/page.tsx`).
- AI/discovery basics exist: `llms.txt` and `ads.txt` are present and served (`public/llms.txt`, `public/ads.txt`).

### Top issues (fix first)
1. **User profile indexation contradiction:** `/user/` is blocked in robots but guest-allowed and has indexable/canonical metadata.
2. **Sitemap includes low-value/app-personalized routes:** `/feed`, `/explore`, `/search`, `/watchlists`, `/following` are in sitemap despite being product surfaces.
3. **Blog posts missing social images:** article metadata has no OG/Twitter image; JSON-LD image points to `/api/og/static/blog`.
4. **Support email inconsistency:** `support@bingewise.net` vs `support@api-bingewise.com` across legal/schema/llms.
5. **Sitemap `lastModified` is mostly `new Date()`**, making lastmod unreliable.

## Coverage & data limitations

| Area | Status | Notes |
|---|---|---|
| Code/config review | Covered | Next.js app router metadata, robots/sitemap, middleware, headers, schema components |
| Live endpoint spot checks | Covered | Home/blog/feed/search/watchlists/following/watchlist sample/robots/sitemap/llms/OG image |
| Full crawl / render audit | Not covered | No crawler/scripts available; no large-scale rendered crawl |
| CWV/Performance lab | Not covered | No PSI/Lighthouse run; only static signals |
| GSC/GA4/CrUX/indexation | Not covered | No API credentials/data |
| Backlinks/competitor SERP | Not covered | No data source |

## Findings (prioritized)

## 1) Indexation & crawl controls (High)

### H1. `/user/*` robots disallow conflicts with indexable profile metadata
- **Severity:** High
- **Evidence:**
  - Robots disallows `/user/` (`src/app/robots.ts`).
  - Middleware allows guest access to `/user` (`src/middleware.ts`, `guestPaths` includes `/user`).
  - User profile page generates indexable metadata and canonical (`src/app/user/[username]/page.tsx` uses `generateMetadata`, sets canonical/OG/Twitter; no `robots: noindex`).
- **Why it matters:** Crawlers are told not to crawl profile URLs, but the pages emit indexable signals. This creates mixed signals and prevents intentional indexing of public profiles (or leaves accidental discovery ambiguous).
- **Recommendation:** Pick one policy.
  - **If profiles should be indexed:** remove `Disallow: /user/` and add a profile sitemap strategy (only public/indexable profiles). Ensure canonical/OG are correct and pages return 404 for missing users.
  - **If profiles should NOT be indexed:** keep robots disallow and add `robots: { index: false, follow: false }` (or `noindex,nofollow`) in `generateMetadata`; also consider omitting from internal indexable surfaces.

### H2. Sitemap contains app/personalized routes with weak search-landing value
- **Severity:** High
- **Evidence:** Sitemap includes `/feed`, `/explore`, `/search`, `/watchlists`, `/following` (`src/app/sitemap.ts`). All are guest-allowed (`src/middleware.ts`) and have indexable metadata/canonicals (`src/app/(main)/*/layout.tsx`).
- **Why it matters:** These pages are product UI surfaces; content may be generic, personalized, or empty-state depending on auth/data. Indexing them can create low-value landing pages and dilute crawl focus from primary content pages.
- **Recommendation:**
  - Restrict sitemap to stable public-intent URLs: `/`, `/blog`, `/blog/*`, selected legal pages.
  - For `/search`, use `noindex,follow` (search-result-like page). Consider same for `/feed`, `/watchlists`, `/following` unless there is strong public SEO intent.
  - Keep `/explore` indexable only if it has stable, crawlable, unique content for anonymous users.

### H3. Sitemap `lastModified` is mostly `new Date()`
- **Severity:** Medium (indexation quality signal)
- **Evidence:** `src/app/sitemap.ts` sets `lastModified: new Date()` for most static routes; blog posts use fixed dates.
- **Why it matters:** Lastmod becomes meaningless and may be ignored; can reduce trust in sitemap signals.
- **Recommendation:** Use real content modification dates from CMS/build metadata/content map; omit `lastModified` when unknown.

## 2) On-page metadata & social (High/Medium)

### H4. Blog posts missing OG/Twitter image metadata
- **Severity:** High (social/CTR) / Medium (SEO)
- **Evidence:**
  - Blog post `generateMetadata` sets OG title/description/url/type but no `images`; Twitter sets only `card: summary_large_image` (`src/app/blog/[slug]/page.tsx`).
  - Live `/blog/best-movies-2026` head contains canonical but no `og:image` / `twitter:image` (live check).
  - Article JSON-LD image uses `${SITE_URL}/api/og/static/blog` and that endpoint returns `200 image/png` (live check).
- **Why it matters:** Poor/empty social previews reduce share CTR and brand consistency. Metadata and schema image signals are inconsistent.
- **Recommendation:** Add OG/Twitter image fields in blog metadata (static `/api/og/static/blog` is an easy fix; per-post OG is better later). Also consider `openGraph.type: "article"` published/modified times if available.

### H5. Metadata quality is generally good, but app-surface intent needs policy
- **Severity:** Medium
- **Evidence:** Layout metadata exists for feed/explore/search/watchlists/following with canonical + OG (some include Twitter image). (`src/app/(main)/*/layout.tsx`)
- **Why it matters:** Good implementation, but metadata alone doesn't justify indexing if page content is thin/personalized for anonymous crawlers.
- **Recommendation:** Pair metadata with explicit robots/indexing policy by page type.

## 3) Structured data (Low/Medium)

### M1. Structured data baseline is good; monitor eligibility/consistency
- **Severity:** Low
- **Evidence:**
  - Global `Organization` and `WebSite` + `SearchAction` JSON-LD (`src/app/layout.tsx`, `src/components/seo/JsonLd.tsx`).
  - Homepage includes `FAQPage` JSON-LD and matching visible FAQ content (`src/app/page.tsx`).
  - Blog posts include `Article` JSON-LD (`src/app/blog/[slug]/page.tsx`).
- **Why it matters:** Good eligibility baseline. Rich result display still depends on Google policies and validation.
- **Recommendation:** Validate in Rich Results Test/Schema validator; keep FAQ visible text exactly aligned with JSON-LD; ensure Article image is also declared in social/meta.

## 4) Content / IA / internal linking (Medium)

### M2. Homepage is a strong SEO landing page; blog is thin but clean
- **Severity:** Medium
- **Evidence:** Homepage has clear H1, explanatory copy, feature blocks, FAQ, CTAs, and internal links to key routes (`src/app/page.tsx`). Blog has 5 static posts with substantial text bodies (`src/app/blog/[slug]/page.tsx`).
- **Why it matters:** Good starting point for branded/discovery queries; content depth is still limited for non-brand SEO growth.
- **Recommendation:** Expand blog/content hub around high-intent topics ("what to watch", "watchlist app", streaming availability use cases) and add internal links between blog posts and relevant product landing pages.

### M3. Public app pages may be thin for anonymous crawlers
- **Severity:** Medium
- **Evidence:** `/search`, `/watchlists`, `/following`, `/feed` are indexable routes but primarily app UIs (metadata observed; content depends on client/auth/data). `/watchlist/1` returns `200` with dynamic metadata generation path in code (`src/app/(main)/watchlist/[id]/page.tsx`).
- **Why it matters:** Thin/empty-state pages can be low-quality index entries.
- **Recommendation:** Noindex app surfaces that require user context; for public watchlists, only index pages that meet minimum content criteria (name, description, items count, non-empty).

## 5) Technical / performance signals (Medium)

### M4. `images.unoptimized: true` disables Next image optimization
- **Severity:** Medium
- **Evidence:** `next.config.mjs` sets `images: { unoptimized: true, ...remotePatterns }`.
- **Why it matters:** Can increase image bytes/LCP on image-heavy pages (especially dynamic content pages).
- **Recommendation:** Confirm reason (hosting constraint). If possible, enable optimization or use an image CDN/loader with proper sizing/compression.

### M5. Third-party scripts / broad CSP tradeoff
- **Severity:** Low/Medium
- **Evidence:** Root layout loads Google AdSense script (`src/app/layout.tsx`). CSP allows `'unsafe-inline' 'unsafe-eval'` in `script-src` (`next.config.mjs`).
- **Why it matters:** Performance and security hardening tradeoff; may affect CWV.
- **Recommendation:** Measure CWV impact; load non-critical scripts with appropriate strategy; tighten CSP when feasible.

### M6. Good canonical/host behavior signals
- **Severity:** Positive
- **Evidence:** `metadataBase` + canonical URLs set globally/per page (`src/app/layout.tsx`, page layouts). Middleware sets `X-Robots-Tag: noindex` for `*.vercel.app` in production (`src/middleware.ts`).
- **Why it matters:** Helps consolidate canonical host and avoid preview-domain indexing.

## 6) Trust / E-E-A-T / consistency (High)

### H6. Inconsistent support email addresses
- **Severity:** High (trust/consistency)
- **Evidence:**
  - `support@bingewise.net`: `src/app/legal/support/page.tsx`, `public/llms.txt`, schema (`src/app/layout.tsx`).
  - `support@api-bingewise.com`: `src/app/legal/privacy/page.tsx`, `src/app/legal/account-deletion/page.tsx`.
- **Why it matters:** Users and crawlers see conflicting contact info; weakens trust.
- **Recommendation:** Standardize on one support email and update all legal/schema/llms references.

## 7) AI search readiness (Low/Medium)

### M7. AI basics are present; make `llms.txt` factual and policy-consistent
- **Severity:** Low/Medium
- **Evidence:** `robots.txt` allows major AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended etc.) (`src/app/robots.ts`). `public/llms.txt` exists with product/links/FAQ claims.
- **Why it matters:** Good discoverability baseline; inaccurate promotional claims can propagate.
- **Recommendation:** Keep `llms.txt` concise, factual, and aligned with on-site claims. Fix email inconsistency. Avoid hard-to-maintain numeric claims unless source-of-truth.

## Prioritized fix list (short)

1. Resolve `/user/*` indexing policy conflict (robots vs metadata vs guest access).
2. Remove low-value app routes from sitemap; add explicit robots directives per route type.
3. Add OG/Twitter image metadata to blog posts.
4. Standardize support email across site/legal/schema/llms.
5. Replace sitemap `new Date()` lastmod with real dates or omit.
6. Run CWV + indexing validation (PSI/CrUX/GSC/Rich Results) and iterate.
