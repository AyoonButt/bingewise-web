import { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog/posts";
import { MIN_INDEXABLE_WATCHLIST_ITEMS } from "@/lib/watchlist-indexing";
import { fetchPublicWatchlistsForRender } from "@/lib/watchlist-server";

const STATIC_LAST_MODIFIED = new Date("2026-12-10");

// The public-feed fetch below uses next.revalidate=60, which makes this route
// ISR with a 60s window: a backend outage at build/deploy time cannot freeze
// an empty watchlist section into the sitemap until the next deploy.

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticUrls: Array<{
    path: string;
    priority: number;
    changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
    lastModified: Date;
  }> = [
    { path: "/", priority: 1.0, changeFrequency: "daily", lastModified: STATIC_LAST_MODIFIED },
    { path: "/explore", priority: 0.8, changeFrequency: "daily", lastModified: STATIC_LAST_MODIFIED },
    { path: "/watchlists", priority: 0.8, changeFrequency: "daily", lastModified: STATIC_LAST_MODIFIED },
    { path: "/blog", priority: 0.8, changeFrequency: "weekly", lastModified: STATIC_LAST_MODIFIED },
    ...BLOG_POSTS.map((post) => ({
      path: `/blog/${post.slug}`,
      priority: 0.7,
      changeFrequency: "monthly" as const,
      lastModified: new Date(post.dateModified ?? post.datePublished),
    })),
    { path: "/alternatives/tv-time", priority: 0.7, changeFrequency: "monthly", lastModified: STATIC_LAST_MODIFIED },
    { path: "/legal/about", priority: 0.4, changeFrequency: "monthly", lastModified: STATIC_LAST_MODIFIED },
    { path: "/legal/faq", priority: 0.4, changeFrequency: "monthly", lastModified: STATIC_LAST_MODIFIED },
    { path: "/legal/support", priority: 0.3, changeFrequency: "monthly", lastModified: STATIC_LAST_MODIFIED },
    { path: "/legal/terms", priority: 0.2, changeFrequency: "yearly", lastModified: STATIC_LAST_MODIFIED },
    { path: "/legal/privacy", priority: 0.2, changeFrequency: "yearly", lastModified: STATIC_LAST_MODIFIED },
    { path: "/legal/account-deletion", priority: 0.2, changeFrequency: "yearly", lastModified: STATIC_LAST_MODIFIED },
  ];

  const entries: MetadataRoute.Sitemap = staticUrls.map((page) => ({
    url: `https://www.bingewise.net${page.path}`,
    lastModified: page.lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));

  // Include public watchlists that meet the indexing threshold. Fail open: a
  // backend outage must not make the sitemap drop every watchlist URL.
  try {
    const { watchlists, ok } = await fetchPublicWatchlistsForRender(200);
    if (ok) {
      for (const watchlist of watchlists) {
        if (!watchlist.isPublic || watchlist.itemCount < MIN_INDEXABLE_WATCHLIST_ITEMS) {
          continue;
        }
        entries.push({
          url: `https://www.bingewise.net/watchlist/${watchlist.id}`,
          lastModified: new Date(watchlist.updatedAt),
          changeFrequency: "weekly",
          priority: 0.6,
        });
      }
    }
  } catch {
    // Keep static URLs.
  }

  return entries;
}
