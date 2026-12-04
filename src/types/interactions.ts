export interface UserPostInteractionDto {
  interactionId: number | null;
  userId: number;
  // Null for TMDB/degraded fallback cards; the backend resolves the postId from
  // tmdbId at save time when the title already has a post row.
  postId: number | null;
  tmdbId?: number | null;
  startTimestamp: number;
  endTimestamp: number;
  likeState: boolean;
  saveState: boolean;
  commentButtonPressed: boolean;
}

export interface InteractionStates {
  liked: boolean;
  saved: boolean;
}

export interface TrailerInteractionDto {
  interactionId: number | null;
  userId: number;
  postId: number | null;
  tmdbId?: number | null;
  startTimestamp: number;
  endTimestamp: number;
  replayCount: number;
  isMuted: boolean;
  likeState: boolean;
  saveState: boolean;
  commentButtonPressed: boolean;
}
