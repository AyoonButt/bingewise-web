import { apiClient } from "@/lib/api-client";
import type { SavedFilter } from "@/types/saved-filter";

/** Pro saved filters (server-side, cross-device). */

export function listSavedFilters(): Promise<SavedFilter[]> {
  return apiClient<SavedFilter[]>("/api/saved-filters");
}

export function createSavedFilter(
  name: string,
  criteria: Record<string, unknown>
): Promise<SavedFilter> {
  return apiClient<SavedFilter>("/api/saved-filters", {
    method: "POST",
    body: JSON.stringify({ name, criteria }),
  });
}

export function deleteSavedFilter(id: number): Promise<null> {
  return apiClient<null>(`/api/saved-filters/${id}`, { method: "DELETE" });
}
