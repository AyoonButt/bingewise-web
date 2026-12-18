import { apiClient } from "@/lib/api-client";

/** Pro calendar feed: a revocable token URL consumed by calendar apps. */

export async function getCalendarLink(): Promise<string> {
  const res = await apiClient<{ url: string }>("/api/alerts/calendar");
  if (!res?.url) throw new Error("No calendar URL returned");
  return res.url;
}

export async function rotateCalendarFeed(): Promise<string> {
  const res = await apiClient<{ url: string }>("/api/alerts/calendar/rotate", {
    method: "POST",
  });
  if (!res?.url) throw new Error("No calendar URL returned");
  return res.url;
}

export async function disableCalendarFeed(): Promise<void> {
  await apiClient<null>("/api/alerts/calendar", { method: "DELETE" });
}
