import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";
import { OgPolaroidCard } from "@/lib/og/OgPolaroidCard";
import {
  fetchOgWatchlist,
  fallbackOgWatchlist,
  loadOgFonts,
} from "@/lib/og/watchlist";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = (await fetchOgWatchlist(id)) ?? fallbackOgWatchlist(id);

  try {
    const image = new ImageResponse(<OgPolaroidCard watchlist={data} />, {
      width: 1200,
      height: 630,
      fonts: await loadOgFonts(),
    });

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
