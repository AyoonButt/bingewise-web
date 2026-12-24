/** Free preview from GET /api/stats/me/teaser. */
export interface StatsTeaser {
  tracked: number;
  watched: number;
  rated: number;
  averageRating: number | null;
  topGenre: GenreCount | null;
}

/** Mirrors UserStatsDto from REST-API (GET /api/stats/me). */
export interface TrackingStats {
  want: number;
  watching: number;
  watched: number;
  rated: number;
  averageRating: number | null;
}

export interface RatingBucket {
  rating: number;
  count: number;
}

export interface GenreCount {
  genreId: number;
  name: string;
  count: number;
}

export interface MonthActivity {
  month: string;
  events: number;
}

export interface SocialStats {
  likes: number;
  saves: number;
  comments: number;
}

export interface TopTitle {
  tmdbId: number;
  mediaType: string;
  title: string;
  posterPath: string | null;
  rating: number;
}

export interface UserStats {
  tracking: TrackingStats;
  ratings: RatingBucket[];
  genres: GenreCount[];
  activity: MonthActivity[];
  social: SocialStats;
  watchlistItems: number;
  topTitles: TopTitle[];
}
