import type { PostDto } from "@/types/post";

/**
 * TypeScript port of the mobile VibeDeckEngine
 * (AdvancedRecommedationApp shared/.../domain/vibe/VibeDeckEngine.kt).
 * Keep selection constants and scoring in sync with the Kotlin original —
 * both platforms should deal the same deck for the same slate + signals.
 *
 * One slate is fetched up front; every subsequent card is chosen locally,
 * so a burst of decisions never triggers network calls.
 */

export type VibeSignal = "LIKE" | "NOT_INTERESTED" | "SKIP";

export interface VibeDeckRestore {
  cards: PostDto[];
  signalsById: Map<number, VibeSignal>;
}

const VibeCluster = {
  ACTION: "action",
  COMEDY: "comedy",
  HORROR: "horror",
  SCI_FI: "sci_fi",
  DRAMA: "drama",
  FAMILY: "family",
  ANIMATION: "animation",
  DOCUMENTARY: "documentary",
  ROMANCE: "romance",
  CRIME: "crime",
  // Virtual genres computed by the backend from structured metadata only.
  ANIME: "anime",
  K_DRAMA: "k_drama",
  C_DRAMA: "c_drama",
  J_DRAMA: "j_drama",
  BOLLYWOOD: "bollywood",
  TOLLYWOOD: "tollywood",
  KOLLYWOOD: "kollywood",
  TELENOVELA: "telenovela",
  LIMITED_SERIES: "limited_series",
  SHORT_FILMS: "short_films",
  CLASSICS: "classics",
  CRIME_DOCUMENTARIES: "crime_documentaries",
  OTHER: "other",
} as const;

type VibeCluster = (typeof VibeCluster)[keyof typeof VibeCluster];

// Virtual genres are explicit taste selections, so they are probed before the
// coarse TMDB clusters. With no virtual cards the original order is unchanged.
const PROBE_ORDER: VibeCluster[] = [
  VibeCluster.ANIME,
  VibeCluster.K_DRAMA,
  VibeCluster.C_DRAMA,
  VibeCluster.J_DRAMA,
  VibeCluster.BOLLYWOOD,
  VibeCluster.TOLLYWOOD,
  VibeCluster.KOLLYWOOD,
  VibeCluster.TELENOVELA,
  VibeCluster.LIMITED_SERIES,
  VibeCluster.SHORT_FILMS,
  VibeCluster.CLASSICS,
  VibeCluster.CRIME_DOCUMENTARIES,
  VibeCluster.ACTION,
  VibeCluster.COMEDY,
  VibeCluster.HORROR,
  VibeCluster.SCI_FI,
  VibeCluster.DRAMA,
  VibeCluster.FAMILY,
  VibeCluster.ANIMATION,
  VibeCluster.DOCUMENTARY,
  VibeCluster.ROMANCE,
  VibeCluster.CRIME,
  VibeCluster.OTHER,
];

const GENRE_TO_CLUSTER = new Map<number, VibeCluster>([
  // Movies
  [28, VibeCluster.ACTION], [12, VibeCluster.ACTION], [10752, VibeCluster.ACTION], [37, VibeCluster.ACTION],
  [35, VibeCluster.COMEDY],
  [27, VibeCluster.HORROR], [53, VibeCluster.HORROR], [9648, VibeCluster.HORROR],
  [878, VibeCluster.SCI_FI], [14, VibeCluster.SCI_FI],
  [18, VibeCluster.DRAMA],
  [10751, VibeCluster.FAMILY],
  [16, VibeCluster.ANIMATION],
  [99, VibeCluster.DOCUMENTARY],
  [10749, VibeCluster.ROMANCE],
  [82, VibeCluster.CRIME],
  [10402, VibeCluster.OTHER],
  // TV
  [10759, VibeCluster.ACTION], [10768, VibeCluster.ACTION],
  [10762, VibeCluster.FAMILY],
  [11165, VibeCluster.SCI_FI], [10765, VibeCluster.SCI_FI],
  [10766, VibeCluster.DRAMA],
  [10763, VibeCluster.DOCUMENTARY],
  [80, VibeCluster.CRIME],
  [10764, VibeCluster.OTHER], [10767, VibeCluster.OTHER], [10770, VibeCluster.OTHER],
]);

