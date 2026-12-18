import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_TOKEN_MAX_AGE,
  REFRESH_TOKEN_MAX_AGE,
  SESSION_HINT_COOKIE,
  isDefinitiveRefreshFailure,
} from "@/lib/session";

const publicPaths = ["/auth/login", "/auth/register", "/auth/forgot-password", "/auth/reset-password"];

/**
 * Paths browsable without an account (guest mode). Everything else still redirects
 * to login. Keep this list to read-only discovery surfaces — any page that renders
 * personal data must stay behind auth.
 */
const guestPaths = ["/", "/feed", "/explore", "/post", "/legal", "/watchlists", "/watchlist", "/user", "/search", "/following", "/activity/item", "/blog", "/alternatives", "/onboarding", "/pricing"];

function isGuestAllowed(pathname: string): boolean {
  return guestPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

// Public assets must never be auth-gated: the web manifest and PWA icons,
// robots.txt/sitemap.xml, ads.txt, llms.txt, the FCM service worker and any
// .well-known files are fetched by browsers/crawlers before tokens exist.
// Matching by extension here (full-syntax regex) keeps anything new dropped
// into /public reachable too. The matcher below still short-circuits the
// hot paths (_next, favicon, images) before middleware even runs.
const staticAssetPath =
  /\.(?:png|jpe?g|gif|svg|webp|ico|css|js|mjs|map|woff2?|ttf|otf|txt|xml|json|html|pdf)$/;
export function isStaticAsset(pathname: string): boolean {
  return (
    staticAssetPath.test(pathname) ||
    pathname.startsWith("/.well-known/") ||
    pathname === "/site.webmanifest" ||
    pathname === "/manifest.webmanifest"
  );
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    maxAge,
    path: "/",
  };
}

function setAccessToken(response: NextResponse, token: string) {
  response.cookies.set("accessToken", token, cookieOptions(ACCESS_TOKEN_MAX_AGE));
}

function setRefreshToken(response: NextResponse, token: string) {
  response.cookies.set("refreshToken", token, cookieOptions(REFRESH_TOKEN_MAX_AGE));
}

function clearAuthCookies(response: NextResponse) {
  response.cookies.set("accessToken", "", { maxAge: 0, path: "/" });
  response.cookies.set("refreshToken", "", { maxAge: 0, path: "/" });
  response.cookies.set(SESSION_HINT_COOKIE, "", { maxAge: 0, path: "/" });
}

