"use client";

import { useQuery } from "@tanstack/react-query";
import { getMyStats, getMyStatsTeaser } from "@/lib/stats";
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

/** Real aggregates for the free teaser; never runs for Pro users. */
export function useStatsTeaser() {
  const { isPro, isLoading } = useEntitlement();
  return useQuery({
    queryKey: ["statsTeaser"],
    queryFn: getMyStatsTeaser,
    enabled: !isPro && !isLoading,
    staleTime: 5 * 60_000,
    retry: false,
  });
}
