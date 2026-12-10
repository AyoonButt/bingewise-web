import {
  fetchPublicWatchlistsForRender,
  fetchWatchlistPreviewPosters,
} from "@/lib/watchlist-server";
import WatchlistsClient from "./watchlists-client";

// Render per request rather than at build time: an unreachable backend during
// a deploy must not bake an empty Discover page into the output. The backend
// reads themselves stay shared-cached for 60s via fetch revalidation, so this
// is still cheap.
export const dynamic = "force-dynamic";

export default async function WatchlistsPage() {
  const { watchlists, ok } = await fetchPublicWatchlistsForRender(50);
  const previewPosters = ok
    ? await fetchWatchlistPreviewPosters(watchlists.map((watchlist) => watchlist.id))
    : {};

  return (
    <WatchlistsClient
      initialPublicWatchlists={watchlists}
      initialFetchOk={ok}
      initialPreviewPosters={previewPosters}
    />
  );
}
