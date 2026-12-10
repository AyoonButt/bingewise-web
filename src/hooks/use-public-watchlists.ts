"use client";

import { useEffect, useState } from "react";
import { getPublicWatchlists } from "@/lib/watchlist";
import type { Watchlist } from "@/types/watchlist";

/** Discovery feed of public watchlists with debounced free-text search. */
export function usePublicWatchlists(query: string, initialResults: Watchlist[] = []) {
  const trimmed = query.trim();
  const [results, setResults] = useState<Watchlist[]>(initialResults);
  const [isLoading, setIsLoading] = useState(initialResults.length === 0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Use server-rendered initial results for the default (empty query) view.
    if (!trimmed && initialResults.length > 0) {
      setResults(initialResults);
      setIsLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    const t = setTimeout(
      async () => {
        setIsLoading(true);
        setError(null);
        try {
          const data = await getPublicWatchlists(trimmed || undefined, 50);
          if (!cancelled) {
            // Sort by itemCount descending (most items first)
            setResults([...data].sort((a, b) => b.itemCount - a.itemCount));
          }
        } catch (e) {
          if (!cancelled) {
            setResults([]);
            setError(e instanceof Error ? e.message : "Failed to load watchlists");
          }
        } finally {
          if (!cancelled) setIsLoading(false);
        }
      },
      trimmed ? 300 : 0
    );
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [trimmed, initialResults]);

  return { results, isLoading, error };
}
