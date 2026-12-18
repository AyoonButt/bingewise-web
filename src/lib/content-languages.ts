import { apiClient } from "@/lib/api-client";

export interface ContentLanguages {
  /** Stored set (may be non-empty while Pro is inactive). */
  languages: string[];
  /** What the feed actually uses right now. */
  effective: string[];
  maxLanguages: number;
  pro: boolean;
}

export function getContentLanguages(): Promise<ContentLanguages> {
  return apiClient<ContentLanguages>("/api/content-languages");
}

export function setContentLanguages(
  languages: string[]
): Promise<ContentLanguages> {
  return apiClient<ContentLanguages>("/api/content-languages", {
    method: "PUT",
    body: JSON.stringify({ languages }),
  });
}
