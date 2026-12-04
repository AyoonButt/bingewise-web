"use client";

import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { analytics } from "@/lib/analytics";
import type { InteractionStates, UserPostInteractionDto } from "@/types/interactions";

export function useInteractions(userId: number | undefined) {
  const queryClient = useQueryClient();

  const likedQuery = useQuery({
    queryKey: ["likedPosts", userId],
    queryFn: () =>
      apiClient<number[]>(`/api/interactions/liked/user/${userId}`),
    enabled: !!userId,
  });

  const savedQuery = useQuery({
    queryKey: ["savedPosts", userId],
    queryFn: () =>
      apiClient<number[]>(`/api/interactions/saved/user/${userId}`),
    enabled: !!userId,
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
      if (!userId) return;
      await queryClient.cancelQueries({ queryKey: ["likedPosts", userId] });
      await queryClient.cancelQueries({ queryKey: ["savedPosts", userId] });

      const previousLiked = queryClient.getQueryData<number[]>(["likedPosts", userId]);
      const previousSaved = queryClient.getQueryData<number[]>(["savedPosts", userId]);

      // Identity is postId ?? tmdbId so TMDB fallback cards track like/save state too.
      const key = vars.postId ?? vars.tmdbId;

      queryClient.setQueryData<number[]>(["likedPosts", userId], (old = []) =>
        vars.likeState
          ? old.includes(key) ? old : [...old, key]
          : old.filter((id) => id !== key)
      );

      queryClient.setQueryData<number[]>(["savedPosts", userId], (old = []) =>
        vars.saveState
          ? old.includes(key) ? old : [...old, key]
          : old.filter((id) => id !== key)
      );

      return { previousLiked, previousSaved };
    },
    onError: (_err, _vars, context) => {
      if (!userId) return;
      if (context?.previousLiked) {
        queryClient.setQueryData(["likedPosts", userId], context.previousLiked);
      }
      if (context?.previousSaved) {
        queryClient.setQueryData(["savedPosts", userId], context.previousSaved);
      }
    },
  });

  const stateMutations = useCallback(
    (postId: number | null, tmdbId: number) => {
      const key = postId ?? tmdbId;
      const isCurrentlyLiked = likedQuery.data?.includes(key) ?? false;
      const isCurrentlySaved = savedQuery.data?.includes(key) ?? false;
      return { isCurrentlyLiked, isCurrentlySaved };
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
    (postId: number | null, tmdbId: number) =>
      likedQuery.data?.includes(postId ?? tmdbId) ?? false,
    [likedQuery.data]
  );

  const isSaved = useCallback(
    (postId: number | null, tmdbId: number) =>
      savedQuery.data?.includes(postId ?? tmdbId) ?? false,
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
