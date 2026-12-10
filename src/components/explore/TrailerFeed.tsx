"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { useRouter } from "next/navigation";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { openTrackSheetForPost } from "@/stores/tracking-sheet-store";
import { TrailerCard } from "./TrailerCard";
import { AdUnit } from "@/components/ads/AdUnit";
import { AD_INTERVALS, isPlacementEnabled } from "@/lib/ads";
import { CommentBottomSheet } from "@/components/comments/CommentBottomSheet";
import { ShareDialog } from "@/components/share/ShareDialog";
import { useTrailerInteractionTracker } from "@/hooks/use-trailer-interactions";
import { analytics } from "@/lib/analytics";
import {
  isVideoKeyFailed,
  loadFailedVideoKeys,
  reportVideoKeyFailed,
} from "@/lib/youtube-player-pool";
import { getLanguageRegion } from "@/lib/locale";
import { usePullToRefresh } from "@/hooks/use-pull-to-refresh";
import { useScrollRestoration } from "@/hooks/use-scroll-restoration";
import { useReelHeight } from "@/hooks/use-reel-height"
import type { ContentResponse, PostDto } from "@/types/post";

export function TrailerFeed({
  initialPage,
  guestRegion,
}: {
  /**
   * Server-rendered first guest page (see lib/explore-server). Seeded into the
   * infinite query for every non-authenticated state — on the server the auth
   * store is still "restoring", and gating on "guest" would render the empty
   * state instead of trailers. The server only fetches this when no
   * accessToken cookie is present, and authenticated queries never receive it.
   */
  initialPage?: ContentResponse | null;
  /**
   * Edge-geo region for guest fetches, matching the SSR seed's region.
   * Signed-in users ignore this (their locale comes from their profile).
   */
  guestRegion?: string;
}) {
  const user = useAuthStore((s) => s.user);
  const authStatus = useAuthStore((s) => s.authStatus);
  const userId = user?.userId;
  const language = getLanguageRegion(user);
  const region = language.split("-")[1] ?? "US";
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement | null>(null) as MutableRefObject<HTMLDivElement | null>;
  // Track the scroll container node itself: it only mounts once items exist
  // (loading/empty branches render instead), so a mount-only effect reading
  // scrollRef.current can miss it entirely. Logged-in visitors hit this on
  // every direct load (no SSR seed, auth still "restoring" at first render),
  // leaving activeIndex pinned at 0 — only the first trailer ever plays.
  const [scrollNode, setScrollNode] = useState<HTMLDivElement | null>(null);
  const setScrollRef = useCallback((node: HTMLDivElement | null) => {
    scrollRef.current = node;
    setScrollNode(node);
  }, []);
  const reelHeight = useReelHeight(scrollRef);

  const EXPLORE_ADS = isPlacementEnabled("explore");

  // Videos that failed to play are hidden for the rest of the session.
  const removedIdsRef = useRef<Set<number>>(new Set());
  const [removedVersion, setRemovedVersion] = useState(0);

  const [muted, setMuted] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const [commentPostId, setCommentPostId] = useState<number | null>(null);
  const commentAnchorRef = useRef<HTMLElement | null>(null);
  const [sharePost, setSharePost] = useState<PostDto | null>(null);

  const [likedTrailerIds, setLikedTrailerIds] = useState<Set<number>>(new Set());
  const [savedTrailerIds, setSavedTrailerIds] = useState<Set<number>>(new Set());

  const {
    beginSession,
    endSession,
    updateMuted,
    updateLikeState,
    updateSaveState,
    updateCommentPressed,
  } = useTrailerInteractionTracker(userId);

  const query = useInfiniteQuery({
    queryKey: ["trailers", userId, language, authStatus],
    // A signed-in visitor must not be served guest trailers while the session
    // is still being restored on first paint.
    enabled:
      authStatus === "authenticated" ? Boolean(userId) : authStatus === "guest",
    queryFn: async ({ pageParam }): Promise<ContentResponse> => {
      const current = useAuthStore.getState();
      if (
        current.authStatus !== authStatus ||
        (current.user?.userId || undefined) !== userId
      ) {
        throw new Error("Session changed while loading trailers");
      }
      const cursor = pageParam as string | null;
      const params = new URLSearchParams({ limit: "20", contentType: "trailers" });
      if (cursor) params.set("cursor", cursor);

      if (userId) {
        return await apiClient<ContentResponse>(
          `/api/recommendations/${userId}/${language}?${params.toString()}`
        );
      }

      if (authStatus !== "guest") {
        throw new Error("Session is still restoring");
      }

      // Guest mode: same endpoint the mobile app uses (unauthenticated).
      // Backend returns a ContentResponse object (with `.posts`); keep the bare
      // array fallback just in case.
      const [lang] = language.split("-");
      // Same single-region request mobile makes (lib/explore-server mirrors
      // it for SSR). The seed-playable gate below + backend quality pre-filter
      // make a separate region-escalation workaround unnecessary.
      const guestData = await fetch(
        `/api/backend/api/recommendations/guest?language=${lang}&region=${guestRegion ?? region}&contentType=trailers&limit=15`
      ).then((r) => {
        if (!r.ok) throw new Error(`Guest trailers error: ${r.status}`);
        return r.json();
      });
      const posts: PostDto[] = Array.isArray(guestData)
        ? guestData
        : ((guestData?.posts as PostDto[] | undefined) ?? []);
      return {
        posts,
        totalCount: posts.length,
        recentCount: posts.length,
        qualityCount: 0,
        hasQualityFallback: false,
        contentType: "recommendations",
        nextCursor: !Array.isArray(guestData) ? (guestData?.nextCursor ?? null) : null,
        hasMore: !Array.isArray(guestData) ? (guestData?.hasMore ?? false) : false,
      } as ContentResponse;
    },
    getNextPageParam: (lastPage) =>
      lastPage?.hasMore && lastPage?.nextCursor ? lastPage.nextCursor : undefined,
    initialPageParam: null as string | null,
    // Render the server-fetched guest page immediately (SSR HTML + no
    // refetch on mount — the global staleTime is 5 min). Never seed an
    // authenticated query: guest data must not leak into a personal feed.
    // Never seed a page with zero playable posts either: a fresh-but-empty
    // seed suppresses the client fetch and strands guests on the empty
    // state (the server already refuses to send such pages; belt + braces).
    initialData:
      authStatus !== "authenticated" &&
      initialPage?.posts.some((p) => Boolean(p.videoKey))
        ? { pages: [initialPage], pageParams: [null] }
        : undefined,
  });

  useEffect(() => {
    loadFailedVideoKeys();
  }, []);

  // Raw (failure-independent) list — drives pagination/load-more decisions so a
  // video failing can never shrink the count that triggers the next fetch.
  const rawPosts = useMemo(
    () => query.data?.pages.flatMap((p) => p?.posts ?? []) ?? [],
    [query.data]
  );

  // Clean dedup + filter: exclude failed videos + already-removed (not-interested) items.
  // When items runs low, the useEffect below loads more from the infinite query.
  const items = useMemo(() => {
    void removedVersion;
    const seen = new Set<number>();
    const result: PostDto[] = [];
    for (const post of rawPosts) {
      const id = post.postId ?? post.tmdbId;
      if (!post.videoKey || isVideoKeyFailed(post.videoKey)) continue;
      if (seen.has(id) || removedIdsRef.current.has(id)) continue;
      seen.add(id);
      result.push(post);
    }
    return result;
  }, [rawPosts, removedVersion]);
  const itemsLengthRef = useRef(items.length);
  itemsLengthRef.current = items.length;

  // Preserve reel position when navigating into a poster detail and back.
  useScrollRestoration("/explore", {
    containerRef: scrollRef,
    ready: items.length > 0,
  });

  // On first mount, briefly wait then scroll the page so the reel (and its
  // centered first/active card) fills the viewport with the page intro copy
  // scrolled out of view. One-shot per mount, and skipped if the user has
  // already scrolled the page themselves during the wait (or a restored
  // session already positioned it).
  const didAutoCenterRef = useRef(false);
  useEffect(() => {
    if (didAutoCenterRef.current || items.length === 0) return;
    didAutoCenterRef.current = true;
    const container = scrollRef.current;
    if (!container) return;

    const timer = setTimeout(() => {
      if (window.scrollY > 8) return;
      const rect = container.getBoundingClientRect();
      if (rect.top <= 8) return;
      const siteHeader = Array.from(document.querySelectorAll("header")).find(
        (h) => ["sticky", "fixed"].includes(getComputedStyle(h).position)
      );
      const headerOffset = siteHeader?.offsetHeight ?? 0;
      const targetY = Math.max(0, rect.top + window.scrollY - headerOffset);
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      window.scrollTo({
        top: targetY,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [items.length]);

  const loading = query.isLoading && items.length === 0;

  const loadMore = useCallback(() => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      query.fetchNextPage();
    }
  }, [query]);

  const refresh = useCallback(async () => {
    removedIdsRef.current = new Set();
    analytics.logTrailerFeedRefresh();
    await query.refetch();
    setActiveIndex(0);
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ top: 0 }));
  }, [query]);

  const ptr = usePullToRefresh({
    onRefresh: refresh,
    scrollRef,
    refreshing: query.isFetching && items.length > 0,
  });

  // Re-tapping the Explore nav icon while already here refreshes the deck.
  const contentRefreshSignal = useUiStore((s) => s.contentRefreshSignal);
  useEffect(() => {
    if (contentRefreshSignal === 0) return;
    refresh();
  }, [contentRefreshSignal, refresh]);

  // Index of the active item within the RAW list (not the filtered `items`),
  // so prefetch proximity is measured against content that actually loaded.
  const activeRawIndex = useMemo(() => {
    const post = items[activeIndex];
    const id = post ? (post.postId ?? post.tmdbId) : null;
    if (id == null) return -1;
    return rawPosts.findIndex((p) => (p.postId ?? p.tmdbId) === id);
  }, [items, activeIndex, rawPosts]);

  // Prefetch when the user is within 5 raw items of the loaded end. Keyed on the
  // RAW length (never shrinks on video failure), so a player error can't trigger
  // the refill and can't re-arm this effect. Each fetch only grows rawPosts, so
  // the threshold stops being satisfied after one pull — no run-away fetching.
  useEffect(() => {
    if (
      query.hasNextPage &&
      !query.isFetchingNextPage &&
      rawPosts.length - activeRawIndex - 1 <= 5
    ) {
      loadMore();
    }
  }, [rawPosts.length, activeRawIndex, query.hasNextPage, query.isFetchingNextPage, loadMore]);

  // Bounded refill when an entire page yields no playable videos (e.g. a locale
  // where most keys are broken). Caps consecutive empty fetches so a fully
  // broken region can't drain the catalog or storm the recommendations endpoint.
  const emptyStreakRef = useRef(0);
  useEffect(() => {
    if (query.isLoading) return;
    if (items.length > 0) {
      emptyStreakRef.current = 0;
      return;
    }
    if (query.hasNextPage && !query.isFetchingNextPage) {
      emptyStreakRef.current += 1;
      if (emptyStreakRef.current <= 3) loadMore();
    }
  }, [items.length, query.hasNextPage, query.isFetchingNextPage, query.isLoading, loadMore]);

  useEffect(() => {
    const container = scrollNode;
    if (!container) return;

    let settleTimer: ReturnType<typeof setTimeout> | null = null;

    const evaluate = () => {
      const { scrollTop, clientHeight } = container;
      if (!clientHeight) return;
      const raw = scrollTop / clientHeight;
      const snappedIndex = Math.round(raw);
      // Deadband: only commit once the scroll has genuinely settled into a
      // slide (not mid-flight between two).
      if (
        snappedIndex !== activeIndexRef.current &&
        snappedIndex >= 0 &&
        snappedIndex < itemsLengthRef.current &&
        Math.abs(raw - snappedIndex) < 0.25
      ) {
        activeIndexRef.current = snappedIndex;
        setActiveIndex(snappedIndex);
      }
    };

    // Settle-based commits: only evaluate after scrolling has been quiet for
    // a beat. The previous rAF + 400ms cooldown could still ping-pong when
    // the snap animation or a container resize (measured reel height landing
    // after mount) kept nudging scrollTop across a slide boundary — each
    // flip swaps the pooled player, producing the runaway "next video"
    // cascade. Mid-scroll the player simply stays on the last committed
    // slide, which is also what native reels do.
    const onScroll = () => {
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = setTimeout(evaluate, 150);
    };

    container.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", onScroll);
      if (settleTimer) clearTimeout(settleTimer);
    };
  }, [scrollNode]);

  // Anchor the scroll position when the measured reel height replaces the
  // CSS calc height (mobile): slides are 100% of container height, so a
  // height change without scrollTop adjustment shifts `scrollTop /
  // clientHeight` by whole slides and can commit a phantom index change.
  const prevReelHeightRef = useRef<number | null>(null);
  useEffect(() => {
    if (reelHeight == null) return;
    const container = scrollRef.current;
    const prev = prevReelHeightRef.current;
    prevReelHeightRef.current = reelHeight;
    if (!container || prev == null || prev === reelHeight) return;
    if (activeIndexRef.current > 0) {
      container.scrollTop = activeIndexRef.current * reelHeight;
    }
  }, [reelHeight]);

  const activeId = useMemo(() => {
    const post = items[activeIndex];
    return post ? (post.postId ?? post.tmdbId) : null;
  }, [items, activeIndex]);

  // Impression for the active (on-screen) trailer slide.
  useEffect(() => {
    const post = items[activeIndex];
    if (!post) return;
    analytics.logTrailerImpression({
      postId: post.postId,
      mediaType: post.type,
      tmdbId: post.tmdbId,
      position: activeIndex,
    });
    // Only re-fire when the active slide actually changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, activeId]);

  useEffect(() => {
    if (activeId == null) endSession();
  }, [activeId, endSession]);

  const handleStarted = useCallback(
    (postId: number) => {
      if (postId) {
        const post = items.find((p) => (p.postId ?? p.tmdbId) === postId);
        analytics.logTrailerPlay(postId, post?.type);
        beginSession(postId, muted);
      }
    },
    [beginSession, muted, items]
  );

  const handleToggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      const post = items[activeIndex];
      analytics.logTrailerMute(post?.postId, next);
      updateMuted(next);
      return next;
    });
  }, [updateMuted, items, activeIndex]);

  const handleLikeClick = useCallback(
    (post: PostDto) => {
      const postId = post.postId;
      if (!postId || !user) return;
      setLikedTrailerIds((ids) => {
        const next = new Set(ids);
        const liked = !next.has(postId);
        if (liked) next.add(postId);
        else next.delete(postId);
        const ref = { postId, mediaType: post.type, tmdbId: post.tmdbId };
        if (liked) analytics.logTrailerLike(ref);
        else analytics.logTrailerUnlike(ref);
        updateLikeState(liked);
        return next;
      });
    },
    [user, updateLikeState]
  );

  const handleSaveClick = useCallback(
    (post: PostDto) => {
      if (openTrackSheetForPost(post)) return;
      const postId = post.postId;
      if (!postId || !user) return;
      setSavedTrailerIds((ids) => {
        const next = new Set(ids);
        const saved = !next.has(postId);
        if (saved) next.add(postId);
        else next.delete(postId);
        const ref = { postId, mediaType: post.type, tmdbId: post.tmdbId };
        if (saved) analytics.logTrailerSave(ref);
        else analytics.logTrailerUnsave(ref);
        updateSaveState(saved);
        return next;
      });
    },
    [user, updateSaveState]
  );

  const handleCommentClick = useCallback(
    (post: PostDto, anchor: HTMLElement | null) => {
      const postId = post.postId;
      if (!postId || !user) return;
      analytics.logTrailerCommentTap(postId);
      updateCommentPressed(true);
      commentAnchorRef.current = anchor;
      setCommentPostId(postId);
    },
    [user, updateCommentPressed]
  );

  const handleInfoClick = useCallback(
    (post: PostDto) => {
      router.push(`/post/${post.tmdbId}?type=${post.type}`);
    },
    [router]
  );

  const handleShareClick = useCallback(
    (post: PostDto) => {
      if (!user) return;
      setSharePost(post);
    },
    [user]
  );

  const handleVideoError = useCallback(
    (post: PostDto, reason: string) => {
      const videoKey = post.videoKey;
      if (videoKey) {
        reportVideoKeyFailed(videoKey, reason);
      }
      // Match mobile app: do NOT remove the video from the feed.
      // The card sets videoFailed=true which makes canPlay=false,
      // so the player won't be acquired. The video stays visible
      // as a poster — the user scrolls manually. Removing on error
      // causes: error → removal → recomposition → new video → error cascade.
    },
    []
  );

  // "Not interested": drop the slide immediately and persist the signal for the ML pipeline.
  // Fallback cards (postId == null) are dismissed by tmdbId; the backend resolves a
  // postId itself once the title is seeded into the catalog. The removal key matches
  // the `postId ?? tmdbId` identity used by the items filter above.
  const handleNotInterested = useCallback((post: PostDto) => {
    const { user } = useAuthStore.getState();
    if (!user) {
      useUiStore.getState().openSignupPrompt();
      return;
    }
    removedIdsRef.current.add(post.postId ?? post.tmdbId);
    setRemovedVersion((v) => v + 1);
    analytics.logTrailerNotInterested({
      postId: post.postId,
      mediaType: post.type,
      tmdbId: post.tmdbId,
    });
    apiClient("/api/not-interested", {
      method: "POST",
      body: JSON.stringify({
        userId: user.userId,
        postId: post.postId ?? null,
        tmdbId: post.tmdbId,
      }),
    }).catch(() => {});
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-16 px-4 space-y-4">
        <p className="text-muted-foreground text-sm">
          Your recommendations are being prepared — we&rsquo;re still
          personalizing Explore. Check back in a moment.
        </p>
        <button
          type="button"
          onClick={() => void refresh()}
          className="btn-primary h-10 px-5 text-sm font-semibold"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div
      ref={setScrollRef}
      data-active-index={activeIndex}
      className="w-full h-[calc(100dvh-8rem-env(safe-area-inset-bottom,0px))] lg:h-[calc(100vh-4rem)] overflow-y-scroll snap-y snap-mandatory snap-scroll"
      style={{
        scrollBehavior: "auto",
        overscrollBehavior: "contain",
        height: reelHeight ?? undefined,
      }}
    >
      <div
        style={{
          height: ptr.pull,
          overflow: "hidden",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          transition: ptr.isRefreshing ? "height 200ms ease" : "none",
        }}
      >
        {ptr.isRefreshing && (
          <div className="pb-3">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>
      {items.map((post, index) => {
        const id = post.postId ?? post.tmdbId;
        const isActive = index === activeIndex;
        return (
          <Fragment key={id}>
            <div
              className="snap-start snap-always snap-stop-always w-full h-full flex items-center justify-center"
            >
              <TrailerCard
                post={post}
                active={isActive}
                muted={muted}
                playerContainerRef={scrollRef}
                isLiked={post.postId ? likedTrailerIds.has(post.postId) : false}
                isSaved={post.postId ? savedTrailerIds.has(post.postId) : false}
                onToggleMute={handleToggleMute}
                onStarted={handleStarted}
                onMutedChange={updateMuted}
                onLikeClick={() => handleLikeClick(post)}
                onSaveClick={() => handleSaveClick(post)}
                onCommentClick={(anchor) => handleCommentClick(post, anchor)}
                onInfoClick={() => handleInfoClick(post)}
                onShareClick={() => handleShareClick(post)}
                onNotInterested={() => handleNotInterested(post)}
                onError={(reason) => handleVideoError(post, reason)}
              />
            </div>
            {EXPLORE_ADS &&
              index > 0 &&
              index % AD_INTERVALS.explore === AD_INTERVALS.explore - 1 && (
                <div className="snap-start snap-always snap-stop-always w-full h-full flex items-center justify-center px-4">
                  <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card p-2">
                    <AdUnit placement="explore" minHeight={280} />
                  </div>
                </div>
              )}
          </Fragment>
        );
      })}
      {query.isFetchingNextPage && (
        <div className="snap-start snap-always snap-stop-always w-full h-full flex items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      )}
      {!query.hasNextPage && items.length > 0 && (
        <div className="snap-start snap-always snap-stop-always w-full h-full flex items-center justify-center text-sm text-muted-foreground">
          You&rsquo;re all caught up
        </div>
      )}

      {commentPostId && (
        <CommentBottomSheet
          postId={commentPostId}
          anchorRef={commentAnchorRef}
          onClose={() => setCommentPostId(null)}
        />
      )}

      {sharePost && user && (
        <ShareDialog
          postId={sharePost.postId ?? 0}
          postTitle={sharePost.title}
          postMediaType={sharePost.type}
          onClose={() => setSharePost(null)}
        />
      )}
    </div>
  );
}
