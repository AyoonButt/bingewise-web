"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useCallback, useState } from "react";
import { tmdbImage } from "@/lib/tmdb";
import { EmptyState } from "@/components/ui/empty-state";
import { PosterTile } from "@/components/search/PosterTile";
import { Loader2, Search, User as UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TmdbSearchResult } from "@/types/tmdb";

type SearchTab = "all" | "movies" | "tv" | "people";

function mediaTypeLabel(mediaType: string): string {
  if (mediaType === "tv") return "TV";
  if (mediaType === "movie") return "Movie";
  return mediaType;
}

function titleOf(item: TmdbSearchResult): string {
  if ("title" in item && item.title) return item.title;
  if ("name" in item && item.name) return item.name;
  return "";
}

function yearOf(item: TmdbSearchResult): string | undefined {
  const date =
    "release_date" in item ? item.release_date : "first_air_date" in item ? item.first_air_date : "";
  return date?.split("-")[0] || undefined;
}

/** Person avatar with graceful fallback when the profile image fails. */
function PersonAvatar({ path, name, size = "md" }: { path: string | null; name: string; size?: "sm" | "md" }) {
  const [failed, setFailed] = useState(false);
  const dim = size === "sm" ? "w-16 h-16" : "w-20 h-20";
  return (
    <div className={cn("relative rounded-full overflow-hidden bg-muted border-2 border-border", dim)}>
      {path && !failed ? (
        <Image
          src={tmdbImage(path, "w185")}
          alt={name}
          fill
          className="object-cover group-hover:scale-105 transition-transform"
          sizes={size === "sm" ? "64px" : "80px"}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground">
          <UserIcon className="h-6 w-6" />
        </div>
      )}
    </div>
  );
}

interface SearchResultsProps {
  results: TmdbSearchResult[];
  query: string;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
}

export function SearchResults({
  results,
  query,
  hasMore,
  loadingMore,
  onLoadMore,
}: SearchResultsProps) {
  const [tab, setTab] = useState<SearchTab>("all");
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const sentinelCallback = useCallback(
    (node: HTMLDivElement | null) => {
      if (sentinelRef.current) sentinelRef.current = null;
      if (!node) return;
      sentinelRef.current = node;
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore && !loadingMore) {
            onLoadMore?.();
          }
        },
        { rootMargin: "300px" }
      );
      observer.observe(node);
    },
    [hasMore, loadingMore, onLoadMore]
  );

  if (results.length === 0 && query) {
    return (
      <EmptyState
        icon={Search}
        title="No results found"
        description={`No results for "${query}". Try a different search.`}
      />
    );
  }

  const people = results.filter((r): r is Extract<TmdbSearchResult, { media_type: "person" }> => r.media_type === "person");
  const media = results.filter((r) => r.media_type === "movie" || r.media_type === "tv");
  const movies = media.filter((r) => r.media_type === "movie");
  const tv = media.filter((r) => r.media_type === "tv");

  // Conditional type label: only when the same normalized title appears more than once in media results.
  const titleCounts = new Map<string, number>();
  for (const item of media) {
    const key = titleOf(item).trim().toLowerCase();
    if (!key) continue;
    titleCounts.set(key, (titleCounts.get(key) ?? 0) + 1);
  }
  const showTypeFor = (item: TmdbSearchResult) => (titleCounts.get(titleOf(item).trim().toLowerCase()) ?? 0) > 1;

  const tabs: { id: SearchTab; label: string; count: number }[] = [
    { id: "all", label: "All", count: results.length },
    { id: "movies", label: "Movies", count: movies.length },
    { id: "tv", label: "TV", count: tv.length },
    { id: "people", label: "People", count: people.length },
  ];

  const visibleMedia = tab === "movies" ? movies : tab === "tv" ? tv : tab === "all" ? media : [];
  const showPeoplePreview = tab === "all" && people.length > 0;
  const showFullPeople = tab === "people";
  const showMediaGrid = tab !== "people";

  const nothingForTab =
    (tab === "people" && people.length === 0) ||
    (tab === "movies" && movies.length === 0) ||
    (tab === "tv" && tv.length === 0);

  return (
    <div className="space-y-5">
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors border",
              tab === t.id
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border hover:text-foreground"
            )}
          >
            {t.label}
            <span className={cn("ml-1.5 text-xs", tab === t.id ? "text-primary-foreground/80" : "text-muted-foreground")}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Compact people preview near the top in All view so people aren't buried. */}
      {showPeoplePreview && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-muted-foreground">People</p>
            <button
              onClick={() => setTab("people")}
              className="text-xs text-primary hover:underline"
            >
              See all
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
            {people.slice(0, 6).map((person) => (
              <Link
                key={person.id}
                href={`/person/${person.id}`}
                className="flex-shrink-0 w-16 text-center group"
              >
                <PersonAvatar path={person.profile_path} name={person.name} size="sm" />
                <p className="mt-1 text-[11px] font-medium truncate">{person.name}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {showMediaGrid && visibleMedia.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {visibleMedia.map((item) => {
            const title = titleOf(item);
            const posterPath = "poster_path" in item ? item.poster_path : null;
            const mediaType = item.media_type;
            const year = yearOf(item);
            const showType = showTypeFor(item);

            return (
              <PosterTile
                key={`${mediaType}-${item.id}`}
                href={
                  mediaType === "movie" || mediaType === "tv"
                    ? `/post/${item.id}?type=${mediaType}`
                    : "#"
                }
                title={title}
                year={year}
                mediaType={mediaType === "tv" || mediaType === "movie" ? mediaType : undefined}
                showTypeLabel={showType}
                posterPath={posterPath}
              />
            );
          })}
        </div>
      )}

      {showFullPeople && people.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
          {people.map((person) => (
            <Link
              key={person.id}
              href={`/person/${person.id}`}
              className="text-center group"
            >
              <div className="mx-auto w-fit">
                <PersonAvatar path={person.profile_path} name={person.name} />
              </div>
              <p className="mt-2 text-xs font-medium truncate">{person.name}</p>
              <p className="text-xs text-muted-foreground truncate">
                {person.known_for_department}
              </p>
            </Link>
          ))}
        </div>
      )}

      {nothingForTab && (
        <div className="text-center py-10 text-sm text-muted-foreground">
          No {tab === "people" ? "people" : tab === "movies" ? "movies" : "TV shows"} found for &ldquo;{query}&rdquo;.
        </div>
      )}

      <div ref={sentinelCallback} className="h-4" />
      {loadingMore && (
        <div className="flex justify-center py-4">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}
    </div>
  );
}
