"use client";

import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { analytics } from "@/lib/analytics";
import type { InteractionStates, UserPostInteractionDto } from "@/types/interactions";

/**
 * A post is addressable by postId (local row) and/or tmdbId (fallback card).
 * Like/save state must be visible through either identity: the server stores
 * interactions by post id, while optimistic writes may only know the tmdb id.
 */
function interactionKeys(postId: number | null, tmdbId: number): number[] {
  const keys = [postId, tmdbId].filter(
    (k): k is number => typeof k === "number" && Number.isFinite(k) && k > 0
  );
  return Array.from(new Set(keys));
}

export function useInteractions(userId: number | undefined) {
  const queryClient = useQueryClient();
  // The mutation always authenticates via the store, so cache keys must use
  // the same id. A parent passing a stale/undefined userId must not desync
  // the optimistic update from the list the heart reads.
  const authUserId = useAuthStore((s) => s.user?.userId);
  const effectiveUserId = authUserId ?? userId;

  const likedQuery = useQuery({
    queryKey: ["likedPosts", effectiveUserId],
    queryFn: () =>
      apiClient<number[]>(`/api/interactions/liked/user/${effectiveUserId}`),
    enabled: !!effectiveUserId,
  });

  const savedQuery = useQuery({
    queryKey: ["savedPosts", effectiveUserId],
    queryFn: () =>
      apiClient<number[]>(`/api/interactions/saved/user/${effectiveUserId}`),
    enabled: !!effectiveUserId,
  });

  const saveInteraction = useMutation({
    mutationFn: (vars: {
      postId: number | null;
      tmdbId: number;
      likeState: boolean;
      saveState: boolean;
    }) => {
      const { user } = useAuthStore.getState();
      if (!user) throw new Error("Not authenticated");
      const now = Date.now();
      const body: UserPostInteractionDto = {
        interactionId: null,
        userId: user.userId,
        postId: vars.postId,
        tmdbId: vars.tmdbId,
        startTimestamp: now - 1000,
        endTimestamp: now,
        likeState: vars.likeState,
        saveState: vars.saveState,
        commentButtonPressed: false,
      };
      return apiClient("/api/interactions/save", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },
    onMutate: async (vars) => {
      const uid = useAuthStore.getState().user?.userId ?? effectiveUserId;
      if (!uid) return;
      await queryClient.cancelQueries({ queryKey: ["likedPosts", uid] });
      await queryClient.cancelQueries({ queryKey: ["savedPosts", uid] });

      const previousLiked = queryClient.getQueryData<number[]>(["likedPosts", uid]);
      const previousSaved = queryClient.getQueryData<number[]>(["savedPosts", uid]);

      // Write BOTH identities (postId and tmdbId) so every surface that knows
      // only one of them still reads the right state.
      const keys = interactionKeys(vars.postId, vars.tmdbId);
      const update = (old: number[] | undefined, on: boolean) => {
        const set = new Set(old ?? []);
        keys.forEach((k) => (on ? set.add(k) : set.delete(k)));
        return Array.from(set);
      };

      queryClient.setQueryData<number[]>(["likedPosts", uid], (old) =>
        update(old, vars.likeState)
      );
      queryClient.setQueryData<number[]>(["savedPosts", uid], (old) =>
        update(old, vars.saveState)
      );

      return { previousLiked, previousSaved };
    },
    onError: (_err, _vars, context) => {
      const uid = useAuthStore.getState().user?.userId ?? effectiveUserId;
      if (!uid) return;
      if (context?.previousLiked) {
        queryClient.setQueryData(["likedPosts", uid], context.previousLiked);
      }
      if (context?.previousSaved) {
        queryClient.setQueryData(["savedPosts", uid], context.previousSaved);
      }
    },
  });

  const stateMutations = useCallback(
    (postId: number | null, tmdbId: number) => {
      const keys = interactionKeys(postId, tmdbId);
      const has = (data?: number[]) => keys.some((k) => data?.includes(k) ?? false);
      return {
        isCurrentlyLiked: has(likedQuery.data),
        isCurrentlySaved: has(savedQuery.data),
      };
    },
    [likedQuery.data, savedQuery.data]
  );

  const toggleLike = useCallback(
    (postId: number | null, tmdbId: number) => {
      // Guest mode: prompt sign-up instead of hitting the API
      if (!useAuthStore.getState().user) {
        useUiStore.getState().openSignupPrompt();
        return;
      }
      const { isCurrentlyLiked, isCurrentlySaved } = stateMutations(postId, tmdbId);
      saveInteraction.mutate({
        postId,
        tmdbId,
        likeState: !isCurrentlyLiked,
        saveState: isCurrentlySaved,
      });
      if (isCurrentlyLiked) analytics.logFeedPostUnlike({ postId, tmdbId });
      else analytics.logFeedPostLike({ postId, tmdbId });
    },
    [stateMutations, saveInteraction]
  );

  const toggleSave = useCallback(
    (postId: number | null, tmdbId: number) => {
      // Guest mode: prompt sign-up instead of hitting the API
      if (!useAuthStore.getState().user) {
        useUiStore.getState().openSignupPrompt();
        return;
      }
      const { isCurrentlyLiked, isCurrentlySaved } = stateMutations(postId, tmdbId);
      saveInteraction.mutate({
        postId,
        tmdbId,
        likeState: isCurrentlyLiked,
        saveState: !isCurrentlySaved,
      });
      if (isCurrentlySaved) analytics.logFeedPostUnsave({ postId, tmdbId });
      else analytics.logFeedPostSave({ postId, tmdbId });
    },
    [stateMutations, saveInteraction]
  );

  const isLiked = useCallback(
    (postId: number | null, tmdbId: number) => {
      const keys = interactionKeys(postId, tmdbId);
      return keys.some((k) => likedQuery.data?.includes(k) ?? false);
    },
    [likedQuery.data]
  );

  const isSaved = useCallback(
    (postId: number | null, tmdbId: number) => {
      const keys = interactionKeys(postId, tmdbId);
      return keys.some((k) => savedQuery.data?.includes(k) ?? false);
    },
    [savedQuery.data]
  );

  return {
    isLiked,
    isSaved,
    toggleLike,
    toggleSave,
  };
}

export function useInteractionStates(userId: number | undefined, postId: number) {
  return useQuery({
    queryKey: ["interactionStates", userId, postId],
    queryFn: () =>
      apiClient<InteractionStates>(
        `/api/interactions/${userId}/${postId}/states`
      ),
    enabled: !!userId && !!postId,
  });
}
