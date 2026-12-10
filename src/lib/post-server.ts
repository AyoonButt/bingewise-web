import { cache } from "react";
import { decodeHtmlEntities } from "./utils";
import type { MediaDetail } from "@/components/post/PosterDetailContent";

const TMDB_API_BASE =
  process.env.TMDB_API_BASE_URL || "https://api.themoviedb.org/3";
const TMDB_LANGUAGE_REGION = "en-US";

/**
 * Outcome of a server-side poster-detail read. Mirrors the watchlist-server
 * contract: only a confirmed 404 (neither movie nor TV exists for the id) is
 * "unavailable"; network/5xx/missing-key failures are "error" so metadata
 * never deindexes a real page over a transient TMDB outage.
 */
export type PostRenderResult =
  | { status: "ok"; detail: MediaDetail; isMovie: boolean }
  | { status: "unavailable" }
  | { status: "error" };

type MediaKind = "movie" | "tv";

async function fetchTmdbDetail(
  kind: MediaKind,
  id: number
): Promise<MediaDetail | null> {
  const params = new URLSearchParams({
    api_key: process.env.TMDB_API_KEY || "",
    append_to_response: "videos,credits,recommendations",
    language: TMDB_LANGUAGE_REGION,
  });
  const res = await fetch(`${TMDB_API_BASE}/${kind}/${id}?${params}`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) return null;
  const detail = (await res.json()) as MediaDetail;

  const providerParams = new URLSearchParams({
    api_key: process.env.TMDB_API_KEY || "",
    language: TMDB_LANGUAGE_REGION,
  });
  const watchProviders = await fetch(
    `${TMDB_API_BASE}/${kind}/${id}/watch/providers?${providerParams}`,
    { next: { revalidate: 3600 } }
  )
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);

  return { ...detail, "watch/providers": watchProviders } as MediaDetail;
}

/**
 * Server-side TMDB detail fetch for /post/[id] SSR + generateMetadata.
 * Same requests the client makes through the /api/tmdb proxy
 * (lib/tmdb.ts), but direct and shared-cached for an hour — TMDB details are
 * effectively static. Preferred media type first (from ?type=), falling back
 * to the other kind exactly like PosterDetailContent's loader.
 *
 * The /api/tmdb proxy decodes HTML entities in text fields; apply the same
 * decoding to the fields this UI renders as text.
 */
export const fetchPostDetailForRender = cache(
  async (
    id: number,
    preferredType?: MediaKind | null
  ): Promise<PostRenderResult> => {
    if (!Number.isInteger(id) || id <= 0) return { status: "unavailable" };

    const first: MediaKind = preferredType ?? "movie";
    const second: MediaKind = first === "movie" ? "tv" : "movie";

    let sawNotFound = false;
    for (const kind of [first, second] as const) {
      try {
        const detail = await fetchTmdbDetail(kind, id);
        if (!detail) {
          sawNotFound = true;
          continue;
        }
        const decoded = {
          ...detail,
          title: decodeHtmlEntities(detail.title),
          name: decodeHtmlEntities(detail.name),
          overview: decodeHtmlEntities(detail.overview),
        } as MediaDetail;
        return { status: "ok", detail: decoded, isMovie: kind === "movie" };
      } catch {
        // Try the other media kind before declaring an error.
      }
    }

    return sawNotFound ? { status: "unavailable" } : { status: "error" };
  }
);

export { TMDB_LANGUAGE_REGION };
