"use client";

import { useEffect, useRef, useCallback, Fragment } from "react";
import { PostCard } from "./PostCard";
import { FeedSkeleton } from "./FeedSkeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Film } from "lucide-react";
import { AdUnit } from "@/components/ads/AdUnit";
import { AD_INTERVALS, isPlacementEnabled } from "@/lib/ads";
import type { PostDto } from "@/types/post";

// Feed display ads are currently disabled. Flip FEED_ADS_DISABLED to false to
// reintroduce them — the AdUnit component, slots, and interval logic are intact.
const FEED_ADS_DISABLED = true;
const FEED_ADS = !FEED_ADS_DISABLED && isPlacementEnabled("feed");

interface FeedListProps {
  posts: PostDto[];
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  loadMore: () => void;
  onLike: (post: PostDto) => void;
  onSave: (post: PostDto) => void;
  onNotInterested?: (post: PostDto) => void;
  isLiked: (post: PostDto) => boolean;
  isSaved: (post: PostDto) => boolean;
  /** Retry affordance for the empty state (e.g. guest slate came back empty). */
  onRetry?: () => void;
}

export function FeedList({
  posts,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  loadMore,
  onLike,
  onSave,
  onNotInterested,
  isLiked,
  isSaved,
  onRetry,
}: FeedListProps) {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const sentinelCallback = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) observerRef.current.disconnect();
      if (!node) return;

      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
            loadMore();
          }
        },
        { rootMargin: "200px" }
      );
      observerRef.current.observe(node);
    },
    [hasNextPage, isFetchingNextPage, loadMore]
  );

  if (isLoading) return <FeedSkeleton />;

  if (posts.length === 0) {
    return (
      <EmptyState
        icon={Film}
        title="Your recommendations are being prepared"
        description="We're still personalizing your feed — check back in a moment or pull to refresh."
        action={
          onRetry ? (
            <button
              type="button"
              onClick={() => onRetry()}
              className="btn-primary h-10 px-5 text-sm font-semibold"
            >
              Try again
            </button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {posts
        // TMDB/degraded fallback cards (postId == null) render like any other
        // card — matching the mobile feed. They are identified by tmdbId and only
        // their postId-keyed actions (like/save) are unavailable until the
        // backend seeds the real post.
        .filter((p): p is PostDto => Boolean(p))
        .map((post, index) => {
          const pid = post.postId;
          return (
            <Fragment key={pid ?? post.tmdbId}>
              <PostCard
                post={post}
                isLiked={isLiked(post)}
                isSaved={isSaved(post)}
                onLike={() => onLike(post)}
                onSave={() => onSave(post)}
                onNotInterested={
                  onNotInterested ? () => onNotInterested(post) : undefined
                }
                enablePosterDoubleTap
                position={index}
              />
              {FEED_ADS && index > 0 && index % AD_INTERVALS.feed === AD_INTERVALS.feed - 1 && (
                <AdUnit placement="feed" className="my-4" />
              )}
            </Fragment>
          );
        })}
      <div ref={sentinelCallback} className="h-4" />
      {isFetchingNextPage && (
        <div className="flex justify-center py-4">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      )}
    </div>
  );
}
