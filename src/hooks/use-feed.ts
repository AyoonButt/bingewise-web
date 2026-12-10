"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  useInfiniteQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { apiClient, apiClientWithHeaders } from "@/lib/api-client";
import { useAuthStore, type AuthStatus } from "@/stores/auth-store";
import type { ContentResponse, PostDto } from "@/types/post";

export interface RecommendationHeaders {
  degradedMode: string | null;
  source: string | null;
  rankingStrategy: string | null;
  fallbackMode: string | null;
  stageGate: string | null;
}

const RECOMMENDATION_HEADER_NAMES = {
  degradedMode: "X-Degraded-Mode",
  source: "X-Recommendation-Source",
  rankingStrategy: "X-Ranking-Strategy",
  fallbackMode: "X-Fallback-Mode",
  stageGate: "X-Stage-Gate",
} as const;

function readRecommendationHeaders(headers: Headers): RecommendationHeaders {
  return {
    degradedMode: headers.get(RECOMMENDATION_HEADER_NAMES.degradedMode),
    source: headers.get(RECOMMENDATION_HEADER_NAMES.source),
    rankingStrategy: headers.get(RECOMMENDATION_HEADER_NAMES.rankingStrategy),
    fallbackMode: headers.get(RECOMMENDATION_HEADER_NAMES.fallbackMode),
    stageGate: headers.get(RECOMMENDATION_HEADER_NAMES.stageGate),
  };
}

export function useFeed(
  userId: number | undefined,
  language: string,
  region: string,
  authStatus: AuthStatus
) {
  const queryClient = useQueryClient();
  const feedQueryKey = useMemo(
    () => ["feed", userId, language, region, authStatus],
    [userId, language, region, authStatus]
  );
  const [rankingHeaders, setRankingHeaders] = useState<RecommendationHeaders>({
    degradedMode: null,
    source: null,
    rankingStrategy: null,
    fallbackMode: null,
    stageGate: null,
  });

  const query = useInfiniteQuery({
    queryKey: feedQueryKey,
    // Never fire the guest endpoint while the session is still being restored:
    // a signed-in user would otherwise get a guest feed on first paint.
    enabled:
      authStatus === "authenticated" ? Boolean(userId) : authStatus === "guest",
    queryFn: async ({ pageParam }): Promise<ContentResponse> => {
      const current = useAuthStore.getState();
      if (
        current.authStatus !== authStatus ||
        (current.user?.userId || undefined) !== userId
      ) {
        throw new Error("Session changed while loading the feed");
      }
      const cursor = pageParam as string | null;
      const params = new URLSearchParams({ limit: "20", contentType: "posts" });
      if (cursor) params.set("cursor", cursor);

      if (userId) {
        const response = await apiClientWithHeaders<ContentResponse>(
          `/api/recommendations/${userId}/${language}?${params.toString()}`
        );
        setRankingHeaders(readRecommendationHeaders(response.headers));
        return response.data;
      }

      if (authStatus !== "guest") {
        throw new Error("Session is still restoring");
      }

      // Guest mode: same endpoint the mobile app uses (unauthenticated).
      // Backend returns a ContentResponse object (with `.posts`); keep the bare
      // array fallback just in case.
      const [lang] = language.split("-");
      const guestLimit = guestFetchCountRef.current++ % 2 === 0 ? 25 : 100;
      const guestResponse = await fetch(
        `/api/backend/api/recommendations/guest?language=${lang}&region=${region}&contentType=posts&limit=${guestLimit}`
      );
      setRankingHeaders(readRecommendationHeaders(guestResponse.headers));
      if (!guestResponse.ok) {
        throw new Error(`Guest feed error: ${guestResponse.status}`);
      }
      const guestData = await guestResponse.json();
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
  });

  const posts: PostDto[] = useMemo(
    () => query.data?.pages.flatMap((p) => p?.posts ?? []).filter(Boolean) ?? [],
    [query.data?.pages]
  );

  // Bounded refill: the Feed tab scrolls via a bottom sentinel, so an empty page
  // (backend keeps hasMore=true but yields nothing) would otherwise keep firing
  // loadMore. Cap consecutive empty fetches so a sparse catalog can't storm the
  // recommendations endpoint.
  const emptyStreakRef = useRef(0);
  // Guest slates are sampled per request but rotate slowly; alternating the
  // requested limit between fetches makes pull-to-refresh return a visibly
  // different set instead of the identical cached slate.
  const guestFetchCountRef = useRef(0);
  const loadMore = useCallback(() => {
    if (!(query.hasNextPage && !query.isFetchingNextPage)) return;
    if (emptyStreakRef.current >= 3) return;
    const before = query.data?.pages.flatMap((p) => p?.posts ?? []).length ?? 0;
    void query.fetchNextPage().then(() => {
      const after = query.data?.pages.flatMap((p) => p?.posts ?? []).length ?? 0;
      emptyStreakRef.current = after === before ? emptyStreakRef.current + 1 : 0;
    });
  }, [query]);

  const refresh = useCallback(async () => {
    emptyStreakRef.current = 0;
    // Guest slates rotate slowly and often come back identical, which makes
    // refresh look broken. The backend alternates between sampled sets per
    // request, so one extra refetch when the IDs are unchanged lands on the
    // alternate slate.
    const idsOf = (pages: ContentResponse[] | undefined): string =>
      (pages ?? [])
        .flatMap((p) => p?.posts ?? [])
        .map((p) => p?.postId ?? p?.tmdbId)
        .join(",");
    const before = idsOf(query.data?.pages);

    // Return the promise chain so pull-to-refresh can await the actual
    // refetch instead of flashing the spinner and resetting immediately.
    const result = await query.refetch();

    if (!userId && authStatus === "guest") {
      const after = idsOf(result.data?.pages);
      if (before && after === before) {
        await query.refetch();
      }
    }
    return result;
  }, [query, userId, authStatus]);

  const rescore = useCallback(
    async (rescoreLanguage = language) => {
      if (!userId) return;
      const postIds = Array.from(
        new Set(
          posts
            .map((post) => post.postId)
            .filter((id): id is number => typeof id === "number" && id > 0)
        )
      ).slice(0, 100);
      if (postIds.length === 0) return;

      const rescored = await apiClient<PostDto[]>(
        `/api/recommendations/${userId}/rescore`,
        {
          method: "POST",
          body: JSON.stringify({ postIds, language: rescoreLanguage }),
        }
      );
      const byId = new Map<number, PostDto>();
      for (const post of rescored) {
        if (typeof post.postId === "number") byId.set(post.postId, post);
      }
      if (byId.size === 0) return;

      queryClient.setQueryData<InfiniteData<ContentResponse>>(feedQueryKey, (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            posts: page.posts.map((post) => {
              const replacement = post.postId == null ? undefined : byId.get(post.postId);
              return replacement ?? post;
            }),
          })),
        };
      });
    },
    [userId, language, posts, queryClient, feedQueryKey]
  );

  return {
    posts,
    loadMore,
    refresh,
    rescore,
    rankingHeaders,
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    isRefreshing: query.isFetching && (query.data?.pages.length ?? 0) > 0,
    hasNextPage: query.hasNextPage,
  };
}
