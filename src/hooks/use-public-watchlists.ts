"use client";

import { useEffect, useState } from "react";
import { getPublicWatchlists } from "@/lib/watchlist";
import type { Watchlist } from "@/types/watchlist";

export interface PublicWatchlistsInitialState {
  results: Watchlist[];
  /** False when the server could not read the public feed (as opposed to it
   *  being genuinely empty). Lets the client retry instead of showing an
   *  empty-state that looks like "no public lists exist". */
  ok: boolean;
}

/** Discovery feed of public watchlists with debounced free-text search. */
export function usePublicWatchlists(
  query: string,
  initial: PublicWatchlistsInitialState = { results: [], ok: false }
) {
  const trimmed = query.trim();
  // Trust server-rendered results only for the default (empty query) view and
  // only when the server fetch actually succeeded. A failed SSR fetch falls
  // through to a client retry so a transient outage doesn't look like "empty".
  const hasInitial = !trimmed && initial.ok;
  const [results, setResults] = useState<Watchlist[]>(hasInitial ? initial.results : []);
  const [isLoading, setIsLoading] = useState(!hasInitial);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!trimmed && initial.ok) {
      setResults(initial.results);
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
  }, [trimmed, initial]);

  return { results, isLoading, error };
}
