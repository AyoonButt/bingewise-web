/**
 * Slug helpers for public watchlist URLs.
 *
 * Canonical form: /watchlist/{slug}-{id} (e.g. /watchlist/mcu-chronological-order-15)
 * — keyword-rich for SEO, with the numeric id as the stable key so renames,
 * duplicate names, and old numeric links all keep working: any segment
 * ending in "-{id}" (or a bare numeric id) resolves, and non-canonical
 * segments permanent-redirect to the current slug.
 */

const MAX_SLUG_LENGTH = 60;

export function slugifyWatchlistName(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, "");
  return slug || "watchlist";
}

export function watchlistSegment(id: number, name: string): string {
  return `${slugifyWatchlistName(name)}-${id}`;
}

export function watchlistPath(id: number, name: string): string {
  return `/watchlist/${watchlistSegment(id, name)}`;
}

/**
 * Parses a route segment into { id, slug }. Accepts a bare numeric id
 * ("15") or slug+id ("underrated-anime-15"). Returns null when the segment
 * has no trailing numeric id.
 */
export function parseWatchlistSegment(
  segment: string
): { id: number; slug: string } | null {
  if (/^\d+$/.test(segment)) {
    const id = Number(segment);
    return Number.isInteger(id) && id > 0 ? { id, slug: "" } : null;
  }
  const match = segment.match(/^(.+)-(\d+)$/);
  if (!match) return null;
  const id = Number(match[2]);
  return Number.isInteger(id) && id > 0 ? { id, slug: match[1] } : null;
}