function clusterFromGenreIds(genreIds: string): VibeCluster {
  const ids = new Set(
    genreIds.split(",").map((s) => parseInt(s.trim(), 10)).filter((n) => Number.isFinite(n))
  );
  return (
    PROBE_ORDER.find((cluster) =>
      [...GENRE_TO_CLUSTER.entries()].some(([id, c]) => c === cluster && ids.has(id))
    ) ?? VibeCluster.OTHER
  );
}

// Backend virtual ids (9001+) map to dedicated clusters. 9012 (Superhero) and
// 9014 (Holiday Movies) are deliberately absent — scrapped, never learned.
const VIRTUAL_TO_CLUSTER = new Map<number, VibeCluster>([
  [9001, VibeCluster.ANIME],
  [9002, VibeCluster.K_DRAMA],
  [9003, VibeCluster.C_DRAMA],
  [9004, VibeCluster.J_DRAMA],
  [9005, VibeCluster.BOLLYWOOD],
  [9006, VibeCluster.TOLLYWOOD],
  [9007, VibeCluster.KOLLYWOOD],
  [9008, VibeCluster.TELENOVELA],
  [9009, VibeCluster.LIMITED_SERIES],
  [9010, VibeCluster.SHORT_FILMS],
  [9011, VibeCluster.CLASSICS],
  [9013, VibeCluster.CRIME_DOCUMENTARIES],
]);

function clusterFromPost(post: PostDto): VibeCluster {
  for (const id of post.virtualGenreIds ?? []) {
    const cluster = VIRTUAL_TO_CLUSTER.get(id);
    if (cluster) return cluster;
  }
  return clusterFromGenreIds(post.genreIds);
}

type Familiarity = "WIDELY_LIKED" | "MID" | "DEEP";

const MIN_FAMILIAR_VOTE_COUNT = 500;
const MIN_SUBGENRE_AFFINITY = 0.6;
const MAX_SUBGENRE_SIGNALS = 2;
const JITTER_STEP = 0.01;

function familiarity(post: PostDto): Familiarity {
  if (post.voteAverage >= 7.0 && post.voteCount >= 2000) return "WIDELY_LIKED";
  if (post.voteCount >= MIN_FAMILIAR_VOTE_COUNT) return "MID";
  return "DEEP";
}

function genreIdSet(post: PostDto): Set<number> {
  return new Set(
    post.genreIds.split(",").map((s) => parseInt(s.trim(), 10)).filter((n) => Number.isFinite(n))
  );
}

/** TMDB genres plus backend-computed virtual genres — the full taste signal. */
function tasteGenreIds(post: PostDto): Set<number> {
  const ids = genreIdSet(post);
  for (const id of post.virtualGenreIds ?? []) ids.add(id);
  return ids;
}

function vibeSubGenreSignals(post: PostDto) {
  return (post.subGenres ?? [])
    .filter((s) => s.affinity >= MIN_SUBGENRE_AFFINITY)
    .sort((a, b) => b.affinity - a.affinity)
    .slice(0, MAX_SUBGENRE_SIGNALS);
}

interface SelectionState {
  shown: Set<number>;
  exposedClusters: Set<VibeCluster>;
}

function stableTieBreak(tmdbId: number): number {
  let h = tmdbId | 0;
  h ^= h << 13;
  h ^= h >>> 7;
  h ^= h << 17;
  const u = (h >>> 0) % 65536;
  return (u / 65535 - 0.5) * 2 * JITTER_STEP;
}

const DEFAULT_MIN_CARDS = 6;
const MAX_CARDS = 8;

