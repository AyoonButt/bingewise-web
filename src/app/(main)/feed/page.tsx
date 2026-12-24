"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { useFeed } from "@/hooks/use-feed";
import { useInteractions } from "@/hooks/use-interactions";
import { useScrollRestoration } from "@/hooks/use-scroll-restoration";
import { getLanguageRegion } from "@/lib/locale";
import { analytics } from "@/lib/analytics";
import { FeedList } from "@/components/feed/FeedList";
import { ProIntroCard } from "@/components/premium/pro-intro-card";
import type { PostDto } from "@/types/post";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";
import { Sparkles } from "lucide-react";

export default function FeedPage() {
  const user = useAuthStore((s) => s.user);
  const authStatus = useAuthStore((s) => s.authStatus);
  const locale = getLanguageRegion(user);
  const region = locale.split("-")[1] ?? "US";
  const {
    posts,
    loadMore,
    refresh,
    rescore,
    isLoading,
    isFetchingNextPage,
    isRefreshing,
    hasNextPage,
  } = useFeed(user?.userId, locale, region, authStatus);
  const { isLiked, isSaved, toggleLike, toggleSave } = useInteractions(
    user?.userId
  );

  // Preserve feed scroll when navigating into a poster detail and back.
  useScrollRestoration("/feed", { ready: posts.length > 0 });

  // Re-tapping the Home nav icon while already on the feed refreshes it.
  const contentRefreshSignal = useUiStore((s) => s.contentRefreshSignal);
  useEffect(() => {
    if (contentRefreshSignal === 0) return;
    refresh();
    window.scrollTo({ top: 0, behavior: "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentRefreshSignal]);

  // "Not interested": hide the card locally and persist the signal for the ML pipeline.
  // Fallback cards (postId == null) are dismissed by tmdbId; the backend resolves a
  // postId itself once the title is seeded into the catalog.
  const [hiddenIds, setHiddenIds] = useState<Set<number>>(new Set());
  const handleNotInterested = useCallback(
    (post: PostDto) => {
      const { user } = useAuthStore.getState();
      if (!user) {
        useUiStore.getState().openSignupPrompt();
        return;
      }
      setHiddenIds((prev) => new Set(prev).add(post.postId ?? post.tmdbId));
      analytics.logFeedNotInterested({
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
      })
        .then(() => rescore(locale))
        .catch(() => {});
    },
    [locale, rescore]
  );
  const visiblePosts = useMemo(
    () => posts.filter((p) => !hiddenIds.has(p.postId ?? p.tmdbId)),
    [posts, hiddenIds]
  );

  const handleRefresh = useCallback(async () => {
    analytics.logFeedRefresh();
    await refresh();
  }, [refresh]);

  return (
    <PullToRefresh onRefresh={handleRefresh} refreshing={isRefreshing}>
      <section aria-label="Personalized recommendations feed" className="space-y-6">
        <header className="hidden md:flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight">Your Feed</h1>
        </header>

        <div className="hidden md:block space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
Your personalized feed, ranked by predicted fit from your genre
          preferences, viewing history, and fans with similar taste. Like and
          save titles to make future picks sharper.
          </p>
        </div>

        <ProIntroCard />

        <FeedList
          posts={visiblePosts}
          isLoading={isLoading}
          isFetchingNextPage={isFetchingNextPage}
          hasNextPage={hasNextPage ?? false}
          loadMore={loadMore}
          onLike={(post) => toggleLike(post.postId, post.tmdbId)}
          onSave={(post) => toggleSave(post.postId, post.tmdbId)}
          onNotInterested={handleNotInterested}
          isLiked={(post) => isLiked(post.postId, post.tmdbId)}
          isSaved={(post) => isSaved(post.postId, post.tmdbId)}
          onRetry={handleRefresh}
        />
      </section>
    </PullToRefresh>
  );
}
