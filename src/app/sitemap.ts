import { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog/posts";
import { MIN_INDEXABLE_WATCHLIST_ITEMS } from "@/lib/watchlist-indexing";
import {
  fetchPublicWatchlistsForRender,
  fetchWatchlistDetailForRender,
} from "@/lib/watchlist-server";
import { fetchGuestTrailersForRender } from "@/lib/explore-server";
import { watchlistPath } from "@/lib/watchlist-slug";
import {
  matchWatchlistTopic,
  MIN_TOPIC_TOTAL_ITEMS,
  WATCHLIST_TOPICS,
} from "@/lib/watchlist-topics";

const STATIC_LAST_MODIFIED = new Date("2026-12-10");

/** Cap on poster-detail URLs in the sitemap (discovery seeds, not a full catalog dump). */
const MAX_POSTER_SITEMAP_URLS = 200;
/** Public watchlists mined for poster items, largest first (feed is pre-sorted). */
const POSTER_SOURCE_WATCHLIST_COUNT = 20;

type PosterKey = { tmdbId: number; type: "movie" | "tv" };

function posterKey(tmdbId: number, type: string | null | undefined): PosterKey | null {
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) return null;
  const normalized = type?.toLowerCase();
  if (normalized !== "movie" && normalized !== "tv") return null;
  return { tmdbId, type: normalized };
}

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
  const posterKeys = new Map<string, PosterKey>();
  const addPoster = (key: PosterKey | null) => {
    if (!key || posterKeys.size >= MAX_POSTER_SITEMAP_URLS) return;
    posterKeys.set(`${key.tmdbId}:${key.type}`, key);
  };

  // Guest trailer slates (today's trending set per region) as additional
  // poster seeds. fetchGuestTrailersForRender returns null for unplayable
  // slates, which is fine — those regions simply contribute nothing.
  try {
    for (const region of ["US", "GB", "AU"] as const) {
      const page = await fetchGuestTrailersForRender(region);
      for (const post of page?.posts ?? []) {
        addPoster(posterKey(post.tmdbId, post.type));
      }
      if (posterKeys.size >= MAX_POSTER_SITEMAP_URLS) break;
    }
  } catch {
    // Poster seeds are best-effort; static + watchlist URLs still ship.
  }

  try {
    const { watchlists, ok } = await fetchPublicWatchlistsForRender(200);
    if (ok) {
      const indexableWatchlists = watchlists.filter(
        (watchlist) =>
          watchlist.isPublic &&
          watchlist.itemCount >= MIN_INDEXABLE_WATCHLIST_ITEMS
      );
      for (const watchlist of indexableWatchlists) {
        entries.push({
          url: `https://www.bingewise.net${watchlistPath(watchlist.id, watchlist.name)}`,
          lastModified: new Date(watchlist.updatedAt),
          changeFrequency: "weekly",
          priority: 0.6,
        });
      }

      // Topic hubs aggregate public lists by theme (anime, marvel, horror…).
      // Only topics clearing the same title threshold used for indexability
      // on the hub pages themselves are emitted.
      for (const topic of WATCHLIST_TOPICS) {
        const matched = watchlists.filter(
          (w) => w.isPublic && matchWatchlistTopic(w, topic)
        );
        const totalItems = matched.reduce((sum, w) => sum + w.itemCount, 0);
        if (totalItems < MIN_TOPIC_TOTAL_ITEMS) continue;
        const lastModified = Math.max(...matched.map((w) => w.updatedAt || 0));
        entries.push({
          url: `https://www.bingewise.net/watchlists/${topic.slug}`,
          lastModified: new Date(lastModified || Date.now()),
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }

      // Mine the largest public watchlists for poster-detail URLs — these are
      // titles users actually curated, and the watchlist pages already link
      // to them. Detail reads share the 60s data cache with the pages.
      const details = await Promise.all(
        indexableWatchlists
          .slice(0, POSTER_SOURCE_WATCHLIST_COUNT)
          .map((watchlist) => fetchWatchlistDetailForRender(watchlist.id))
      );
      for (const detail of details) {
        if (detail.status !== "ok") continue;
        for (const item of detail.data.items) {
          addPoster(posterKey(item.tmdbId, item.mediaType));
        }
      }
    }
  } catch {
    // Keep static URLs.
  }

  for (const { tmdbId, type } of posterKeys.values()) {
    entries.push({
      url: `https://www.bingewise.net/post/${tmdbId}?type=${type}`,
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }

  return entries;
}
