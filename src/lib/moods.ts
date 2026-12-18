import {
  Brain,
  Flame,
  Flower2,
  Laugh,
  Popcorn,
  Zap,
  type LucideIcon,
} from "lucide-react";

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
  icon: LucideIcon;
  genreIds: number[];
  /** Solid Tailwind fill, written out so Tailwind can see it. */
  surface: string;
  /** Subtle backdrop tint applied while the mood is selected. */
  tint: string;
}

export const MOODS: MoodDefinition[] = [
  {
    id: "laugh",
    label: "Make me laugh",
    icon: Laugh,
    genreIds: [35],
    surface: "bg-amber-100 dark:bg-amber-950",
    tint: "rgba(251, 191, 36, 0.16)",
  },
  {
    id: "thrill",
    label: "Edge of my seat",
    icon: Zap,
    genreIds: [53, 9648],
    surface: "bg-indigo-100 dark:bg-indigo-950",
    tint: "rgba(99, 102, 241, 0.16)",
  },
  {
    id: "cozy",
    label: "Something cozy",
    icon: Flame,
    genreIds: [10749, 18],
    surface: "bg-rose-100 dark:bg-rose-950",
    tint: "rgba(251, 113, 133, 0.16)",
  },
  {
    id: "mind",
    label: "Mind-bending",
    icon: Brain,
    genreIds: [878, 9648],
    surface: "bg-cyan-100 dark:bg-cyan-950",
    tint: "rgba(34, 211, 238, 0.16)",
  },
  {
    id: "family",
    label: "Family night",
    icon: Popcorn,
    genreIds: [10751, 16],
    surface: "bg-emerald-100 dark:bg-emerald-950",
    tint: "rgba(52, 211, 153, 0.16)",
  },
  {
    id: "asia",
    label: "Anime & Asian drama",
    icon: Flower2,
    genreIds: [9001, 9002, 9003, 9004],
    surface: "bg-fuchsia-100 dark:bg-fuchsia-950",
    tint: "rgba(244, 114, 182, 0.16)",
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
