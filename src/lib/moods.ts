/**
 * Mood picker definitions shared by the welcome screen and its backdrop.
 * Keep genre ids in sync with the canonical GENRES list in
 * src/stores/onboarding-store.ts.
 */

export const MAX_MOODS = 3;

export const MOOD_IDS = [
  "laugh",
  "thrill",
  "cozy",
  "mind",
  "family",
  "asia",
] as const;

export type MoodId = (typeof MOOD_IDS)[number];

export interface MoodDefinition {
  id: MoodId;
  label: string;
  genreIds: number[];
  /** Cover accent hex used to tint the tile's edge gradient. */
  accent: string;
}

export const MOODS: MoodDefinition[] = [
  {
    id: "laugh",
    label: "Make me laugh",
    genreIds: [35],
    accent: "#F59E0B",
  },
  {
    id: "thrill",
    label: "Edge of my seat",
    genreIds: [53, 9648],
    accent: "#6366F1",
  },
  {
    id: "cozy",
    label: "Something cozy",
    genreIds: [10749, 18],
    accent: "#F43F5E",
  },
  {
    id: "mind",
    label: "Mind-bending",
    genreIds: [878, 9648],
    accent: "#06B6D4",
  },
  {
    id: "family",
    label: "Family night",
    genreIds: [10751, 16],
    accent: "#10B981",
  },
  {
    id: "asia",
    label: "Anime & Asian drama",
    genreIds: [9001, 9002, 9003, 9004],
    accent: "#D946EF",
  },
];

export const MOOD_BY_ID = Object.fromEntries(
  MOODS.map((mood) => [mood.id, mood])
) as Record<MoodId, MoodDefinition>;

/** Deduplicated genre ids for a set of moods (genres can repeat across moods). */
export function moodGenreIds(moods: MoodId[]): number[] {
  const ids = new Set<number>();
  for (const mood of moods) {
    for (const id of MOOD_BY_ID[mood]?.genreIds ?? []) ids.add(id);
  }
  return Array.from(ids);
}
