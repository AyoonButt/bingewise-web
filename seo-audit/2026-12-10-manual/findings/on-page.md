# On-page / metadata findings

## Findings
- **H (High):** Blog articles missing OG/Twitter image metadata despite having Article JSON-LD image URL.
  - Code: `src/app/blog/[slug]/page.tsx` (no OG/Twitter images)
  - Live: `raw/blog-best-movies-2026.head-tags.txt` has canonical/OG title/desc/url but no `og:image`/`twitter:image`
  - OG endpoint exists and works: `/api/og/static/blog` returns `image/png` (`raw/og-static-blog.headers.txt`)
- **M (Medium):** `/search` is indexable/canonicalized/sitemapped but is a utility page with query-driven intent (`src/app/(main)/search/layout.tsx`, `src/app/sitemap.ts`).
- **Positive:** Homepage has clear title/description/canonical, OG/Twitter, and FAQ content with matching schema (`src/app/page.tsx`, `src/app/layout.tsx`).

## Recommendation
- Add blog OG/Twitter images.
- Set per-route indexing policy (noindex,follow for utility pages where appropriate).
