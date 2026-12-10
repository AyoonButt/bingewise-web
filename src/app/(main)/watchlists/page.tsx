import { fetchPublicWatchlistsForRender } from "@/lib/watchlist-server";
import WatchlistsClient from "./watchlists-client";

export const revalidate = 60;

export default async function WatchlistsPage() {
  const initialPublicWatchlists = await fetchPublicWatchlistsForRender(50);
  return <WatchlistsClient initialPublicWatchlists={initialPublicWatchlists} />;
}
