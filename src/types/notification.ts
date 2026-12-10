export type NotificationType =
  | "REPLY"
  | "FOLLOW"
  | "FOLLOW_REQUEST"
  | "FOLLOW_REQUEST_ACCEPTED"
  | "NEW_FOLLOWER"
  | "SHARE"
  | "UPCOMING_RELEASE"
  | "SEQUEL_RELEASE"
  | "NEW_COLLECTION_MOVIE"
  | "NEW_SEASON"
  | "NEW_SEASON_SOON"
  | "SHOW_STATUS_CHANGE"
  | "NEW_FRANCHISE_SHOW"
  | "STREAMING_AVAILABLE"
  | "WATCHLIST_SHARE"
  | "MESSAGE"
  | "comment"
  | "follow"
  | "share"
  | "new_release";

export interface NotificationEntity {
  id: number;
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  referenceId: number;
  contentId: number;
  senderName: string;
  senderUserId: number | null;
  posterUrl: string | null;
  mediaType?: string | null;
  read: boolean;
  createdAt: number;
}

export interface NotificationHistoryResponse {
  notifications: NotificationEntity[];
  totalCount: number;
  unreadCount: number;
  page: number;
  pageSize: number;
}

export interface UnreadCountResponse {
  count: number;
  timestamp: number;
}

export const POST_NOTIFICATION_TYPES = [
  "REPLY",
  "SHARE",
  "UPCOMING_RELEASE",
  "SEQUEL_RELEASE",
  "NEW_COLLECTION_MOVIE",
  "NEW_SEASON",
  "NEW_SEASON_SOON",
  "SHOW_STATUS_CHANGE",
  "NEW_FRANCHISE_SHOW",
  "STREAMING_AVAILABLE",
  "MOVIE_RELEASING_SOON",
  "MOVIE_RELEASING",
  "UPCOMING_SEASON",
  "comment",
  "share",
  "new_release",
] as const;

/**
 * Backend jobs whose payload carries the TMDB id in `referenceId`
 * (contentId = 0) instead of a post id. Verified against production
 * payloads: UPCOMING_RELEASE referenceId=1170608 (TMDB) 404s on
 * /api/posts/{id}, while other post types send referenceId=postId with
 * contentId=tmdbId. Treating these referenceIds as post ids lands on
 * /activity/item/{tmdbId} → "post not found".
 */
export const TMDB_REFERENCE_NOTIFICATION_TYPES = [
  "UPCOMING_RELEASE",
  "UPCOMING_SEASON",
] as const;

export function isTmdbReferenceNotification(type: string): boolean {
  return (TMDB_REFERENCE_NOTIFICATION_TYPES as readonly string[]).includes(type);
}

export function isPostNotification(type: string): boolean {
  return (POST_NOTIFICATION_TYPES as readonly string[]).includes(type);
}