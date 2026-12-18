import { apiClient } from "@/lib/api-client";
import type {
  AddFavoriteRequest,
  FavoriteTitle,
  ProfileSettings,
  ProfileTheme,
  ReviewDto,
} from "@/types/profile";

/**
 * Profile media calls. Multipart must go through raw fetch: apiClient forces
 * `Content-Type: application/json`, which breaks the multipart boundary.
 * Cookies are httpOnly and same-origin, so the proxy still authenticates us.
 */

interface ApiError {
  error?: string;
  message?: string;
}

async function errorMessage(res: Response, fallback: string): Promise<string> {
  const body = (await res.json().catch(() => null)) as ApiError | null;
  return body?.message ?? body?.error ?? `${fallback} (${res.status})`;
}

export async function uploadAvatar(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/backend/api/profile/avatar", {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Upload failed"));
  const data = (await res.json()) as { avatarUrl?: string };
  if (!data.avatarUrl) throw new Error("Upload returned no avatar URL");
  return data.avatarUrl;
}

export async function removeAvatar(): Promise<void> {
  const res = await fetch("/api/backend/api/profile/avatar", {
    method: "DELETE",
  });
  if (!res.ok && res.status !== 204) {
    throw new Error(await errorMessage(res, "Could not remove photo"));
  }
}

// --- Profile favorites -------------------------------------------------------

export function getFavorites(userId: number): Promise<FavoriteTitle[]> {
  return apiClient<FavoriteTitle[]>(`/api/profile/${userId}/favorites`);
}

export function addFavorite(input: AddFavoriteRequest): Promise<FavoriteTitle> {
  return apiClient<FavoriteTitle>("/api/profile/favorites", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function removeFavorite(
  tmdbId: number,
  mediaType: string
): Promise<null> {
  return apiClient<null>(
    `/api/profile/favorites/${tmdbId}/${encodeURIComponent(mediaType)}`,
    { method: "DELETE" }
  );
}

// --- Profile appearance ------------------------------------------------------

export function getProfileSettings(userId: number): Promise<ProfileSettings> {
  return apiClient<ProfileSettings>(`/api/profile/${userId}/settings`);
}

export function updateProfileSettings(
  theme: ProfileTheme | null
): Promise<ProfileSettings> {
  return apiClient<ProfileSettings>("/api/profile/settings", {
    method: "PUT",
    body: JSON.stringify({ theme }),
  });
}

// --- Pinned review -----------------------------------------------------------

export function getMyReviews(): Promise<ReviewDto[]> {
  return apiClient<ReviewDto[]>("/api/profile/my-reviews");
}

export function getPinnedReview(userId: number): Promise<ReviewDto | null> {
  return apiClient<ReviewDto | null>(`/api/profile/${userId}/pinned-review`);
}

export function pinReview(commentId: number): Promise<ReviewDto> {
  return apiClient<ReviewDto>("/api/profile/pinned-review", {
    method: "PUT",
    body: JSON.stringify({ commentId }),
  });
}

export function unpinReview(): Promise<null> {
  return apiClient<null>("/api/profile/pinned-review", { method: "DELETE" });
}
