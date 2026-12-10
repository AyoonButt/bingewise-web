# Fix 03 — Standardize support email

## Canonical choice
Pick one address and use everywhere. Recommended: `support@bingewise.net` (already used by support page, schema, llms).

## Files to update
- `src/app/legal/privacy/page.tsx` (`SUPPORT_EMAIL` currently `support@api-bingewise.com`)
- `src/app/legal/account-deletion/page.tsx` (mailto + visible email)
- Verify: `src/app/legal/support/page.tsx`, `src/app/layout.tsx`, `public/llms.txt`

## Verification
```bash
rg -n "support@.*bingewise" src public
```
Expected: only the chosen canonical support address.
