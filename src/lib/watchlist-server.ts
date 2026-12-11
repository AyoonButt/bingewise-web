import { cache } from "react";
import {
  normalizeDetail,
  normalizeWatchlists,
  type WatchlistDTO,
  type WatchlistDetailDTO,
} from "./watchlist-normalize";
import {
  PREVIEW_POSTER_COUNT,
  SSR_PREVIEW_POSTER_LIMIT,
} from "./watchlist-indexing";
import type { Watchlist, WatchlistDetailResponse } from "@/types/watchlist";

const BACKEND_URL = process.env.BACKEND_URL || "https://api-bingewise.com";

/**
 * Outcome of a server-side watchlist read.
 *
 * The distinction matters for SEO: only a *confirmed* 403/404 may render a
 * `noindex` (private, deleted, or token-gated list). A timeout or 5xx must
 * not, or a transient backend blip would tell Google to drop a real page.
 */
export type WatchlistRenderResult =
  | { status: "ok"; data: WatchlistDetailResponse }
  | { status: "unavailable" }
  | { status: "error" };

/**
 * Server-side watchlist detail fetch for SSR + generateMetadata.
 *
 * Deliberately anonymous: the server only renders the public view. Private
 * lists are resolved by the client with the visitor's own auth cookie or
 * share token, so nothing personalized is baked into cached HTML and the
 * request can be shared-cached in Next's data cache.
 *
 * No `Authorization` or `X-Forwarded-For` header is sent — the fetch cache key
 * includes headers, so forwarding per-visitor values would produce a cache
 * miss on every request. The backend read is cached for 60s and shared by all
 * visitors (and crawlers) per list.
 *
 * Wrapped in React cache() so generateMetadata and the page render share one
 * fetch.
 */
export const fetchWatchlistDetailForRender = cache(
  async (id: number): Promise<WatchlistRenderResult> => {
    if (!Number.isInteger(id) || id <= 0) return { status: "unavailable" };

    try {
      const res = await fetch(`${BACKEND_URL}/api/watchlists/${id}`, {
        headers: { Accept: "application/json" },
        next: { revalidate: 60 },
      });
      if (res.status === 403 || res.status === 404) {
        return { status: "unavailable" };
      }
      if (!res.ok) return { status: "error" };
      return {
        status: "ok",
        data: normalizeDetail((await res.json()) as WatchlistDetailDTO),
      };
    } catch {
      return { status: "error" };
    }
  }
);

/**
 * Server-side public watchlist feed for the /watchlists Discover tab.
 * `ok` is false when the backend could not be read, so callers can avoid
 * presenting an outage as "there are no public lists".
 */
export async function fetchPublicWatchlistsForRender(
  limit = 50
): Promise<{ watchlists: Watchlist[]; ok: boolean }> {
  try {
    const res = await fetch(
      `${BACKEND_URL}/api/watchlists/public?limit=${limit}`,
      {
        headers: { Accept: "application/json" },
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) return { watchlists: [], ok: false };
    const data = normalizeWatchlists((await res.json()) as WatchlistDTO[]);
    return {
      watchlists: [...data].sort((a, b) => b.itemCount - a.itemCount),
      ok: true,
    };
  } catch {
    return { watchlists: [], ok: false };
  }
}

/**
 * Public watchlists containing a title — powers the “Appears in public
 * watchlists” section on /post pages. Anonymous read (the backend returns
 * public lists only); shared-cached for 60s like the other SSR reads.
 * Returns [] on any failure so the section simply doesn't render.
 */
export async function fetchWatchlistsContainingTitle(
  tmdbId: number,
  mediaType: "movie" | "tv",
  limit = 6
): Promise<Watchlist[]> {
  try {
    const res = await fetch(
      `${BACKEND_URL}/api/watchlists/public/by-tmdb/${tmdbId}?type=${mediaType}&limit=${limit}`,
      {
        headers: { Accept: "application/json" },
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) return [];
    return normalizeWatchlists((await res.json()) as WatchlistDTO[]);
  } catch {
    return [];
  }
}

/**
 * First N poster paths for the top list cards, fetched on the server so poster
 * images are present in the initial HTML instead of arriving after hydration.
 * Reads flow through the same cached detail fetch as the detail pages.
 */
export async function fetchWatchlistPreviewPosters(
  ids: number[]
): Promise<Record<number, string[]>> {
  const targets = ids.slice(0, SSR_PREVIEW_POSTER_LIMIT);
  const entries = await Promise.all(
    targets.map(async (id) => {
      const result = await fetchWatchlistDetailForRender(id);
      if (result.status !== "ok") return [id, []] as const;
      const posters = result.data.items
        .slice(0, PREVIEW_POSTER_COUNT)
        .map((item) => item.posterPath)
        .filter((path): path is string => Boolean(path));
      return [id, posters] as const;
    })
  );
  return Object.fromEntries(entries) as Record<number, string[]>;
}