const LIKE_WEIGHT = 0.25;
const DISLIKE_WEIGHT = 0.15;
const CLUSTER_WEIGHT_FLOOR = -0.45;
const COVERAGE_BONUS = 0.6;
const PRIORITY_STEP = 0.02;
const FAMILIAR_BONUS = 0.3;
const DEEP_PENALTY = 0.15;
const REPEAT_PENALTY = 0.4;
const REINFORCED_REPEAT_PENALTY = 0.1;
const SOFT_AVOID_PENALTY = 0.4;
const LIKED_GENRE_BONUS = 0.2;
const SUBGENRE_LIKE_WEIGHT = 0.06;
const SUBGENRE_DISLIKE_WEIGHT = 0.08;
const SUBGENRE_WEIGHT_FLOOR = -0.2;
const LIKED_SUBGENRE_BONUS = 0.06;
const SOFT_AVOIDED_SUBGENRE_PENALTY = 0.1;
const EXPANSION_NEGATIVES = 2;
const BEAM_WIDTH = 10;
const PLAN_DEPTH = 8;
const PLAN_TOLERANCE = 0.015;
const EXPLOIT_START_SLOT = 4;
const LATE_COVERAGE_MULTIPLIER = 0.35;
const LATE_FAMILIAR_MULTIPLIER = 0;
const EXPLOIT_REVISIT_BONUS = 0.35;

export class VibeDeckEngine {
  private readonly slate: PostDto[];
  private target: number;
  private readonly maxTarget: number;
  private readonly excluded = new Set<number>();
  private readonly shown = new Set<number>();
  private readonly exposedClusters = new Set<VibeCluster>();
  private readonly clusterWeights = new Map<VibeCluster, number>();
  private readonly softAvoidedGenreIds = new Set<number>();
  private readonly likedGenreIds = new Set<number>();
  private readonly subGenreWeights = new Map<number, number>();
  private readonly softAvoidedSubGenreIds = new Set<number>();
  private readonly likedSubGenreIds = new Set<number>();
  private positiveCount = 0;
  private negativeCount = 0;

  constructor(
    slate: PostDto[],
    excludedTmdbIds: Set<number> = new Set(),
    initialTarget: number = DEFAULT_MIN_CARDS,
    maxTarget: number = MAX_CARDS,
    restored?: VibeDeckRestore
  ) {
    const seen = new Set<number>();
    this.slate = slate.filter((post) => {
      if (!post.posterPath || excludedTmdbIds.has(post.tmdbId) || seen.has(post.tmdbId)) {
        return false;
      }
      seen.add(post.tmdbId);
      return true;
    });
    this.maxTarget = Math.max(maxTarget, DEFAULT_MIN_CARDS);
    this.target = Math.min(Math.max(initialTarget, DEFAULT_MIN_CARDS), this.maxTarget);
    for (const id of excludedTmdbIds) this.excluded.add(id);

    restored?.cards.forEach((card) => {
      this.shown.add(card.tmdbId);
      this.exposedClusters.add(clusterFromPost(card));
      const signal = restored.signalsById.get(card.tmdbId);
      if (signal) this.record(card, signal);
    });
  }

  get softAvoidGenreIds(): Set<number> {
    return new Set(this.softAvoidedGenreIds);
  }
  get likedGenreIdsSnapshot(): Set<number> {
    return new Set(this.likedGenreIds);
  }
  get likedSubGenreIdsSnapshot(): Set<number> {
    return new Set(this.likedSubGenreIds);
  }
  get softAvoidedSubGenreIdsSnapshot(): Set<number> {
    return new Set(this.softAvoidedSubGenreIds);
  }
  get subGenreWeightsSnapshot(): Map<number, number> {
    return new Map(this.subGenreWeights);
  }
  get isExpanded(): boolean {
    return this.target > DEFAULT_MIN_CARDS;
  }

