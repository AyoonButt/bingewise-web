import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";
import { WatchlistStoryCard } from "@/lib/og/WatchlistStoryCard";
import {
  fetchOgWatchlist,
  fallbackOgWatchlist,
  loadOgFonts,
  parseStoryVariant,
} from "@/lib/og/watchlist";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const variant = parseStoryVariant(request.nextUrl.searchParams.get("variant"));
  const data = (await fetchOgWatchlist(id)) ?? fallbackOgWatchlist(id);

  try {
    const image = new ImageResponse(
      <WatchlistStoryCard watchlist={data} variant={variant} />,
      {
        width: 1080,
        height: 1920,
        fonts: await loadOgFonts(),
      }
    );

    return new Response(image.body, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
      },
    });
  } catch {
    return new Response("Render failed", { status: 500 });
  }
}
