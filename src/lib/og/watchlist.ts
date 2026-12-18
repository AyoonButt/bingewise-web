/**
 * Shared server-side data layer for watchlist OG/story image routes.
 * Used by the landscape polaroid card (/api/og/[id]) and the portrait
 * story cards (/api/og/watchlist/[id]/story).
 */

export interface OgWatchlistItem {
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
}

export interface OgWatchlistData {
  id: number;
  name: string;
  description?: string | null;
  itemCount: number;
  accentColor: string;
  items: OgWatchlistItem[];
}

export type StoryVariantId =
  | "polaroid"
  | "collage"
  | "fan"
  | "filmstrip"
  | "streaming"
  | "spotlight";

export interface StoryVariantOption {
  value: StoryVariantId;
  label: string;
  /** Pro-only depth. Every free variant stays available. */
  premium?: boolean;
}

export const STORY_VARIANT_OPTIONS: StoryVariantOption[] = [
  { value: "polaroid", label: "Polaroid" },
  { value: "collage", label: "Collage" },
  { value: "fan", label: "Fan" },
  { value: "filmstrip", label: "Film Strip" },
  { value: "streaming", label: "Streaming UI" },
  { value: "spotlight", label: "Spotlight", premium: true },
];

export function parseStoryVariant(value: string | null | undefined): StoryVariantId {
  return STORY_VARIANT_OPTIONS.some((o) => o.value === value)
    ? (value as StoryVariantId)
    : "collage";
}

export function isPremiumStoryVariant(value: StoryVariantId): boolean {
  return STORY_VARIANT_OPTIONS.some((o) => o.value === value && o.premium);
}

/**
 * Server-side entitlement check for the OG route. Social crawlers have no
 * cookie and correctly get the free variant; a signed-in Pro user's browser
 * carries the same httpOnly access token the proxy uses.
 */
export async function fetchIsPro(accessToken: string | undefined): Promise<boolean> {
  if (!accessToken) return false;
  try {
    const res = await fetch(`${BACKEND_URL}/api/entitlements/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { pro?: boolean };
    return data.pro === true;
  } catch {
    return false;
  }
}

const BACKEND_URL = process.env.BACKEND_URL || "https://api-bingewise.com";

const FONT_URLS: Record<number, string> = {
  400: "https://cdn.jsdelivr.net/npm/@fontsource/inter@5.0.18/files/inter-latin-400-normal.woff",
  500: "https://cdn.jsdelivr.net/npm/@fontsource/inter@5.0.18/files/inter-latin-500-normal.woff",
  700: "https://cdn.jsdelivr.net/npm/@fontsource/inter@5.0.18/files/inter-latin-700-normal.woff",
  900: "https://cdn.jsdelivr.net/npm/@fontsource/inter@5.0.18/files/inter-latin-900-normal.woff",
};

const FONT_WEIGHTS = [400, 500, 700, 900] as const;

export async function loadOgFonts() {
  const results = await Promise.all(
    FONT_WEIGHTS.map(async (weight) => {
      const res = await fetch(FONT_URLS[weight]);
      const data = await res.arrayBuffer();
      return { name: "Inter", weight, data };
    })
  );
  return results;
}

const FALLBACK_ACCENT = "#1565C0";

export function normalizeAccent(color: string): string {
  const c = color.trim().toLowerCase();
  const eight = c.match(/^#([0-9a-f]{8})$/);
  if (eight) return `#${eight[1].slice(2)}`;
  return /^#[0-9a-f]{6}$/.test(c) ? c : FALLBACK_ACCENT;
}

/**
 * Darken a #RRGGBB color toward black by [factor] (1 = unchanged, 0 = black).
 * Non-6-digit input falls back to the default accent first.
 */
export function darkenHex(color: string, factor: number): string {
  const hex = normalizeAccent(color).slice(1);
  const channel = (i: number) =>
    Math.round(parseInt(hex.slice(i, i + 2), 16) * Math.min(1, Math.max(0, factor)))
      .toString(16)
      .padStart(2, "0");
  return `#${channel(0)}${channel(2)}${channel(4)}`;
}

/**
 * Story-card background in the *list's own color*: a vertical gradient from
 * the watchlist accent darkened toward black, so the card reads as that
 * list's color (not generic near-black with a faint edge tint) while white
 * title/footer text keeps full contrast at every stop.
 */
export function accentStoryGradient(accent: string): string {
  return `linear-gradient(to bottom, ${darkenHex(accent, 0.72)}, ${darkenHex(accent, 0.45)})`;
}

/**
 * Fetches a watchlist for image rendering. Unauthenticated by design (same
 * as the pre-existing OG polaroid route). The backend currently returns
 * private watchlists to unauthenticated callers too, so privacy is enforced
 * here: non-public lists resolve to null and the caller renders the
 * fallback card. (Backend should fix this server-side separately.)
 */
export async function fetchOgWatchlist(id: string): Promise<OgWatchlistData | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/watchlists/${id}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const detail = (await res.json()) as {
      watchlist: {
        id: number;
        name: string;
        description?: string | null;
        coverColor?: string | null;
        itemCount: number;
        isPublic?: boolean;
      };
      items: Array<{
        title: string;
        posterPath: string | null;
        backdropPath?: string | null;
      }>;
    };
    // Privacy guard: the backend currently returns private watchlists to
    // unauthenticated callers (verified Dec 2026). Image routes must never
    // render private lists — fall back to the generic card instead.
    if (detail.watchlist.isPublic === false) return null;
    return {
      id: detail.watchlist.id,
      name: detail.watchlist.name,
      description: detail.watchlist.description ?? null,
      itemCount: detail.watchlist.itemCount,
      accentColor: detail.watchlist.coverColor ?? "#1565C0",
      items: detail.items.map((x) => ({
        title: x.title,
        posterPath: x.posterPath,
        backdropPath: x.backdropPath ?? null,
      })),
    };
  } catch {
    return null;
  }
}

export function fallbackOgWatchlist(id: string): OgWatchlistData {
  return {
    id: Number(id),
    name: "BingeWise",
    description: "Curated watchlists worth sharing.",
    itemCount: 0,
    accentColor: "#1565C0",
    items: [],
  };
}
