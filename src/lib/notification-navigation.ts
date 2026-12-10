import { apiClient } from "@/lib/api-client";
import { getLanguageRegion } from "@/lib/locale";
import { isTmdbReferenceNotification } from "@/types/notification";
import { useAuthStore } from "@/stores/auth-store";
import type { PostDto } from "@/types/post";

export interface PostNotificationTarget {
  /** Post id carried by content notifications (TMDB id for TMDB-reference types). */
  referenceId: number;
  /** TMDB id, when the backend attached one to the notification. */
  contentId?: number | null;
  mediaType?: string | null;
  /** Notification type — selects the referenceId semantics (see types/notification). */
  type?: string | null;
}

/** Backend mediaType is lowercase 'movie'/'tv' but has shipped typos ('mobie'). */
function typeParamFor(mediaType?: string | null): "movie" | "tv" {
  const m = (mediaType ?? "").toLowerCase();
  return m.startsWith("m") ? "movie" : "tv";
}

/**
 * Resolves the URL a content (post) notification should open.
 *
 * Notification taps must land on poster detail, never the post card. Payload
 * shapes differ by sending job (verified against production notifications):
 *  - most types: referenceId = postId, contentId = tmdbId → /post/{contentId}
 *  - UPCOMING_RELEASE / UPCOMING_SEASON: referenceId = tmdbId, contentId = 0
 *    → /post/{referenceId} (treating it as a post id 404s to "post not found")
 *  - contentId absent (e.g. web SHARE): fetch the post by referenceId and use
 *    its tmdbId/type — the same resolution the post card performs.
 * Falls back to the post card (`/activity/item/{referenceId}`) only when the
 * post cannot be resolved.
 */
export async function resolvePostNotificationHref({
  referenceId,
  contentId,
  mediaType,
  type,
}: PostNotificationTarget): Promise<string | null> {
  if (contentId && contentId > 0) {
    return `/post/${contentId}?type=${typeParamFor(mediaType)}`;
  }
  if (referenceId > 0) {
    // TMDB-reference types: referenceId IS the TMDB id — never look it up as a post.
    if (type && isTmdbReferenceNotification(type)) {
      return `/post/${referenceId}?type=${typeParamFor(mediaType)}`;
    }
    try {
      const user = useAuthStore.getState().user;
      const post = await apiClient<PostDto>(
        `/api/posts/${referenceId}/${getLanguageRegion(user)}`
      );
      if (post?.tmdbId && post.tmdbId > 0) {
        const typeParam = typeParamFor(post.type || mediaType);
        return `/post/${post.tmdbId}?type=${typeParam}`;
      }
    } catch {
      // fall through to the post card
    }
    return `/activity/item/${referenceId}`;
  }
  return null;
}
