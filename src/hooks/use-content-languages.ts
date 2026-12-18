"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getContentLanguages,
  setContentLanguages,
} from "@/lib/content-languages";
import { useAuthStore } from "@/stores/auth-store";

/** Viewer-owned feed language set; the backend enforces the Pro limit. */
export function useContentLanguages() {
  const userId = useAuthStore((s) => s.user?.userId);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["contentLanguages", userId],
    queryFn: getContentLanguages,
    enabled: !!userId,
    staleTime: 60_000,
  });

  const update = useMutation({
    mutationFn: setContentLanguages,
    onSuccess: (data) => {
      queryClient.setQueryData(["contentLanguages", userId], data);
    },
  });

  return { ...query, update };
}