function copyCookies(source: NextResponse, target: NextResponse) {
  for (const cookie of source.cookies.getAll()) {
    target.cookies.set(cookie.name, cookie.value, {
      httpOnly: cookie.httpOnly,
      secure: cookie.secure,
      sameSite: cookie.sameSite,
      maxAge: cookie.maxAge,
      path: cookie.path,
    });
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host")?.toLowerCase().split(":")[0] ?? "";

  // 1) Static/public asset passthrough (no auth, no redirects).
  if (isStaticAsset(pathname)) {
    return NextResponse.next();
  }

  // Vercel is configured to redirect the apex (bingewise.net) to
  // www.bingewise.net, so www is the canonical host. We intentionally avoid an
  // app-level host redirect here (it would conflict with Vercel's edge redirect);
  // we only keep Vercel preview/production subdomains out of search indexes.

  // 2) Auth / guest routing.
  const response = await handleRequest(request, pathname);

  // 3) Keep Vercel preview/production subdomains out of search indexes; the
  //    apex (bingewise.net) is the only host we want crawled.
  if (process.env.NODE_ENV === "production" && host.endsWith(".vercel.app")) {
    response.headers.set("X-Robots-Tag", "noindex");
  }

  return response;
}

async function handleRequest(
  request: NextRequest,
  pathname: string
): Promise<NextResponse> {
  // Conventional public paths resolve to their canonical legal pages for
  // everyone (guests included) instead of falling through to the auth gate.
  const legacyPublicRedirects: Record<string, string> = {
    "/about": "/legal/about",
    "/contact": "/legal/support",
    "/privacy": "/legal/privacy",
    "/terms": "/legal/terms",
  };
  const legacyTarget = legacyPublicRedirects[pathname];
  if (legacyTarget) {
    return NextResponse.redirect(new URL(legacyTarget, request.url));
  }

  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;
  const feedUrl = new URL("/feed", request.url);
  const loginUrl = new URL("/auth/login", request.url);
  loginUrl.searchParams.set("from", pathname);

  const needsSetup = request.cookies.get("bw_needs_setup")?.value === "1";
  // Lax session hint (see SESSION_HINT_COOKIE): present even when the Strict
  // token cookies are withheld (cross-site top-level navigation) or the
  // access cookie has lapsed. When set, middleware lets the request through
  // and the client resolves the session (refresh via /api/auth/refresh, or
  // force-logout back to /auth/login with `from` preserved) instead of
  // bouncing here before client JS can run.
  const hasSessionHint = request.cookies.get(SESSION_HINT_COOKIE)?.value === "1";
  const onboardingUrl = new URL("/onboarding", request.url);

  if (publicPaths.some((p) => pathname.startsWith(p))) {
    if (accessToken) {
      const response = NextResponse.redirect(needsSetup ? onboardingUrl : feedUrl);
      if (refreshToken) setRefreshToken(response, refreshToken);
      return response;
    }
    // A stale access cookie must not leave a signed-in user staring at Login.
    if (refreshToken) {
      const attempt = await tryRefresh(request, refreshToken);
      if (attempt.response) {
        const refreshedNeedsSetup =
          attempt.response.cookies.get("bw_needs_setup")?.value === "1" || needsSetup;
        const response = NextResponse.redirect(refreshedNeedsSetup ? onboardingUrl : feedUrl);
        copyCookies(attempt.response, response);
        return response;
      }
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  if (accessToken) {
    if (needsSetup) {
      const allowedDuringSetup =
        pathname.startsWith("/onboarding") ||
        pathname.startsWith("/auth/logout") ||
        pathname.startsWith("/api/") ||
        // Read-only discovery surfaces guests can already browse (blog,
        // public watchlists, search, titles, ...) stay open while setup is
        // incomplete: arriving from a search result must not dead-end into
        // onboarding. Root still funnels into setup.
        (pathname !== "/" && isGuestAllowed(pathname));
      if (!allowedDuringSetup) {
        const response = NextResponse.redirect(onboardingUrl);
        if (refreshToken) setRefreshToken(response, refreshToken);
        return response;
      }
      const response = NextResponse.next();
      if (refreshToken) setRefreshToken(response, refreshToken);
      return response;
    }
    const shouldRedirect =
      pathname === "/" || pathname.startsWith("/onboarding");
    const response = shouldRedirect
      ? NextResponse.redirect(feedUrl)
      : NextResponse.next();
    // Activity rolls the refresh window forward while the user is active.
    if (refreshToken) setRefreshToken(response, refreshToken);
    return response;
  }

  // Access token expired — try refreshing with the refresh token
  if (refreshToken) {
    const attempt = await tryRefresh(request, refreshToken);
    if (attempt.response) {
      if (pathname === "/" || pathname.startsWith("/onboarding")) {
        const response = NextResponse.redirect(feedUrl);
        copyCookies(attempt.response, response);
        return response;
      }
      return attempt.response;
    }
    if (attempt.definitiveFailure) {
      // Hinted session: don't bounce (or clear cookies) here — let the client
      // attempt its own refresh first; if that also definitively fails it
      // force-logs-out to /auth/login with `from` preserved. No data leaks:
      // API routes still require the httpOnly tokens via the proxy.
      if (hasSessionHint && !isGuestAllowed(pathname)) {
        return NextResponse.next();
      }
      const response = isGuestAllowed(pathname)
        ? NextResponse.next()
        : NextResponse.redirect(loginUrl);
      clearAuthCookies(response);
      return response;
    }
  }

  // Guest mode: no usable session — still allow read-only discovery surfaces.
  if (isGuestAllowed(pathname)) {
    return NextResponse.next();
  }

  // Hinted session whose Strict tokens weren't sent (cross-site navigation)
  // or whose access cookie lapsed without a refresh token reaching us:
  // pass through and let the client resolve it (see hint comment above).
  if (hasSessionHint) {
    return NextResponse.next();
  }

  return NextResponse.redirect(loginUrl);
}

async function tryRefresh(
  request: NextRequest,
  refreshToken: string
): Promise<{ response: NextResponse | null; definitiveFailure: boolean }> {
  try {
    const backendUrl = process.env.BACKEND_URL || "https://api-bingewise.com";
    const res = await fetch(`${backendUrl}/api/auth/refresh`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${refreshToken}`,
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) {
      return {
        response: null,
        definitiveFailure: isDefinitiveRefreshFailure(res.status),
      };
    }

    const data = await res.json();
    if (!data.accessToken) {
      return { response: null, definitiveFailure: true };
    }

    const nextRefreshToken = data.refreshToken ?? refreshToken;

    // Make the new tokens visible to downstream handlers for this request
    request.cookies.set("accessToken", data.accessToken);
    request.cookies.set("refreshToken", nextRefreshToken);
    const response = NextResponse.next({ request: { headers: request.headers } });

    // Persist the new tokens in the browser
    setAccessToken(response, data.accessToken);
    setRefreshToken(response, nextRefreshToken);
    response.cookies.set(SESSION_HINT_COOKIE, "1", {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: REFRESH_TOKEN_MAX_AGE,
      path: "/",
    });
    return { response, definitiveFailure: false };
  } catch {
    return { response: null, definitiveFailure: false };
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
};
