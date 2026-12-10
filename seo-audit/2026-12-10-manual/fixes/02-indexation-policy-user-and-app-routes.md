# Fix 02 — Resolve indexing policy conflicts

## A) User profiles (`/user/*`) — choose one

### Option A1: Do NOT index profiles (simplest, matches current robots)
- Keep `Disallow: /user/` in `src/app/robots.ts`.
- Update `src/app/user/[username]/page.tsx` metadata:

```ts
return {
  // ...existing
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: url },
};
```

### Option A2: Index public profiles
- Remove `/user/` disallow from `src/app/robots.ts`.
- Add profile sitemap generation (only public, existing profiles).
- Ensure not-found users return real 404 and noindex.

## B) App/utility routes
Recommended default:
- Keep indexable: `/`, `/blog`, `/blog/*`, selected legal pages.
- `noindex,follow`: `/search`, `/feed`, `/watchlists`, `/following` (unless proven public landing value).

Example (`src/app/(main)/search/layout.tsx`):
```ts
export const metadata: Metadata = {
  // ...existing
  robots: { index: false, follow: true },
};
```

## C) Sitemap cleanup (`src/app/sitemap.ts`)
- Remove routes that are noindex or low-value.
- Replace `lastModified: new Date()` with real dates or omit field.
