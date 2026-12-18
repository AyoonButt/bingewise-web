"use client";

import { useQuery } from "@tanstack/react-query";
import { getMyStats } from "@/lib/stats";
import { useEntitlement } from "@/hooks/use-entitlement";

export function useStats() {
  const { isPro, isLoading: entitlementLoading } = useEntitlement();
  const query = useQuery({
    queryKey: ["stats", "me"],
    queryFn: getMyStats,
    enabled: isPro,
    staleTime: 5 * 60_000,
    retry: false,
  });
  return { ...query, isPro, entitlementLoading };
}
