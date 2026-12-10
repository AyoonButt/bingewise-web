import type { ContentResponse, PostDto } from "@/types/post";

const BACKEND_URL = process.env.BACKEND_URL || "https://api-bingewise.com";

/**
 * Server-side first page of the guest trailer feed for /explore SSR.
 *
 * Anonymous on purpose: the request carries no Authorization or
 * X-Forwarded-For header, because Next's fetch cache key includes headers —
 * per-visitor values would make every request a cache miss. The read is
 * shared-cached for 60s across all guests and crawlers. (Trade-off: the
 * backend rate limiter buckets these reads by server IP; if that ever trips,
 * raise the TTL rather than forwarding per-visitor headers.)
 *
 * Normalization mirrors TrailerFeed's guest branch exactly, so the seeded
 * page and a client fetch produce identical shapes. Returns null on any
 * failure — the page then renders the loading shell and the client fetches
 * as it always has.
 */
export async function fetchGuestTrailersForRender(
  region = "US"
): Promise<ContentResponse | null> {
  try {
    // Limit 100 (not the historical 15): at small limits the US guest slate
    // currently returns 2 fallback cards with no videoKey/postId, which the
    // feed filters out entirely. At 100 it returns playable posts. Keep in
    // sync with the guest branch in TrailerFeed.
    const res = await fetch(
      `${BACKEND_URL}/api/recommendations/guest?language=en&region=${region}&contentType=trailers&limit=100`,
      {
        headers: { Accept: "application/json" },
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) {
      // Surface SSR fetch health in server logs (Phase 5 monitoring: watch
      // for 429s from the shared server-IP rate-limit bucket).
      console.warn(
        `[explore-ssr] guest trailers fetch failed: status=${res.status} region=${region}`
      );
      return null;
    }

    const guestData = await res.json();
    const posts: PostDto[] = Array.isArray(guestData)
      ? guestData
      : ((guestData?.posts as PostDto[] | undefined) ?? []);

    return {
      posts,
      totalCount: posts.length,
      recentCount: posts.length,
      qualityCount: 0,
      hasQualityFallback: false,
      contentType: "recommendations",
      nextCursor: !Array.isArray(guestData) ? (guestData?.nextCursor ?? null) : null,
      hasMore: !Array.isArray(guestData) ? (guestData?.hasMore ?? false) : false,
      success: true,
      message: null,
    };
  } catch {
    return null;
  }
}
