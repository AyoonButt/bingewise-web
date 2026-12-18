"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getProfileSettings,
  updateProfileSettings,
} from "@/lib/profile";
import type { ProfileTheme } from "@/types/profile";

export function useProfileSettings(userId?: number) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["profileSettings", userId],
    queryFn: () => getProfileSettings(userId!),
    enabled: !!userId,
    staleTime: 60_000,
  });

  const update = useMutation({
    mutationFn: (theme: ProfileTheme | null) => updateProfileSettings(theme),
    onSuccess: (saved) => {
      queryClient.setQueryData(["profileSettings", userId], saved);
    },
  });

  return {
    settings: query.data ?? null,
    isLoading: query.isLoading,
    update,
  };
}
