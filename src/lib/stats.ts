import { apiClient } from "@/lib/api-client";
import type { StatsTeaser, UserStats } from "@/types/stats";

/** Pro-only: the backend answers 403 when the viewer has no active entitlement. */
export function getMyStats(): Promise<UserStats> {
  return apiClient<UserStats>("/api/stats/me");
}

/** Free preview used before the Pro gate. */
export function getMyStatsTeaser(): Promise<StatsTeaser> {
  return apiClient<StatsTeaser>("/api/stats/me/teaser");
}
