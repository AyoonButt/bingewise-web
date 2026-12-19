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
  /** Translucent Tailwind gradient fill, written out so Tailwind can see it. */
  gradient: string;
}

export const MOODS: MoodDefinition[] = [
  {
    id: "laugh",
    label: "Make me laugh",
    genreIds: [35],
    gradient: "from-amber-400/30 via-orange-400/15 to-rose-400/10",
  },
  {
    id: "thrill",
    label: "Edge of my seat",
    genreIds: [53, 9648],
    gradient: "from-slate-500/30 via-indigo-500/15 to-violet-500/10",
  },
  {
    id: "cozy",
    label: "Something cozy",
    genreIds: [10749, 18],
    gradient: "from-rose-400/25 via-amber-300/15 to-orange-300/10",
  },
  {
    id: "mind",
    label: "Mind-bending",
    genreIds: [878, 9648],
    gradient: "from-cyan-400/25 via-sky-500/15 to-indigo-500/10",
  },
  {
    id: "family",
    label: "Family night",
    genreIds: [10751, 16],
    gradient: "from-lime-400/25 via-emerald-400/15 to-teal-400/10",
  },
  {
    id: "asia",
    label: "Anime & Asian drama",
    genreIds: [9001, 9002, 9003, 9004],
    gradient: "from-pink-400/25 via-fuchsia-400/15 to-purple-400/10",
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