  nextCard(): PostDto | null {
    if (this.shown.size >= this.target) return null;
    const candidates = this.slate.filter(
      (p) => !this.shown.has(p.tmdbId) && !this.excluded.has(p.tmdbId)
    );
    if (candidates.length === 0) return null;

    const state = this.selectionState();
    if (candidates.length === 1) {
      const only = candidates[0];
      this.shown.add(only.tmdbId);
      this.exposedClusters.add(clusterFromPost(only));
      return only;
    }

    let best: PostDto | null = null;
    let bestScore = -Infinity;
    for (const post of candidates) {
      const score = this.score(post, state);
      if (score > bestScore) {
        bestScore = score;
        best = post;
      }
    }
    if (!best) return null;

    const planned = this.planRemaining(state, Math.min(this.target - this.shown.size, PLAN_DEPTH))[0];
    let chosen = best;
    if (planned && planned.tmdbId !== best.tmdbId) {
      const plannedScore = this.score(planned, state);
      if (plannedScore >= bestScore - PLAN_TOLERANCE) chosen = planned;
    }

    this.shown.add(chosen.tmdbId);
    this.exposedClusters.add(clusterFromPost(chosen));
    return chosen;
  }

  private selectionState(): SelectionState {
    return { shown: new Set(this.shown), exposedClusters: new Set(this.exposedClusters) };
  }

  private stateAfter(state: SelectionState, post: PostDto): SelectionState {
    const shown = new Set(state.shown);
    shown.add(post.tmdbId);
    const exposedClusters = new Set(state.exposedClusters);
    exposedClusters.add(clusterFromPost(post));
    return { shown, exposedClusters };
  }

  private planRemaining(state: SelectionState, depth: number): PostDto[] {
    if (depth <= 0) return [];
    let beams: Array<{ cards: PostDto[]; state: SelectionState; total: number }> = [
      { cards: [], state, total: 0 },
    ];
    for (let d = 0; d < depth; d++) {
      const expanded: typeof beams = [];
      for (const beam of beams) {
        for (const post of this.slate) {
          if (beam.state.shown.has(post.tmdbId) || this.excluded.has(post.tmdbId)) continue;
          expanded.push({
            cards: [...beam.cards, post],
            state: this.stateAfter(beam.state, post),
            total: beam.total + this.score(post, beam.state),
          });
        }
      }
      if (expanded.length === 0) return [];
      beams = expanded.sort((a, b) => b.total - a.total).slice(0, BEAM_WIDTH);
    }
    return beams[0]?.cards ?? [];
  }

  private currentExploitCluster(): VibeCluster | null {
    let bestCluster: VibeCluster | null = null;
    let bestWeight = -Infinity;
    for (const [cluster, weight] of this.clusterWeights) {
      if (weight >= LIKE_WEIGHT && weight > bestWeight) {
        bestWeight = weight;
        bestCluster = cluster;
      }
    }
    return bestCluster;
  }

  record(post: PostDto, signal: VibeSignal): void {
    const cluster = clusterFromPost(post);
    if (signal === "LIKE") {
      this.positiveCount += 1;
      this.clusterWeights.set(cluster, (this.clusterWeights.get(cluster) ?? 0) + LIKE_WEIGHT);
      for (const id of tasteGenreIds(post)) {
        this.likedGenreIds.add(id);
        this.softAvoidedGenreIds.delete(id);
      }
      for (const s of vibeSubGenreSignals(post)) {
        this.subGenreWeights.set(s.subGenreId, (this.subGenreWeights.get(s.subGenreId) ?? 0) + SUBGENRE_LIKE_WEIGHT);
        this.likedSubGenreIds.add(s.subGenreId);
        this.softAvoidedSubGenreIds.delete(s.subGenreId);
      }
    } else if (signal === "NOT_INTERESTED") {
      this.negativeCount += 1;
      this.excluded.add(post.tmdbId);
      this.clusterWeights.set(
        cluster,
        Math.max((this.clusterWeights.get(cluster) ?? 0) - DISLIKE_WEIGHT, CLUSTER_WEIGHT_FLOOR)
      );
      for (const id of tasteGenreIds(post)) {
        this.softAvoidedGenreIds.add(id);
        this.likedGenreIds.delete(id);
      }
      for (const s of vibeSubGenreSignals(post)) {
        this.subGenreWeights.set(
          s.subGenreId,
          Math.max((this.subGenreWeights.get(s.subGenreId) ?? 0) - SUBGENRE_DISLIKE_WEIGHT, SUBGENRE_WEIGHT_FLOOR)
        );
        this.softAvoidedSubGenreIds.add(s.subGenreId);
        this.likedSubGenreIds.delete(s.subGenreId);
      }
    }
    this.maybeExpand();
  }

