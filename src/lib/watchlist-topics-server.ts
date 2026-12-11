import { cache } from "react";
import {
  fetchPublicWatchlistsForRender,
  fetchWatchlistDetailForRender,
  fetchWatchlistPreviewPosters,
} from "@/lib/watchlist-server";
import {
  countWatchlistsByTopic,
  getWatchlistTopic,
  matchWatchlistTopic,
  MIN_TOPIC_TOTAL_ITEMS,
  type WatchlistTopic,
} from "@/lib/watchlist-topics";
import type { Watchlist } from "@/types/watchlist";

export interface TopicTopTitle {
  tmdbId: number;
  mediaType: string;
  title: string;
  posterPath: string | null;
  releaseYear: number | null;
  /** Number of lists (among those fetched) containing this title. */
  count: number;
}

export interface TopicHubData {
  topic: WatchlistTopic;
  lists: Watchlist[];
  totalItems: number;
  topTitles: TopicTopTitle[];
  movieCount: number;
  tvCount: number;
  /** Epoch ms of the most recent list update, or 0 when none. */
  updatedAtMax: number;
  indexable: boolean;
  previewPosters: Record<number, string[]>;
  /** Other topics with at least one public list, count-descending. */
  relatedTopics: Array<{ topic: WatchlistTopic; listCount: number }>;
}

const DETAIL_FETCH_CAP = 30;

/**
 * Aggregates a topic hub: matching public lists plus cross-list stats
 * (top titles, media mix) computed from their items. Wrapped in React
 * cache() so generateMetadata and the page render share one computation;
 * the underlying reads are shared-cached for 60s by watchlist-server.
 * Returns null for unknown topic slugs (route 404s).
 */
export const fetchTopicHub = cache(
  async (slug: string): Promise<TopicHubData | null> => {
    const topic = getWatchlistTopic(slug);
    if (!topic) return null;

    const { watchlists, ok } = await fetchPublicWatchlistsForRender(200);
    const publicLists = ok ? watchlists.filter((w) => w.isPublic) : [];
    const lists = publicLists.filter((w) => matchWatchlistTopic(w, topic));
    const totalItems = lists.reduce((sum, w) => sum + w.itemCount, 0);
    const updatedAtMax = lists.reduce(
      (max, w) => Math.max(max, w.updatedAt || 0),
      0
    );

    const relatedTopics = countWatchlistsByTopic(publicLists)
      .filter((entry) => entry.topic.slug !== slug)
      .sort((a, b) => b.listCount - a.listCount);

    const details = await Promise.all(
      lists
        .slice(0, DETAIL_FETCH_CAP)
        .map((w) => fetchWatchlistDetailForRender(w.id))
    );

    const titleCounts = new Map<string, TopicTopTitle>();
    let movieCount = 0;
    let tvCount = 0;
    for (const detail of details) {
      if (detail.status !== "ok") continue;
      for (const item of detail.data.items) {
        if (item.mediaType === "movie") movieCount += 1;
        else if (item.mediaType === "tv") tvCount += 1;
        if (!item.tmdbId || item.tmdbId <= 0) continue;
        const key = `${item.tmdbId}:${item.mediaType}`;
        const existing = titleCounts.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          titleCounts.set(key, {
            tmdbId: item.tmdbId,
            mediaType: item.mediaType,
            title: item.title,
            posterPath: item.posterPath,
            releaseYear: item.releaseYear,
            count: 1,
          });
        }
      }
    }
    const topTitles = [...titleCounts.values()]
      .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))
      .slice(0, 10);

    const previewPosters = lists.length
      ? await fetchWatchlistPreviewPosters(lists.map((w) => w.id))
      : {};

    return {
      topic,
      lists,
      totalItems,
      topTitles,
      movieCount,
      tvCount,
      updatedAtMax,
      indexable: totalItems >= MIN_TOPIC_TOTAL_ITEMS,
      previewPosters,
      relatedTopics,
    };
  }
);
