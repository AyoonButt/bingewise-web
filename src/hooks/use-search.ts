"use client";

import { useState, useCallback, useRef } from "react";
import { searchMulti } from "@/lib/tmdb";
import type { TmdbSearchResult } from "@/types/tmdb";

export function useSearch() {
  const [results, setResults] = useState<TmdbSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // The query whose results are currently settled (success/empty), so we only show
  // "No results found" after a completed search for the active query (never during debounce/load).
  const [settledQuery, setSettledQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const lastQuery = useRef("");
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const search = useCallback((query: string) => {
    lastQuery.current = query;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) {
      setResults([]);
      setIsLoading(false);
      setSettledQuery("");
      setTotalPages(0);
      setPage(1);
      return;
    }

    // Show loading immediately so we don't flash "No results found" during debounce.
    // Mark unsettled for this query so stale empty state can't render as "No results".
    setIsLoading(true);
    setSettledQuery("");
    debounceRef.current = setTimeout(async () => {
      const activeQuery = query;
      try {
        const data = await searchMulti(activeQuery, 1);
        // Ignore stale responses if the user kept typing.
        if (lastQuery.current !== activeQuery) return;
        setResults(data.results);
        setTotalPages(data.total_pages);
        setPage(1);
        setSettledQuery(activeQuery);
      } catch {
        // On error, settle to avoid a stuck skeleton. Existing results (if any) remain visible;
        // a fresh failed search with no results will fall back to the empty state.
        if (lastQuery.current === activeQuery) setSettledQuery(activeQuery);
      } finally {
        if (lastQuery.current === activeQuery) setIsLoading(false);
      }
    }, 300);
  }, []);

  const loadMore = useCallback(async () => {
    const query = lastQuery.current;
    if (!query.trim() || page >= totalPages) return;
    const nextPage = page + 1;
    const data = await searchMulti(query, nextPage);
    setResults((prev) => [
      ...prev,
      ...data.results,
    ]);
    setPage(nextPage);
  }, [page, totalPages]);

  const refresh = useCallback(async () => {
    const query = lastQuery.current;
    if (!query.trim()) return;
    setIsLoading(true);
    setSettledQuery("");
    try {
        const data = await searchMulti(query, 1);
        setResults(data.results);
        setTotalPages(data.total_pages);
        setPage(1);
        setSettledQuery(query);
    } catch {
      // leave unsettled
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setPage(1);
    setTotalPages(0);
    setSettledQuery("");
    lastQuery.current = "";
  }, []);

  return {
    results,
    isLoading,
    settledQuery,
    search,
    loadMore,
    refresh,
    hasMore: page < totalPages,
    clearResults,
  };
}
