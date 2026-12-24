"use client";

import { useEffect, useState } from "react";
import {
  BookmarkPlus,
  Clapperboard,
  Loader2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { openTrackSheet, useTrackingSheetStore } from "@/stores/tracking-sheet-store";
import { useTrackingQuery } from "@/hooks/use-title-tracking";
import { useSavedFilters } from "@/hooks/use-saved-filters";
import { analytics } from "@/lib/analytics";
import { DEFAULT_TRACKING_FILTERS } from "@/lib/title-tracking";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ProLock } from "@/components/premium/pro-lock";
import { TrackingTitleCard } from "@/components/tracking/TrackingTitleCard";
import { cn } from "@/lib/utils";
import type {
  TitleTrackingDto,
  TrackCandidate,
  TrackingFilters,
  ViewingStatus,
} from "@/types/title-tracking";

const STATUSES: ViewingStatus[] = ["want", "watching", "watched"];

const EMPTY_COPY: Record<ViewingStatus, string> = {
  want: "Tap the bookmark on any title to add it here.",
  watching: "Nothing in progress. Pick something from Want to watch.",
  watched: "Finished titles will show up here.",
};

function candidateFromEntry(entry: TitleTrackingDto): TrackCandidate {
  return {
    tmdbId: entry.tmdbId,
    mediaType: entry.mediaType,
    title: entry.title?.trim() || `Title ${entry.tmdbId}`,
    posterPath: entry.posterPath,
    backdropPath: entry.backdropPath,
    overview: entry.overview,
    releaseYear: entry.releaseYear,
  };
}

export function TrackingTab({ userId }: { userId: number | undefined }) {
  const [status, setStatus] = useState<ViewingStatus>("watching");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<TrackingFilters>(DEFAULT_TRACKING_FILTERS);
  const openSubdialog = useTrackingSheetStore((s) => s.openSubdialog);
  const saved = useSavedFilters();
  const query = useTrackingQuery(userId, status, page, 20, filters);

  useEffect(() => {
    analytics.logTrackingTabViewed(status);
  }, [status]);

  const entries = query.data?.items ?? [];

  const updateFilters = (patch: Partial<TrackingFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  const saveCurrentFilter = () => {
    if (!saved.isPro) return;
    const name = window.prompt("Name this filter");
    if (!name?.trim()) return;
    saved.create.mutate({ name: name.trim(), criteria: { ...filters } });
  };

  const applySaved = (criteria: Record<string, unknown>) => {
    setFilters({
      mediaType:
        criteria.mediaType === "movie" || criteria.mediaType === "tv"
          ? criteria.mediaType
          : "all",
      minRating:
        typeof criteria.minRating === "number" ? criteria.minRating : 0,
      sort:
        criteria.sort === "rating" || criteria.sort === "oldest"
          ? criteria.sort
          : "recent",
    });
    setPage(1);
  };

  const handleStatusChange = (next: ViewingStatus) => {
    if (next === status) return;
    setStatus(next);
    setPage(1);
  };

  const openEntry = (entry: TitleTrackingDto, progress = false) => {
    const candidate = candidateFromEntry(entry);
    if (openTrackSheet(candidate) && progress) openSubdialog("progress");
  };

  if (query.isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="aspect-[2/3] w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((value) => (
          <StatusChip
            key={value}
            userId={userId}
            status={value}
            filters={filters}
            active={status === value}
            onClick={() => handleStatusChange(value)}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
        <select
          value={filters.mediaType}
          onChange={(e) =>
            updateFilters({
              mediaType: e.target.value as TrackingFilters["mediaType"],
            })
          }
          className="h-8 rounded-full border border-border bg-transparent px-3 text-xs"
          aria-label="Filter by media type"
        >
          <option value="all">All types</option>
          <option value="movie">Movies</option>
          <option value="tv">TV</option>
        </select>
        <select
          value={filters.minRating}
          onChange={(e) => updateFilters({ minRating: Number(e.target.value) })}
          className="h-8 rounded-full border border-border bg-transparent px-3 text-xs"
          aria-label="Minimum rating"
        >
          <option value={0}>Any rating</option>
          {[1, 2, 3, 4, 5].map((rating) => (
            <option key={rating} value={rating}>
              ★ {rating}+
            </option>
          ))}
        </select>
        <select
          value={filters.sort}
          onChange={(e) =>
            updateFilters({ sort: e.target.value as TrackingFilters["sort"] })
          }
          className="h-8 rounded-full border border-border bg-transparent px-3 text-xs"
          aria-label="Sort order"
        >
          <option value="recent">Recent</option>
          <option value="rating">Rating</option>
          <option value="oldest">Oldest</option>
        </select>
        <button
          type="button"
          onClick={saveCurrentFilter}
          disabled={!saved.isPro || saved.create.isPending}
          className="inline-flex h-8 items-center gap-1 rounded-full border border-border px-3 text-xs hover:bg-muted/50 disabled:opacity-50"
        >
          <BookmarkPlus className="h-3.5 w-3.5" />
          Save
        </button>
        {!saved.isPro && <ProLock label="Pro filters" feature="list-tools" />}
      </div>

      {saved.isPro && saved.filters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {saved.filters.map((filter) => (
            <span
              key={filter.id}
              className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-xs"
            >
              <button
                type="button"
                onClick={() => applySaved(filter.criteria)}
                className="hover:text-primary"
              >
                {filter.name}
              </button>
              <button
                type="button"
                onClick={() => saved.remove.mutate(filter.id)}
                aria-label={`Delete ${filter.name}`}
                className="text-muted-foreground hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      {saved.create.error && (
        <p className="text-xs text-destructive">
          {saved.create.error instanceof Error
            ? saved.create.error.message
            : "Could not save filter"}
        </p>
      )}

      {query.error ? (
        <p className="text-sm text-destructive text-center py-10">
          {query.error.message}
        </p>
      ) : entries.length === 0 ? (
        <EmptyState
          icon={Clapperboard}
          title="Nothing here yet"
          description={EMPTY_COPY[status]}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {entries.map((entry) => (
              <TrackingTitleCard
                key={`${entry.mediaType}:${entry.tmdbId}`}
                entry={entry}
                onTrack={() => openEntry(entry)}
                onProgress={() => openEntry(entry, true)}
              />
            ))}
          </div>
          {query.data?.hasMore && (
            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={query.isFetching}
              className="btn-outline w-full h-10 flex items-center justify-center gap-2 text-sm"
            >
              {query.isFetching && <Loader2 className="h-4 w-4 animate-spin" />}
              Load more
            </button>
          )}
        </>
      )}
    </div>
  );
}

function StatusChip({
  userId,
  status,
  filters,
  active,
  onClick,
}: {
  userId: number | undefined;
  status: ViewingStatus;
  filters: TrackingFilters;
  active: boolean;
  onClick: () => void;
}) {
  const countQuery = useTrackingQuery(userId, status, 1, 1, filters);
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "badge h-8 px-3 capitalize",
        active
          ? "badge-default"
          : "badge-outline text-muted-foreground hover:text-foreground"
      )}
    >
      {status} ({countQuery.data?.totalCount ?? 0})
    </button>
  );
}
