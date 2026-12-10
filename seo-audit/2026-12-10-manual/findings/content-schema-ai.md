# Content, schema, and AI-readiness findings

## Content
- **Positive:** Homepage gives a clear value proposition, feature explanations, FAQ, and CTAs (`src/app/page.tsx`).
- **Medium:** Blog has only 5 static posts and is manually maintained in code (`src/app/blog/[slug]/page.tsx`); good quality baseline but limited topical coverage.

## Schema
- **Positive:** Global `Organization` + `WebSite`/`SearchAction` JSON-LD (`src/app/layout.tsx`, `src/components/seo/JsonLd.tsx`).
- **Positive:** Homepage `FAQPage` JSON-LD matches visible FAQ content (`src/app/page.tsx`).
- **Positive:** Blog `Article` JSON-LD present (`src/app/blog/[slug]/page.tsx`).
- **Gap:** Blog schema image exists but social metadata image missing (consistency issue).

## AI readiness / trust
- **Positive:** `robots.txt` allows major AI crawlers; `llms.txt` exists and is served.
- **High:** Contact email inconsistency (`support@bingewise.net` vs `support@api-bingewise.com`) across legal/schema/llms.
- **Medium:** `llms.txt` includes promotional/numeric claims that should be kept verifiable and current (`public/llms.txt`).
