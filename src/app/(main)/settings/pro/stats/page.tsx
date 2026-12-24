"use client";

import Link from "next/link";
import Image from "next/image";
import { BarChart3, ChevronLeft, Loader2, Lock, Star, Tv } from "lucide-react";
import { useStats, useStatsTeaser } from "@/hooks/use-stats";
import { tmdbImage } from "@/lib/tmdb";
import type { UserStats } from "@/types/stats";

function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-2xl font-bold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function BarRow({
  label,
  value,
  max,
  suffix,
}: {
  label: string;
  value: number;
  max: number;
  suffix?: string;
}) {
  const pct = max > 0 ? Math.max(4, Math.round((value / max) * 100)) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="truncate">{label}</span>
        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
          {value}
          {suffix}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function StatsBody({ stats }: { stats: UserStats }) {
  const tracked =
    stats.tracking.want + stats.tracking.watching + stats.tracking.watched;
  const genreMax = Math.max(1, ...stats.genres.map((g) => g.count));
  const ratingMax = Math.max(1, ...stats.ratings.map((r) => r.count));
  const activityMax = Math.max(1, ...stats.activity.map((a) => a.events));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Titles tracked" value={tracked} />
        <StatTile label="Watched" value={stats.tracking.watched} />
        <StatTile
          label="Average rating"
          value={stats.tracking.averageRating?.toFixed(1) ?? "–"}
        />
        <StatTile label="Watchlist items" value={stats.watchlistItems} />
        <StatTile label="Likes" value={stats.social.likes} />
        <StatTile label="Saves" value={stats.social.saves} />
        <StatTile label="Comments" value={stats.social.comments} />
        <StatTile label="Watching now" value={stats.tracking.watching} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card space-y-4 p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <BarChart3 className="h-4 w-4 text-primary" />
            Your genres
          </h2>
          {stats.genres.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Track and rate a few titles to see your taste profile.
            </p>
          ) : (
            <div className="space-y-3">
              {stats.genres.map((genre) => (
                <BarRow
                  key={genre.genreId}
                  label={genre.name}
                  value={genre.count}
                  max={genreMax}
                />
              ))}
            </div>
          )}
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Star className="h-4 w-4 text-primary" />
            Ratings
          </h2>
          <div className="space-y-3">
            {[...stats.ratings].reverse().map((bucket) => (
              <BarRow
                key={bucket.rating}
                label={`${"★".repeat(bucket.rating)}${"☆".repeat(5 - bucket.rating)}`}
                value={bucket.count}
                max={ratingMax}
              />
            ))}
          </div>
        </section>
      </div>

      <section className="card space-y-4 p-5">
        <h2 className="text-sm font-semibold">Activity · last 12 months</h2>
        {stats.activity.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activity yet.</p>
        ) : (
          <div className="flex h-28 items-end gap-1.5">
            {stats.activity.map((month) => (
              <div key={month.month} className="group flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t bg-primary/70 transition-colors group-hover:bg-primary"
                  style={{
                    height: `${Math.max(4, (month.events / activityMax) * 100)}%`,
                  }}
                  title={`${month.month}: ${month.events}`}
                />
                <span className="text-[9px] text-muted-foreground">
                  {month.month.slice(5)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {stats.topTitles.length > 0 && (
        <section className="card space-y-3 p-5">
          <h2 className="text-sm font-semibold">Your top-rated</h2>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {stats.topTitles.map((title) => (
              <Link
                key={`${title.tmdbId}:${title.mediaType}`}
                href={`/post/${title.tmdbId}?type=${title.mediaType}`}
                className="w-24 shrink-0 space-y-1"
              >
                <div className="relative aspect-[2/3] overflow-hidden rounded-lg border border-border bg-muted">
                  {title.posterPath ? (
                    <Image
                      src={tmdbImage(title.posterPath, "w185")}
                      alt={title.title}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-2 text-center text-[10px] text-muted-foreground">
                      {title.title}
                    </div>
                  )}
                </div>
                <p className="truncate text-xs">{title.title}</p>
                <p className="text-[10px] text-muted-foreground">
                  {"★".repeat(title.rating)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function StatsPage() {
  const { data, isPro, entitlementLoading, isLoading, error, refetch } = useStats();
  const teaser = useStatsTeaser();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link
          href="/settings/pro"
          className="-ml-2 rounded-lg p-2 transition-colors hover:bg-accent"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <Tv className="h-5 w-5 text-primary" />
          Stats & insights
        </h2>
      </div>

      {entitlementLoading && (
        <div className="flex justify-center py-10">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      )}

      {!entitlementLoading && !isPro && (
        <div className="card space-y-4 p-6">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-primary" />
            <p className="font-semibold">Your stats, so far</p>
          </div>

          {teaser.data ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatTile label="Titles tracked" value={teaser.data.tracked} />
              <StatTile label="Watched" value={teaser.data.watched} />
              <StatTile
                label="Average rating"
                value={teaser.data.averageRating?.toFixed(1) ?? "–"}
              />
              <StatTile
                label="Top genre"
                value={teaser.data.topGenre?.name ?? "–"}
              />
            </div>
          ) : teaser.isLoading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          ) : null}

          <div className="relative overflow-hidden rounded-xl border border-border">
            <div className="space-y-2 p-4 blur-[3px] select-none" aria-hidden="true">
              <div className="h-3 w-2/3 rounded bg-muted" />
              <div className="h-2 w-full rounded bg-muted" />
              <div className="h-2 w-5/6 rounded bg-muted" />
              <div className="flex gap-2 pt-2">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="h-16 flex-1 rounded bg-muted" />
                ))}
              </div>
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/55 p-4 text-center backdrop-blur-[1px]">
              <p className="text-sm font-medium">Unlock your full recap</p>
              <p className="text-xs text-muted-foreground">
                Genres, rating history, activity and top titles.
              </p>
              <Link
                href="/pricing"
                className="btn-primary inline-flex h-9 items-center px-4 text-sm"
              >
                See Pro
              </Link>
            </div>
          </div>
        </div>
      )}

      {isPro && isLoading && (
        <div className="flex justify-center py-10">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      )}

      {isPro && error && (
        <div className="card space-y-3 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Could not load your stats."}
          </p>
          <button
            onClick={() => void refetch()}
            className="rounded-xl border border-border px-4 py-2 text-sm hover:bg-muted/50"
          >
            Try again
          </button>
        </div>
      )}

      {isPro && data && <StatsBody stats={data} />}
    </div>
  );
}
