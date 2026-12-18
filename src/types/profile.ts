export interface FavoriteTitle {
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  position: number;
}

export interface AddFavoriteRequest {
  tmdbId: number;
  mediaType: string;
  title: string;
  posterPath?: string | null;
}

export type ProfileTheme = "default" | "ocean" | "sunset" | "forest" | "noir";

export interface ProfileSettings {
  theme: ProfileTheme | null;
}

export interface ReviewDto {
  commentId: number;
  content: string;
  tmdbId: number;
  mediaType: string;
  postTitle: string;
  posterPath: string | null;
  timestamp: number | null;
}
