"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";
import type { EntitlementSnapshot } from "@/types/entitlement";

/**
 * Reads the server-side entitlement flag. Guests never hit the endpoint (the
 * proxy rejects them); an unreachable/failed endpoint degrades to "not Pro"
 * rather than blocking the UI.
 */
export function useEntitlement() {
  const userId = useAuthStore((s) => s.user?.userId);
  const authStatus = useAuthStore((s) => s.authStatus);

  const query = useQuery({
    queryKey: ["entitlement", userId],
    queryFn: () => apiClient<EntitlementSnapshot>("/api/entitlements/me"),
    enabled: !!userId && authStatus === "authenticated",
    staleTime: 60_000,
    retry: false,
  });

  return {
    snapshot: query.data ?? null,
    isPro: query.data?.pro === true,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}