  isComplete(): boolean {
    return !this.nextCardAvailable();
  }

  private nextCardAvailable(): boolean {
    const hasRemaining = this.slate.some(
      (p) => !this.shown.has(p.tmdbId) && !this.excluded.has(p.tmdbId)
    );
    if (!hasRemaining) return false;
    if (this.shown.size < this.target) return true;
    return this.canExpand();
  }

  private canExpand(): boolean {
    return (
      this.target < this.maxTarget &&
      this.shown.size >= DEFAULT_MIN_CARDS &&
      this.negativeCount >= EXPANSION_NEGATIVES &&
      this.positiveCount === 0
    );
  }

  private maybeExpand(): void {
    if (this.canExpand()) this.target = this.maxTarget;
  }

  private score(post: PostDto, state: SelectionState): number {
    const cluster = clusterFromPost(post);
    let result = this.clusterWeights.get(cluster) ?? 0;

    const exploitCluster = state.shown.size >= EXPLOIT_START_SLOT ? this.currentExploitCluster() : null;
    const explorationScale = exploitCluster ? LATE_COVERAGE_MULTIPLIER : 1;
    const familiarityScale = exploitCluster ? LATE_FAMILIAR_MULTIPLIER : 1;

    if (!state.exposedClusters.has(cluster)) {
      result += COVERAGE_BONUS * explorationScale;
      const priorityIndexRaw = PROBE_ORDER.indexOf(cluster);
      const priorityIndex = priorityIndexRaw >= 0 ? priorityIndexRaw : PROBE_ORDER.length - 1;
      result += (PROBE_ORDER.length - priorityIndex) * PRIORITY_STEP * explorationScale;
      const fam = familiarity(post);
      if (fam === "WIDELY_LIKED") result += FAMILIAR_BONUS * familiarityScale;
      else if (fam === "DEEP") result -= DEEP_PENALTY * familiarityScale;
    } else {
      const reinforced = (this.clusterWeights.get(cluster) ?? 0) >= LIKE_WEIGHT;
      result -= reinforced ? REINFORCED_REPEAT_PENALTY : REPEAT_PENALTY;
      if (cluster === exploitCluster) result += EXPLOIT_REVISIT_BONUS;
    }

    const genres = tasteGenreIds(post);
    if (genres.size > 0) {
      let avoided = 0;
      let liked = 0;
      for (const id of genres) {
        if (this.softAvoidedGenreIds.has(id)) avoided += 1;
        if (this.likedGenreIds.has(id)) liked += 1;
      }
      result -= (avoided / genres.size) * SOFT_AVOID_PENALTY;
      result += (liked / genres.size) * LIKED_GENRE_BONUS;
    }

    for (const s of vibeSubGenreSignals(post)) {
      const weight = this.subGenreWeights.get(s.subGenreId) ?? 0;
      let adjustment = 0;
      if (this.softAvoidedSubGenreIds.has(s.subGenreId)) adjustment = -SOFT_AVOIDED_SUBGENRE_PENALTY;
      else if (this.likedSubGenreIds.has(s.subGenreId)) adjustment = LIKED_SUBGENRE_BONUS;
      result += (weight + adjustment) * s.affinity;
    }

    result += (post.voteAverage - 6.0) / 20.0;
    result += stableTieBreak(post.tmdbId);
    return result;
  }
}
