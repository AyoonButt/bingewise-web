# BingeWise SEO Audit (Manual)

- **Date:** 2026-12-10
- **Target:** https://www.bingewise.net
- **Skill requested:** `seo-audit`
- **Mode:** Manual best-effort (code inspection + live endpoint checks)

## Why manual
The `seo-audit` skill workflow expects plugin scripts/subagent orchestration (e.g. `${CLAUDE_PLUGIN_ROOT}/scripts/claude-seo`, Stage 0 crawl/render corpus, `validate_audit_data.py`, `google_report.py`). Those scripts are not available in this environment, and the skill package in `~/.config/opencode/skills/seo-audit` contains only `SKILL.md` and `references/`.

## What was checked
- Live pages/headers: `/`, `/blog/best-movies-2026`, `/feed`, `/search`, `/watchlists`, `/following`, `/watchlist/1` (sample), `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/api/og/static/blog`
- Code/config: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/middleware.ts`, `next.config.mjs`, `src/components/seo/JsonLd.tsx`, blog/user/watchlist/legal route metadata, OG image route, `public/llms.txt`, `public/site.webmanifest`, `public/ads.txt`

## Not measured (limitations)
- Google Search Console / GA4 / CrUX field data
- Backlink profile / referring domains
- Full site crawl at scale / JS render crawl across all templates
- Core Web Vitals lab run (Lighthouse/PageSpeed)
- Actual indexation status, query/ranking data, log files
- AI assistant citation visibility beyond basic crawler-access/metadata signals

## Deliverables
- `FULL-AUDIT-REPORT.md` — prioritized findings and evidence
- `ACTION-PLAN.md` — phased fix plan
- `audit-data.json` — structured summary (manual, partial)
- `findings/` — category notes
- `fixes/` — concrete recommended patches/snippets
