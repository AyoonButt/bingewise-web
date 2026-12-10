/**
 * Indexing policy for public watchlists.
 *
 * Short lists are thin, near-duplicate pages ("3 titles I like") that add
 * little for search and can balloon into index bloat. They stay crawlable
 * (`follow`) but are kept out of the index until they have enough titles to
 * be a genuinely useful page. Keep this in one place so the detail page, the
 * sitemap, and any future listing surfaces agree.
 */
export const MIN_INDEXABLE_WATCHLIST_ITEMS = 5;

/** How many list cards get server-rendered poster previews. */
export const SSR_PREVIEW_POSTER_LIMIT = 24;

/** Posters rendered per watchlist card. */
export const PREVIEW_POSTER_COUNT = 6;
