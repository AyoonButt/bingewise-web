import { cookies, headers } from "next/headers";
import { Compass } from "lucide-react";
import { TrailerFeed } from "@/components/explore/TrailerFeed";
import { fetchGuestTrailersForRender } from "@/lib/explore-server";

/**
 * Guest region from edge geo headers (Vercel/Cloudflare), US fallback.
 * Applied to both the SSR seed and the client's later guest fetches
 * (via the guestRegion prop) so the two never diverge.
 */
function guestRegionFromHeaders(): string {
  const raw =
    headers().get("x-vercel-ip-country") ?? headers().get("cf-ipcountry");
  return raw && /^[A-Z]{2}$/.test(raw) ? raw : "US";
}

// Guest-only SSR: with no accessToken cookie we server-fetch the first page
// of guest trailers so the initial HTML contains real titles for crawlers
// and signed-out visitors. Signed-in visitors (any accessToken cookie,
// even expired) skip the fetch and get today's client-personalized path —
// guest data is never seeded into an authenticated feed. Reading cookies
// makes this route dynamic (ƒ); the backend read itself stays shared-cached.
export default async function ExplorePage() {
  const isGuest = !cookies().get("accessToken")?.value;
  const guestRegion = guestRegionFromHeaders();
  const initialPage = isGuest
    ? await fetchGuestTrailersForRender(guestRegion)
    : null;

  return (
    <section
      aria-label="Trending movies and TV shows"
      className="-mt-6 lg:mt-0 lg:space-y-6"
    >
      <header className="hidden md:flex items-center gap-2">
        <Compass className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-bold tracking-tight">Explore</h1>
      </header>

      <div className="hidden md:block space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Browse trending trailers, new TV releases, and fan favorites. Swipe
          the full-screen feed, like titles to train the algorithm, or save
          them straight to your watchlist.
        </p>
        <p className="text-xs text-muted-foreground">
          Picks are ranked by community engagement and sharpen as you interact.
        </p>
      </div>

      <TrailerFeed
        initialPage={initialPage}
        guestRegion={isGuest ? guestRegion : undefined}
      />
    </section>
  );
}
