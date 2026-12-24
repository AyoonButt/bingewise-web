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

export interface CalendarPreviewEvent {
  title: string;
  date: string;
  type: string;
  tmdbId: number;
  mediaType: string;
}

/** Free preview of the next upcoming releases. */
export async function getCalendarPreview(): Promise<CalendarPreviewEvent[]> {
  const res = await apiClient<{ events: CalendarPreviewEvent[] }>(
    "/api/alerts/calendar/preview"
  );
  return res?.events ?? [];
}
