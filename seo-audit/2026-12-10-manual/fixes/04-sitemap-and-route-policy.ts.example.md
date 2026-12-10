# Fix 04 — Sitemap and route indexing policy (example)

## `src/app/sitemap.ts` (example direction)

```ts
import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastContentUpdate = new Date("2026-04-01"); // use real content/build date source

  const staticUrls = [
    { path: "/", priority: 1.0, changeFrequency: "daily" as const, lastModified: lastContentUpdate },
    { path: "/explore", priority: 0.8, changeFrequency: "daily" as const, lastModified: lastContentUpdate }, // keep only if truly public/valuable landing
    { path: "/blog", priority: 0.8, changeFrequency: "weekly" as const, lastModified: lastContentUpdate },
    { path: "/blog/best-movies-2026", priority: 0.7, changeFrequency: "monthly" as const, lastModified: new Date("2026-01-15") },
    { path: "/blog/building-the-perfect-watchlist", priority: 0.7, changeFrequency: "monthly" as const, lastModified: new Date("2026-01-10") },
    { path: "/blog/streaming-fatigue-solutions", priority: 0.7, changeFrequency: "monthly" as const, lastModified: new Date("2025-12-28") },
    { path: "/blog/hidden-gems-on-netflix", priority: 0.7, changeFrequency: "monthly" as const, lastModified: new Date("2025-12-20") },
    { path: "/blog/tv-series-to-binge-this-year", priority: 0.7, changeFrequency: "monthly" as const, lastModified: new Date("2025-12-15") },
    { path: "/legal/about", priority: 0.4, changeFrequency: "monthly" as const, lastModified: lastContentUpdate },
    { path: "/legal/faq", priority: 0.4, changeFrequency: "monthly" as const, lastModified: lastContentUpdate },
    { path: "/legal/terms", priority: 0.2, changeFrequency: "yearly" as const, lastModified: lastContentUpdate },
    { path: "/legal/privacy", priority: 0.2, changeFrequency: "yearly" as const, lastModified: lastContentUpdate },
  ];

  return staticUrls.map((page) => ({
    url: `https://www.bingewise.net${page.path}`,
    lastModified: page.lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
```

## Route policy examples

### `src/app/(main)/search/layout.tsx`
```ts
robots: { index: false, follow: true },
```

### `src/app/(main)/feed/layout.tsx` (if not intended as public SEO landing)
```ts
robots: { index: false, follow: true },
```

## Notes
- Do not include `/search`, `/feed`, `/watchlists`, `/following` in sitemap if noindexed.
- If public watchlists/profiles should be indexed, generate dedicated sitemap entries from backend data and enforce quality/404 rules.
