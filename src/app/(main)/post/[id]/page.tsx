import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  fetchPostDetailForRender,
  TMDB_LANGUAGE_REGION,
} from "@/lib/post-server";
import { tmdbImage } from "@/lib/tmdb";
import { PosterDetailContent } from "@/components/post/PosterDetailContent";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { PostDetailChrome } from "@/components/post/PostDetailChrome";
import { fetchWatchlistsContainingTitle } from "@/lib/watchlist-server";
import { watchlistPath } from "@/lib/watchlist-slug";

const BASE_URL = "https://www.bingewise.net";

type SearchParams = { [key: string]: string | string[] | undefined };

function parsePostId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function parseType(value: string | string[] | undefined): "movie" | "tv" | null {
  if (value === "movie" || value === "tv") return value;
  return null;
}

function canonicalFor(id: number, type: "movie" | "tv" | null): string {
  return type ? `${BASE_URL}/post/${id}?type=${type}` : `${BASE_URL}/post/${id}`;
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: SearchParams;
}): Promise<Metadata> {
  const postId = parsePostId(params.id);
  if (postId === null) {
    return {
      title: "Post not found",
      robots: { index: false, follow: false },
    };
  }

  const requestedType = parseType(searchParams.type);
  const result = await fetchPostDetailForRender(postId, requestedType);

  // Transient TMDB failure: keep the page indexable with a canonical so a
  // blip cannot trigger deindexing (same contract as watchlist metadata).
  if (result.status === "error") {
    return {
      title: "Post",
      alternates: { canonical: canonicalFor(postId, requestedType) },
    };
  }

  // Confirmed nonexistent in both catalogs.
  if (result.status === "unavailable") {
    return {
      title: "Post not found",
      robots: { index: false, follow: true },
      alternates: { canonical: canonicalFor(postId, requestedType) },
    };
  }

  const { detail, isMovie } = result;
  const title =
    detail.title || detail.name || (isMovie ? "Movie" : "TV Show");
  const overview = detail.overview?.trim();
  const description = overview
    ? overview.length > 160
      ? `${overview.slice(0, 157).trimEnd()}…`
      : overview
    : `Details, cast, where to watch and more — ${title} on BingeWise.`;
  const canonical = canonicalFor(postId, isMovie ? "movie" : "tv");
  const resolvedType = isMovie ? "movie" : "tv";
  const posterUrl = detail.poster_path
    ? tmdbImage(detail.poster_path, "w780")
    : null;

  return {
    title: `${title} (${resolvedType === "movie" ? "Movie" : "TV"})`,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${title} | BingeWise`,
      description,
      url: canonical,
      siteName: "BingeWise",
      type: "website",
      ...(posterUrl ? { images: [{ url: posterUrl, alt: title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | BingeWise`,
      description,
      ...(posterUrl ? { images: [posterUrl] } : {}),
    },
  };
}

export default async function PosterDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: SearchParams;
}) {
  const postId = parsePostId(params.id);
  const initial =
    postId !== null
      ? await fetchPostDetailForRender(postId, parseType(searchParams.type))
      : null;

  const listsContainingTitle =
    postId !== null
      ? await fetchWatchlistsContainingTitle(
          postId,
          initial?.status === "ok"
            ? initial.isMovie
              ? "movie"
              : "tv"
            : (parseType(searchParams.type) ?? "movie"),
          6
        )
      : [];

  return (
    <>
      {initial?.status === "ok" && postId !== null && (
        <BreadcrumbJsonLd
          items={[
            { name: "Home", url: BASE_URL },
            {
              name:
                initial.detail.title ||
                initial.detail.name ||
                (initial.isMovie ? "Movie" : "TV Show"),
              url: canonicalFor(postId, initial.isMovie ? "movie" : "tv"),
            },
          ]}
        />
      )}
      <div className="space-y-6">
        <PostDetailChrome />
      <Suspense
        fallback={
          <div className="p-6 text-center text-muted-foreground">Loading…</div>
        }
      >
        <PosterDetailContent
          initialMedia={initial?.status === "ok" ? initial.detail : null}
          initialIsMovie={initial?.status === "ok" ? initial.isMovie : true}
          initialLanguageRegion={
            initial?.status === "ok" ? TMDB_LANGUAGE_REGION : undefined
          }
        />
        </Suspense>

        {listsContainingTitle.length > 0 && (
          <section
            aria-label="Public watchlists containing this title"
            className="space-y-3"
          >
            <h2 className="text-xl font-semibold">Appears in public watchlists</h2>
            <ul className="divide-y divide-border rounded-2xl border border-border">
              {listsContainingTitle.map((list) => (
                <li key={list.id}>
                  <Link
                    href={watchlistPath(list.id, list.name)}
                    className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent/50"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{list.name}</span>
                      {list.ownerName && (
                        <span className="block text-xs text-muted-foreground">
                          by {list.ownerName}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {list.itemCount} titles
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
