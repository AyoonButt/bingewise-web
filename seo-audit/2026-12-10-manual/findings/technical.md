# Technical findings

## Covered
- robots.txt, sitemap.xml, headers, canonical/host signals, basic route policy (code + live checks)

## Findings
- **H1 (High):** `/user/` is disallowed in robots but profile pages are guest-allowed and emit indexable metadata/canonical (`src/app/robots.ts`, `src/middleware.ts`, `src/app/user/[username]/page.tsx`).
- **M (Medium):** Sitemap includes app/personalized routes (`/feed`, `/explore`, `/search`, `/watchlists`, `/following`) that may be low-value search landings (`src/app/sitemap.ts`).
- **M (Medium):** Sitemap `lastModified` uses `new Date()` for most static routes (`src/app/sitemap.ts`).
- **Positive:** Strong security headers and HSTS/CSP/XFO/Referrer/Permissions-Policy (`next.config.mjs`, live headers). `*.vercel.app` gets `X-Robots-Tag: noindex` in production (`src/middleware.ts`).

## Evidence
- `raw/robots.txt`, `raw/sitemap.xml`, `raw/home.headers.txt`
