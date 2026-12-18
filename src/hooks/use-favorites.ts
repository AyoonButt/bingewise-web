"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addFavorite, getFavorites, removeFavorite } from "@/lib/profile";
import type { AddFavoriteRequest } from "@/types/profile";

/**
 * Profile favorites for one account. Reads are public; mutations are
 * optimistic-free (small payload) and invalidate the shared list.
 */
export function useFavorites(userId?: number) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["favorites", userId],
    queryFn: () => getFavorites(userId!),
    enabled: !!userId,
    staleTime: 60_000,
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["favorites", userId] });

  const add = useMutation({
    mutationFn: (input: AddFavoriteRequest) => addFavorite(input),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: ({ tmdbId, mediaType }: { tmdbId: number; mediaType: string }) =>
      removeFavorite(tmdbId, mediaType),
    onSuccess: invalidate,
  });

  return {
    favorites: query.data ?? [],
    isLoading: query.isLoading,
    add,
    remove,
  };
}
