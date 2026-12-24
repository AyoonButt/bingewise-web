import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";
import { WatchlistStoryCard } from "@/lib/og/WatchlistStoryCard";
import {
  fetchIsPro,
  fetchOgWatchlist,
  fallbackOgWatchlist,
  isPremiumStoryVariant,
  loadOgFonts,
  parseStoryVariant,
} from "@/lib/og/watchlist";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const requestedVariant = parseStoryVariant(
    request.nextUrl.searchParams.get("variant")
  );
  // Premium themes are Pro depth, gated on the viewer's real entitlement.
  // A free viewer (or a crawler with no cookie) gets the free collage instead
  // of a 403, so shared links always render something.
  const premiumRequested =
    request.nextUrl.searchParams.get("premium") === "1" ||
    isPremiumStoryVariant(requestedVariant);
  const previewRequested =
    request.nextUrl.searchParams.get("preview") === "1";
  const isPro = premiumRequested
    ? await fetchIsPro(request.cookies.get("accessToken")?.value)
    : false;
  // Free viewers can see a watermarked preview of a premium theme, but the
  // plain premium URL still falls back to the free collage.
  const previewOnly = premiumRequested && !isPro && previewRequested;
  const variant =
    premiumRequested && !isPro && !previewOnly ? "collage" : requestedVariant;
  const data = (await fetchOgWatchlist(id)) ?? fallbackOgWatchlist(id);

  try {
    const image = new ImageResponse(
      <WatchlistStoryCard watchlist={data} variant={variant} preview={previewOnly} />,
      {
        width: 1080,
        height: 1920,
        fonts: await loadOgFonts(),
      }
    );

    return new Response(image.body, {
      headers: {
        "Content-Type": "image/png",
        // The same URL renders differently per viewer when a premium theme is
        // requested, so that response must never land in a shared cache.
        "Cache-Control":
          premiumRequested && !previewOnly
            ? "private, max-age=300"
            : "public, max-age=86400, s-maxage=86400",
        ...(premiumRequested && !previewOnly ? { Vary: "Cookie" } : {}),
      },
    });
  } catch {
    return new Response("Render failed", { status: 500 });
  }
}
