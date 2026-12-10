import type { ContentResponse, PostDto } from "@/types/post";

const BACKEND_URL = process.env.BACKEND_URL || "https://api-bingewise.com";

async function fetchGuestRegionPage(
  region: string
): Promise<ContentResponse | null> {
  const res = await fetch(
    `${BACKEND_URL}/api/recommendations/guest?language=en&region=${region}&contentType=trailers&limit=15`,
    {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    }
  );
  if (!res.ok) {
    // Surface SSR fetch health in server logs (watch for 429s from the
    // shared server-IP rate-limit bucket).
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
}

/**
 * Server-side first page of the guest trailer feed for /explore SSR.
 *
 * Anonymous on purpose: the request carries no Authorization or
 * X-Forwarded-For header, because Next's fetch cache key includes headers —
 * per-visitor values would make every request a cache miss. Reads are
 * shared-cached for 60s per region URL.
 *
 * Returns null when the fetch fails or the slate contains no playable
 * (videoKey-bearing) post — seeding an unplayable page would render the
 * empty state server-side AND suppress the client's own fetch (fresh seed),
 * stranding guests. With null, the client fetches on mount as it always has.
 * (The backend guest query now pre-filters by quality in SQL, so playable
 * slates are the norm; this guard is cheap insurance for genuinely empty
 * small locales.)
 */
export async function fetchGuestTrailersForRender(
  region = "US"
): Promise<ContentResponse | null> {
  try {
    const page = await fetchGuestRegionPage(region);
    if (page && page.posts.some((post) => Boolean(post.videoKey))) {
      return page;
    }
    return null;
  } catch {
    return null;
  }
}
