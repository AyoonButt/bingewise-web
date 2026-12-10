import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";
import { getBlogPost } from "@/lib/blog/posts";

const FONT_URLS: Record<number, string> = {
  400: "https://cdn.jsdelivr.net/npm/@fontsource/inter@5.0.18/files/inter-latin-400-normal.woff",
  500: "https://cdn.jsdelivr.net/npm/@fontsource/inter@5.0.18/files/inter-latin-500-normal.woff",
  700: "https://cdn.jsdelivr.net/npm/@fontsource/inter@5.0.18/files/inter-latin-700-normal.woff",
  900: "https://cdn.jsdelivr.net/npm/@fontsource/inter@5.0.18/files/inter-latin-900-normal.woff",
};

const FONT_WEIGHTS = [400, 500, 700, 900] as const;

async function loadFonts() {
  const results = await Promise.all(
    FONT_WEIGHTS.map(async (weight) => {
      const res = await fetch(FONT_URLS[weight]);
      const data = await res.arrayBuffer();
      return { name: "Inter", weight, data };
    })
  );
  return results;
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  const title = post?.title ?? "BingeWise Blog";
  const excerpt =
    post?.excerpt ??
    "Personalized TV and movie recommendations across your streaming services.";
  const meta = post ? `${post.date} · ${post.readTime}` : "bingewise.net/blog";

  try {
    const image = new ImageResponse(
      (
        <div
          style={{
            width: 1200,
            height: 630,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px 72px",
            background:
              "linear-gradient(135deg, #102A56 0%, #0E0E13 45%, #2A1405 100%)",
            fontFamily: "Inter, sans-serif",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div
              style={{
                color: "rgba(255,255,255,0.9)",
                fontSize: 24,
                letterSpacing: 7,
                fontWeight: 700,
              }}
            >
              BINGEWISE
            </div>
            <div
              style={{
                color: "rgba(255,255,255,0.72)",
                fontSize: 20,
                fontWeight: 500,
              }}
            >
              Blog
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div
              style={{
                color: "#FFFFFF",
                fontSize: 62,
                lineHeight: 1.12,
                fontWeight: 900,
                maxWidth: 980,
              }}
            >
              {truncate(title, 90)}
            </div>
            <div
              style={{
                color: "rgba(255,255,255,0.78)",
                fontSize: 28,
                lineHeight: 1.4,
                maxWidth: 980,
              }}
            >
              {truncate(excerpt, 140)}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ color: "rgba(255,255,255,0.62)", fontSize: 20, fontWeight: 500 }}>
              {meta}
            </div>
            <div style={{ color: "rgba(255,255,255,0.62)", fontSize: 20, fontWeight: 500 }}>
              www.bingewise.net
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        fonts: await loadFonts(),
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
