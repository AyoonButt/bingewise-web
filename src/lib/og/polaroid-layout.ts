/**
 * Pure polaroid layout math for server-rendered watchlist cards (no React —
 * unit-verifiable by compiling this module alone).
 *
 * Mirrors the mobile WatchlistStoryCard polaroid sizing:
 * base widths by count tier, per-card jitter 0.78x-1.28x, rotation -25..25deg.
 * The mobile floor tier is 250 * 0.78 = 195px on the 1080-wide canvas; the web
 * story card previously extended tiers down to 62px for large lists, which
 * rendered illegible thumbnails. MIN_POLAROID_WIDTH is that floor, enforced
 * for every polaroid on every surface.
 */
export const MIN_POLAROID_WIDTH = 195

/**
 * Deterministic per-watchlist scatter so a given watchlist always renders the
 * same card. Mirrors the polaroid scatter math from the Android story card.
 */
export function scatterPolaroid(watchlistId: number, index: number) {
  const mix = watchlistId * 31 + index
  const r1 = (((mix * 37 + 11) % 997) % 100 + 100) % 100
  const r2 = (((mix * 13 + 29) % 991) % 100 + 100) % 100
  const r3 = (((mix * 23 + 47) % 983) % 100 + 100) % 100
  const r4 = (((mix * 31 + 7) % 977) % 100 + 100) % 100
  return { r1, r2, r3, r4 }
}

function cardHeightForWidth(w: number): number {
  return (w - 10) / 0.66 + 10
}

export interface PolaroidLayout {
  left: number
  top: number
  width: number
  cardH: number
  rotation: number
  imageW: number
  imageH: number
}

/**
 * Landscape OG card layout (≤12 items): offsets clamped to card-relative
 * ranges around the region center, so cards pile into one central group.
 */
export function polaroidLayout(
  watchlistId: number,
  index: number,
  count: number,
  regionW: number,
  regionH: number
): PolaroidLayout {
  const { r1, r2, r3, r4 } = scatterPolaroid(watchlistId, index)
  const baseW = count <= 2 ? 250 : count <= 4 ? 210 : count <= 6 ? 190 : count <= 9 ? 165 : 150
  const w = Math.max(MIN_POLAROID_WIDTH, baseW * (0.78 + r1 * 0.005))
  const cardH = cardHeightForWidth(w)
  const halfW = regionW / 2
  const halfH = regionH / 2
  const dxMax = Math.max(0, halfW - (w / 2 + 24))
  const dyMax = Math.max(0, halfH - (cardH / 2 + 12))
  const dx = ((r3 - 50) / 50) * Math.min(w * 1.2, dxMax)
  const dy = ((r4 - 50) / 50) * Math.min(w * 1.5, dyMax)
  return {
    left: halfW + dx - w / 2,
    top: halfH + dy - cardH / 2,
    width: w,
    cardH,
    rotation: -25 + r2 * 0.5,
    imageW: w - 10,
    imageH: (w - 10) / 0.66,
  }
}

/**
 * Portrait story-card polaroid spread: ONE connected cluster.
 *
 * Cards are placed as a chain — each card's center lands within ~0.55x the
 * neighbouring cards' average width of the previous card, so consecutive
 * cards always overlap and the whole spread is a single connected group
 * (the previous full-region scatter produced separate clumps with voids).
 * The chain is clamped inside the region and the finished cluster is
 * re-centered on the region. Widths never drop below MIN_POLAROID_WIDTH;
 * for very large lists the cluster saturates the region and crops at its
 * edges (canvas overflow is hidden) instead of shrinking cards.
 */
export function storyPolaroidClusterLayouts(
  watchlistId: number,
  count: number,
  regionW: number,
  regionH: number
): PolaroidLayout[] {
  if (count <= 0) return []

  const widths: number[] = []
  const rotations: number[] = []
  for (let i = 0; i < count; i++) {
    const { r1, r2 } = scatterPolaroid(watchlistId, i)
    const baseW =
      count <= 2 ? 250 : count <= 4 ? 210 : count <= 6 ? 190 : count <= 9 ? 165 : count <= 12 ? 150 : count <= 25 ? 118 : count <= 40 ? 92 : 80
    widths.push(Math.max(MIN_POLAROID_WIDTH, baseW * (0.78 + r1 * 0.005)))
    rotations.push(-25 + r2 * 0.5)
  }

  // Chain placement in region-relative coordinates (origin at region center).
  const centers: Array<{ x: number; y: number }> = [{ x: 0, y: 0 }]
  for (let i = 1; i < count; i++) {
    const { r3, r4 } = scatterPolaroid(watchlistId, i)
    const w = widths[i]
    const h = cardHeightForWidth(w)
    const angle = (r3 / 100) * Math.PI * 2
    const step = ((widths[i - 1] + w) / 2) * 0.55
    const squashY = 0.8 + (r4 / 100) * 0.4 // 0.8..1.2 vertical variety
    // Normalize the direction so the center distance is exactly `step`
    // (squash must not stretch the step past the overlap cap).
    const rawX = Math.cos(angle)
    const rawY = Math.sin(angle) * squashY
    const len = Math.hypot(rawX, rawY) || 1
    const maxCx = Math.max(0, regionW / 2 - w / 2 - 12)
    const maxCy = Math.max(0, regionH / 2 - h / 2 - 12)
    const prev = centers[i - 1]
    const nx = Math.min(maxCx, Math.max(-maxCx, prev.x + (rawX / len) * step))
    const ny = Math.min(maxCy, Math.max(-maxCy, prev.y + (rawY / len) * step))
    centers.push({ x: nx, y: ny })
  }

  // Recenter the finished cluster's bounding box on the region center.
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  centers.forEach((c, i) => {
    const hw = widths[i] / 2
    const hh = cardHeightForWidth(widths[i]) / 2
    minX = Math.min(minX, c.x - hw)
    maxX = Math.max(maxX, c.x + hw)
    minY = Math.min(minY, c.y - hh)
    maxY = Math.max(maxY, c.y + hh)
  })
  const shiftX = regionW / 2 - (minX + maxX) / 2
  const shiftY = regionH / 2 - (minY + maxY) / 2

  return centers.map((c, i) => {
    const w = widths[i]
    const cardH = cardHeightForWidth(w)
    return {
      left: c.x + shiftX - w / 2,
      top: c.y + shiftY - cardH / 2,
      width: w,
      cardH,
      rotation: rotations[i],
      imageW: w - 10,
      imageH: (w - 10) / 0.66,
    }
  })
}
