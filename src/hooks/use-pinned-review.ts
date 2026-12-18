"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMyReviews,
  getPinnedReview,
  pinReview,
  unpinReview,
} from "@/lib/profile";

/** Public pinned review for one profile, plus the owner's pin/unpin mutations. */
export function usePinnedReview(userId?: number) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["pinnedReview", userId],
    queryFn: () => getPinnedReview(userId!),
    enabled: !!userId,
    staleTime: 60_000,
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["pinnedReview"] });

  const pin = useMutation({ mutationFn: pinReview, onSuccess: invalidate });
  const unpin = useMutation({ mutationFn: unpinReview, onSuccess: invalidate });

  return {
    pinned: query.data ?? null,
    isLoading: query.isLoading,
    pin,
    unpin,
  };
}

/** The viewer's own recent reviews, for the pin picker. */
export function useMyReviews(enabled: boolean) {
  return useQuery({
    queryKey: ["myReviews"],
    queryFn: getMyReviews,
    enabled,
    staleTime: 60_000,
  });
}
