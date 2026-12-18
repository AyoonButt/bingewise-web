import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { hasAllowedOrigin } from "@/lib/request-guard";
import { REFRESH_TOKEN_MAX_AGE } from "@/lib/session";
import { backendResponseHeaders } from "@/lib/backend-response-headers";

const BACKEND_URL = process.env.BACKEND_URL || "https://api-bingewise.com";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, await params, "GET");
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, await params, "POST");
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, await params, "PUT");
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, await params, "DELETE");
}

// Public backend endpoints that must work for signed-out visitors (guests)
// without an access token. Forwarded anonymously (no Authorization header).
// The provider endpoints are public on the backend and power onboarding's
// region-aware provider list and search, which guests can reach.
const PUBLIC_GET_PATHS = [
  "api/recommendations/guest",
  "api/providers/top",
  "api/providers/filter",
];
// These POST endpoints are public on the backend and take all preferences in
// the request body. Onboarding uses them for signed-in users too, so a stale
// accessToken cookie must not turn them into a 403.
const PUBLIC_POST_PATHS = [
  "api/posts/vibe-slate",
  "api/posts/recommendations/preview",
];

/**
 * True for GETs that must succeed without an access token. Guests may open a
 * shared single-post link (/activity/item/{postId}): a post is public social
 * content and the backend endpoint itself allows anonymous access. Matches
 * exactly `api/posts/{postId}/{language}` so other post routes stay protected.
 */
function isPublicGetPath(path: string): boolean {
  if (PUBLIC_GET_PATHS.some((p) => path.startsWith(p))) return true;
  // Profile favorites, appearance and pinned review are public.
  if (/^api\/profile\/\d+\/(favorites|settings|pinned-review)$/.test(path)) return true;
  return /^api\/posts\/\d+\/[^/]+$/.test(path);
}

async function proxyRequest(
  request: NextRequest,
  params: { path: string[] },
  method: string
) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  const refreshToken = cookieStore.get("refreshToken")?.value;

  const withRollingSession = (response: NextResponse) => {
    if (accessToken && refreshToken) {
      response.cookies.set("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict" as const,
        maxAge: REFRESH_TOKEN_MAX_AGE,
        path: "/",
      });
    }
    return response;
  };

  const path = params.path.join("/");
  const isPublicGet = method === "GET" && isPublicGetPath(path);
  const isPublicPost =
    method === "POST" &&
    PUBLIC_POST_PATHS.some((p) => path === p || path.startsWith(`${p}/`));

  if (!accessToken && !isPublicGet && !isPublicPost) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  // CSRF defense-in-depth on state-changing methods.
  if (method !== "GET" && !hasAllowedOrigin(request)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const searchParams = request.nextUrl.searchParams.toString();
  const url = `${BACKEND_URL}/${path}${searchParams ? `?${searchParams}` : ""}`;

  const headers: Record<string, string> = {};
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  // Forward the real client IP so the backend's per-IP rate limiter buckets
  // each website user individually instead of sharing one server-IP bucket.
  const clientIp =
    request.headers.get("x-forwarded-for") ??
    request.headers.get("x-real-ip");
  if (clientIp) {
    headers["X-Forwarded-For"] = clientIp;
  }

  const contentType = request.headers.get("content-type");
  if (contentType) {
    headers["Content-Type"] = contentType;
  }

  let body: ArrayBuffer | string | undefined;
  if (method !== "GET") {
    if (contentType?.toLowerCase().startsWith("multipart/form-data")) {
      // Multipart carries binary image bytes: request.text() would UTF-8
      // decode them and corrupt the file. Forward the raw buffer and keep the
      // original Content-Type (which includes the boundary).
      const buffer = await request.arrayBuffer();
      if (buffer.byteLength > 0) body = buffer;
    } else {
      const text = await request.text();
      if (text) body = text;
    }
  }

  const res = await fetch(url, { method, headers, body });
  const responseHeaders = backendResponseHeaders(res);

  if (res.status === 401) {
    return withRollingSession(
      NextResponse.json(
        { message: "Unauthorized" },
        { status: 401, headers: responseHeaders }
      )
    );
  }

  if (res.status === 204 || res.headers.get("content-length") === "0") {
    return withRollingSession(
      new NextResponse(null, { status: res.status, headers: responseHeaders })
    );
  }

  const contentTypeHeader = res.headers.get("content-type") || "";
  if (!contentTypeHeader.includes("application/json")) {
    const text = await res.text();
    responseHeaders.set("Content-Type", contentTypeHeader || "text/plain");
    return withRollingSession(
      new NextResponse(text || null, {
        status: res.status,
        headers: responseHeaders,
      })
    );
  }

  const data = await res.json().catch(() => null);
  return withRollingSession(
    NextResponse.json(data, { status: res.status, headers: responseHeaders })
  );
}
