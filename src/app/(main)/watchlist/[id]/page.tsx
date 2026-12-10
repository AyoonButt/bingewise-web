import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchWatchlistDetailForRender } from "@/lib/watchlist-server";
import { MIN_INDEXABLE_WATCHLIST_ITEMS } from "@/lib/watchlist-indexing";
import WatchlistDetailPage from "./watchlist-detail";

const BASE_URL = "https://www.bingewise.net";

// Public watchlists are shared, mostly-static pages. One minute keeps edits
// reasonably fresh while letting the backend read be shared across visitors
// and crawlers instead of hitting the API on every view.
export const revalidate = 60;

// NOTE: deliberately no generateStaticParams. The client detail component
// reads share/invite tokens via useSearchParams, which bails out to the
// Suspense fallback during static prerendering — prerendered pages would ship
// a shell with no list content in the HTML. Rendering per request (ƒ) with
// the 60s shared data cache below keeps real content in the initial HTML.
function parseWatchlistId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const watchlistId = parseWatchlistId(params.id);
  if (watchlistId === null) {
    return { title: "Watchlist not found", robots: { index: false, follow: false } };
  }

  const result = await fetchWatchlistDetailForRender(watchlistId);

  // A timeout/5xx is not proof that the page is gone. Keep it indexable and
  // canonical so a transient backend failure cannot trigger deindexing.
  if (result.status === "error") {
    return {
      title: "Watchlist",
      alternates: { canonical: `${BASE_URL}/watchlist/${watchlistId}` },
    };
  }

  // 403/404: private, deleted, or token-gated. The client retries with the
  // visitor's own auth/share token, so serve the page but keep it out of the
  // index. We deliberately do not 404 here: an unauthenticated server fetch
  // cannot tell a private list from a deleted one.
  if (result.status === "unavailable") {
    return {
      title: "Watchlist",
      robots: { index: false, follow: true },
    };
  }

  const { watchlist } = result.data;
  const description =
    watchlist.description ||
    `A public watchlist of ${watchlist.itemCount} ${
      watchlist.itemCount === 1 ? "title" : "titles"
    } curated on BingeWise.`;
  const canonical = `${BASE_URL}/watchlist/${watchlistId}`;
  const indexable =
    watchlist.isPublic &&
    watchlist.itemCount >= MIN_INDEXABLE_WATCHLIST_ITEMS;

  return {
    title: watchlist.name,
    description,
    alternates: { canonical },
    robots: { index: indexable, follow: true },
    openGraph: {
      title: `${watchlist.name} | Watchlist`,
      description,
      url: canonical,
      siteName: "BingeWise",
      type: "website",
      images: [
        {
          url: `${BASE_URL}/api/og/${watchlistId}`,
          width: 1200,
          height: 630,
          alt: `${watchlist.name} – BingeWise watchlist`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${watchlist.name} | Watchlist`,
      description,
      images: [`${BASE_URL}/api/og/${watchlistId}`],
    },
  };
}

export default async function WatchlistPage({
  params,
}: {
  params: { id: string };
}) {
  const watchlistId = parseWatchlistId(params.id);
  if (watchlistId === null) notFound();

  // Server-render the public view so public watchlists ship real content in
  // the HTML. Private/share-token lists resolve client-side with the visitor's
  // own credentials — the client component falls back automatically when
  // initialData is null.
  const result = await fetchWatchlistDetailForRender(watchlistId);
  const initialData = result.status === "ok" ? result.data : null;

  return <WatchlistDetailPage initialData={initialData} />;
}
