# Fix 01 — Add OG/Twitter image to blog posts

## Target
`src/app/blog/[slug]/page.tsx`

## Change
In `generateMetadata()`, add image metadata:

```ts
const image = `${SITE_URL}/api/og/static/blog`;

return {
  title: info.title,
  description: info.description,
  openGraph: {
    title: info.title,
    description: info.description,
    url: `${SITE_URL}/blog/${params.slug}`,
    siteName: "BingeWise",
    type: "article",
    images: [{ url: image, width: 1200, height: 630, alt: info.title }],
  },
  twitter: {
    card: "summary_large_image",
    title: info.title,
    description: info.description,
    images: [image],
  },
  alternates: { canonical: `${SITE_URL}/blog/${params.slug}` },
};
```

## Notes
- Uses existing working OG endpoint (`/api/og/static/blog`).
- Better next step: per-article OG images (`/api/og/blog/[slug]`) for unique previews.
