/**
 * Avatar URL: the user's uploaded photo when present, otherwise the
 * deterministic generated avatar used everywhere since launch.
 */
export function userAvatarUrl(
  userId: number,
  size = 150,
  customUrl?: string | null
): string {
  if (customUrl) return customUrl;
  return `https://api.dicebear.com/7.x/bottts/png?seed=user${userId}&size=${size}`;
}
