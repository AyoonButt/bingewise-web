import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { fetchWatchlistDetailForRender } from "@/lib/watchlist-server";
import { MIN_INDEXABLE_WATCHLIST_ITEMS } from "@/lib/watchlist-indexing";
import {
  parseWatchlistSegment,
  watchlistPath,
  watchlistSegment,
} from "@/lib/watchlist-slug";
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
  // Segment is "{slug}-{id}" (canonical) or a bare numeric id (legacy).
  return parseWatchlistSegment(raw)?.id ?? null;
}

function serializeSearchParams(
  searchParams: Record<string, string | string[] | undefined>
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (Array.isArray(value)) {
      for (const v of value) params.append(key, v);
    } else if (typeof value === "string") {
      params.set(key, value);
    }
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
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
  // Also treat a 200-but-private result as unavailable: the deployed backend
  // currently returns private lists to anonymous callers (fix pending
  // server-side in REST-API), and the SSR title/OG must not leak them.
  if (result.status === "ok" && !result.data.watchlist.isPublic) {
    return {
      title: "Watchlist",
      robots: { index: false, follow: true },
    };
  }
  if (result.status === "unavailable") {
    return {
      title: "Watchlist",
      robots: { index: false, follow: true },
    };
  }

  const { watchlist, items } = result.data;
  const topTitles = items
    .slice(0, 4)
    .map((item) => item.title)
    .filter(Boolean);
  const description =
    watchlist.description ||
    `A public watchlist of ${watchlist.itemCount} ${
      watchlist.itemCount === 1 ? "title" : "titles"
    } curated on BingeWise${
      topTitles.length > 0 ? `, including ${topTitles.join(", ")}` : ""
    }.`;
  const canonical = `${BASE_URL}${watchlistPath(watchlistId, watchlist.name)}`;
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
  searchParams,
}: {
  params: { id: string };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const watchlistId = parseWatchlistId(params.id);
  if (watchlistId === null) notFound();

  // Server-render the public view so public watchlists ship real content in
  // the HTML. Private/share-token lists resolve client-side with the visitor's
  // own credentials — the client component falls back automatically when
  // initialData is null.
  const result = await fetchWatchlistDetailForRender(watchlistId);
  // Private results (see metadata guard above) must not be seeded into the
  // HTML for anonymous visitors — the client refetches with the visitor's
  // own credentials/share token instead.
  const initialData =
    result.status === "ok" && result.data.watchlist.isPublic
      ? result.data
      : null;

  // Canonical slug URL: any segment that isn't "{slug}-{id}" for the current
  // list name (bare numeric id, stale slug after a rename, typo'd slug)
  // permanent-redirects to canonical, preserving query params (?st=, invite).
  if (initialData) {
    const canonicalSegment = watchlistSegment(
      watchlistId,
      initialData.watchlist.name
    );
    if (params.id !== canonicalSegment) {
      permanentRedirect(
        `/watchlist/${canonicalSegment}${serializeSearchParams(searchParams)}`
      );
    }
  }

  const jsonLd =
    initialData?.watchlist.isPublic
      ? [
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
              {
                "@type": "ListItem",
                position: 2,
                name: "Watchlists",
                item: `${BASE_URL}/watchlists`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: initialData.watchlist.name,
                item: `${BASE_URL}${watchlistPath(watchlistId, initialData.watchlist.name)}`,
              },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: initialData.watchlist.name,
            numberOfItems: initialData.watchlist.itemCount,
            itemListElement: initialData.items
              .filter((item) => item.tmdbId > 0)
              .map((item, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: item.title,
                url: `${BASE_URL}/post/${item.tmdbId}?type=${
                  item.mediaType === "movie" ? "movie" : "tv"
                }`,
              })),
          },
        ]
      : null;

  return (
    <>
      {jsonLd?.map((data, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
      ))}
      <WatchlistDetailPage initialData={initialData} />
    </>
  );
}
