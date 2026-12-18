"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEntitlement } from "@/hooks/use-entitlement";
import {
  createSavedFilter,
  deleteSavedFilter,
  listSavedFilters,
} from "@/lib/saved-filters";

/** Saved tracking filters; the backend also enforces Pro. */
export function useSavedFilters() {
  const { isPro } = useEntitlement();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["savedFilters"],
    queryFn: listSavedFilters,
    enabled: isPro,
    staleTime: 60_000,
    retry: false,
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["savedFilters"] });

  const create = useMutation({
    mutationFn: ({
      name,
      criteria,
    }: {
      name: string;
      criteria: Record<string, unknown>;
    }) => createSavedFilter(name, criteria),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) => deleteSavedFilter(id),
    onSuccess: invalidate,
  });

  return {
    filters: query.data ?? [],
    isLoading: query.isLoading,
    isPro,
    create,
    remove,
  };
}
