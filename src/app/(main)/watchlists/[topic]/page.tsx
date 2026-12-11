import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { WatchlistCard } from "@/components/watchlist/WatchlistCard";
import { fetchTopicHub, type TopicHubData } from "@/lib/watchlist-topics-server";
import { watchlistPath } from "@/lib/watchlist-slug";
import { tmdbImage } from "@/lib/tmdb";

const BASE_URL = "https://www.bingewise.net";

// Topic hubs aggregate public watchlists; the underlying reads are
// shared-cached for 60s (see lib/watchlist-server), so a short page
// revalidate keeps aggregations fresh without per-request backend load.
export const revalidate = 60;

function topicDescription(data: TopicHubData): string {
  const topTitles = data.topTitles.slice(0, 3).map((t) => t.title);
  const text = `${data.topic.label} watchlists on BingeWise: ${data.lists.length} curated public lists and ${data.totalItems} titles${
    topTitles.length > 0 ? `, including ${topTitles.join(", ")}` : ""
  }.`;
  return text.length > 160 ? `${text.slice(0, 157)}…` : text;
}

function formatUpdatedDate(epochMs: number): string | null {
  if (!epochMs) return null;
  return new Date(epochMs).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export async function generateMetadata({
  params,
}: {
  params: { topic: string };
}): Promise<Metadata> {
  const data = await fetchTopicHub(params.topic);
  if (!data) {
    return { title: "Topic not found", robots: { index: false, follow: false } };
  }

  const { topic } = data;
  const canonical = `${BASE_URL}/watchlists/${topic.slug}`;
  const description = topicDescription(data);
  const firstList = data.lists[0];
  const ogImage = firstList ? `${BASE_URL}/api/og/${firstList.id}` : undefined;

  return {
    title: `${topic.label} Watchlists | BingeWise`,
    description,
    alternates: { canonical },
    robots: { index: data.indexable, follow: true },
    openGraph: {
      title: `${topic.label} Watchlists | BingeWise`,
      description,
      url: canonical,
      siteName: "BingeWise",
      type: "website",
      ...(ogImage
        ? {
            images: [
              {
                url: ogImage,
                width: 1200,
                height: 630,
                alt: `${topic.label} watchlists on BingeWise`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${topic.label} Watchlists | BingeWise`,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function WatchlistTopicPage({
  params,
}: {
  params: { topic: string };
}) {
  const data = await fetchTopicHub(params.topic);
  if (!data) notFound();

  const { topic, lists, totalItems, topTitles, movieCount, tvCount, updatedAtMax, previewPosters, relatedTopics } = data;
  const labelLower = topic.label.toLowerCase();
  const updatedDate = formatUpdatedDate(updatedAtMax);
  const description = topicDescription(data);
  const canonical = `${BASE_URL}/watchlists/${topic.slug}`;

  const mix =
    movieCount > 0 && tvCount > 0
      ? ` (${movieCount} movies, ${tvCount} shows)`
      : movieCount > 0
        ? ` (${movieCount} movies)`
        : tvCount > 0
          ? ` (${tvCount} shows)`
          : "";

  const jsonLd = [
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
          name: `${topic.label} Watchlists`,
          item: canonical,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `${topic.label} Watchlists`,
      description,
      url: canonical,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: lists.length,
        itemListElement: lists.map((list, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: list.name,
          url: `${BASE_URL}${watchlistPath(list.id, list.name)}`,
        })),
      },
    },
  ];

  return (
    <section aria-label={`${topic.label} watchlists`} className="space-y-8">
      {jsonLd.map((entry, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(entry) }}
        />
      ))}

      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
          <li>
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li>
            <Link href="/watchlists" className="hover:text-foreground">
              Watchlists
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li aria-current="page" className="text-foreground font-medium">
            {topic.label}
          </li>
        </ol>
      </nav>

      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          {topic.label} watchlists
        </h1>
        <p className="text-muted-foreground leading-relaxed max-w-3xl">
          {topic.blurb}
        </p>
        <p className="text-sm text-muted-foreground">
          {lists.length} public {labelLower} {lists.length === 1 ? "watchlist" : "watchlists"} ·{" "}
          {totalItems} titles{mix}
          {updatedDate ? ` · Updated ${updatedDate}` : ""}
        </p>
      </header>

      {topTitles.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Most-listed {labelLower} titles</h2>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
            {topTitles.map((title) => (
              <Link
                key={`${title.tmdbId}:${title.mediaType}`}
                href={`/post/${title.tmdbId}?type=${title.mediaType === "movie" ? "movie" : "tv"}`}
                className="group space-y-1.5"
              >
                {title.posterPath ? (
                  <Image
                    src={tmdbImage(title.posterPath, "w342")}
                    alt={title.title}
                    width={342}
                    height={513}
                    className="aspect-[2/3] w-full rounded-lg object-cover transition-transform group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex aspect-[2/3] w-full items-center justify-center rounded-lg bg-muted p-3 text-center text-xs text-muted-foreground">
                    {title.title}
                  </div>
                )}
                <p className="line-clamp-2 text-sm font-medium leading-snug group-hover:text-primary">
                  {title.title}
                </p>
                <p className="text-xs text-muted-foreground">
                  {title.releaseYear ?? ""} · in {title.count}{" "}
                  {title.count === 1 ? "list" : "lists"}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Public {labelLower} watchlists</h2>
        {lists.length === 0 ? (
          <div className="card p-6 text-center space-y-3">
            <p className="text-muted-foreground text-sm">
              No public {labelLower} watchlists yet. Make one of yours public and
              it will appear here.
            </p>
            <Link href="/watchlists" className="btn-primary inline-flex h-10 items-center px-5 text-sm font-semibold">
              Browse all watchlists
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {lists.map((list) => (
              <WatchlistCard
                key={list.id}
                watchlist={list}
                initialPosters={previewPosters[list.id]}
              />
            ))}
          </div>
        )}
      </div>

      {relatedTopics.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Explore more topics</h2>
          <div className="flex flex-wrap gap-2">
            {relatedTopics.map(({ topic: related, listCount }) => (
              <Link
                key={related.slug}
                href={`/watchlists/${related.slug}`}
                className="btn-outline inline-flex h-9 items-center rounded-full px-4 text-sm"
              >
                {related.label} ({listCount})
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
