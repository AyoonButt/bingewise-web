import React from 'react'
import {
  accentStoryGradient,
  normalizeAccent,
  type OgWatchlistData,
  type OgWatchlistItem,
  type StoryVariantId,
} from './watchlist'
import { posterUrl } from './OgPolaroidCard'
import { storyPolaroidClusterLayouts } from './polaroid-layout'

/* eslint-disable @next/next/no-img-element -- Satori renders this component to a PNG; next/image is unsupported */

/**
 * Portrait watchlist story cards (1080×1920), server-rendered via Satori.
 * Mirrors the mobile WatchlistStoryCard variants (density-1 px values):
 * polaroid (all items), collage, fan, filmstrip, streaming.
 */

const CANVAS_W = 1080
const CANVAS_H = 1920
const PAD = 72
const CONTENT_W = CANVAS_W - PAD * 2 // 936
const REGION_H = 1040

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

function sizeForWidth(width: number): string {
  return width > 420 ? 'w500' : 'w342'
}

/* ---------------- Shared blocks (mirror mobile StoryHeader/Title/Footer) ---------------- */

function StoryHeader() {
  return (
    <div
      style={{
        display: 'flex',
        color: 'rgba(255,255,255,0.85)',
        fontSize: 28,
        letterSpacing: 10,
        fontWeight: 700,
      }}
    >
      BINGEWISE
    </div>
  )
}

function StoryTitleBlock({
  watchlist,
  accent,
}: {
  watchlist: OgWatchlistData
  accent: string
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: CONTENT_W,
      }}
    >
      <div
        style={{
          color: '#FFFFFF',
          fontSize: 68,
          lineHeight: 1.08,
          fontWeight: 900,
          textAlign: 'center',
        }}
      >
        {truncate(watchlist.name, 46)}
      </div>
      {watchlist.description ? (
        <div
          style={{
            color: 'rgba(255,255,255,0.8)',
            fontSize: 32,
            lineHeight: 1.35,
            textAlign: 'center',
            marginTop: 20,
          }}
        >
          {truncate(watchlist.description, 170)}
        </div>
      ) : null}
      <div
        style={{
          display: 'flex',
          borderRadius: 999,
          backgroundColor: `${accent}D9`,
          padding: '14px 36px',
          color: '#FFFFFF',
          fontSize: 28,
          letterSpacing: 3,
          fontWeight: 700,
          marginTop: 28,
        }}
      >
        {`${watchlist.itemCount} TITLES`}
      </div>
    </div>
  )
}

function StoryFooter() {
  return (
    <div
      style={{
        display: 'flex',
        color: 'rgba(255,255,255,0.7)',
        fontSize: 28,
        fontWeight: 500,
        textAlign: 'center',
      }}
    >
      Check out this watchlist on BingeWise
    </div>
  )
}

function PosterFallbackTile({
  title,
  width,
  height,
  radius,
  dark = false,
}: {
  title: string
  width: number
  height: number
  radius: number
  dark?: boolean
}) {
  return (
    <div
      style={{
        width,
        height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: dark ? '#1A1A22' : '#E7E7EE',
        borderRadius: radius,
        padding: 12,
      }}
    >
      <div
        style={{
          fontSize: 20,
          lineHeight: 1.3,
          color: dark ? '#9CA3AF' : '#6B7280',
          fontWeight: 500,
          textAlign: 'center',
        }}
      >
        {truncate(title || 'No poster', 40)}
      </div>
    </div>
  )
}

function PosterCell({
  item,
  width,
  radius = 8,
}: {
  item: OgWatchlistItem
  width: number
  radius?: number
}) {
  const height = Math.round(width * 1.5)
  const src = posterUrl(item.posterPath, sizeForWidth(width))
  if (!src) {
    return <PosterFallbackTile title={item.title} width={width} height={height} radius={radius} />
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={item.title}
      width={width}
      height={height}
      style={{ width, height, borderRadius: radius, objectFit: 'cover' }}
    />
  )
}

function EmptyPosterArea({
  watchlist,
  accent,
}: {
  watchlist: OgWatchlistData
  accent: string
}) {
  return (
    <div
      style={{
        width: CONTENT_W,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: `${accent}66`,
        borderRadius: 28,
        padding: 48,
      }}
    >
      <div
        style={{
          color: '#FFFFFF',
          fontSize: 72,
          lineHeight: 1.1,
          fontWeight: 900,
          textAlign: 'center',
        }}
      >
        {truncate(watchlist.name, 40)}
      </div>
    </div>
  )
}

/* ---------------- Framed chrome (polaroid / collage / fan) ---------------- */

function FramedRoot({
  watchlist,
  accent,
  children,
}: {
  watchlist: OgWatchlistData
  accent: string
  children: React.ReactNode
}) {
  return (
    <div
      style={{
        width: CANVAS_W,
        height: CANVAS_H,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: PAD,
        overflow: 'hidden',
        // The list's own color, darkened for contrast — not generic near-black.
        backgroundImage: accentStoryGradient(accent),
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <StoryHeader />
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: CONTENT_W,
          height: REGION_H,
        }}
      >
        {children}
      </div>
      <StoryTitleBlock watchlist={watchlist} accent={accent} />
      <StoryFooter />
    </div>
  )
}

/* ---------------- 1. POLAROID_SCATTER (all items) ---------------- */

// Polaroid spread layout lives in ./polaroid-layout: one connected chain
// cluster (never separate groups), widths floored at MIN_POLAROID_WIDTH.

function PolaroidScatterVariant({ watchlist }: { watchlist: OgWatchlistData }) {
  const accent = normalizeAccent(watchlist.accentColor)
  const count = watchlist.items.length
  const posterSize = 'w342'
  const layouts = storyPolaroidClusterLayouts(watchlist.id, count, CONTENT_W, REGION_H)
  return (
    <FramedRoot watchlist={watchlist} accent={accent}>
      {count === 0 ? (
        <EmptyPosterArea watchlist={watchlist} accent={accent} />
      ) : (
        watchlist.items.map((item, i) => {
          const layout = layouts[i]
          const src = posterUrl(item.posterPath, posterSize)
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: layout.left,
                top: layout.top,
                width: layout.width,
                height: layout.cardH,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#FFFFFF',
                borderRadius: 6,
                padding: 5,
                transform: `rotate(${layout.rotation}deg)`,
              }}
            >
              {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={src}
                  alt={item.title}
                  width={layout.imageW}
                  height={layout.imageH}
                  style={{ borderRadius: 4, objectFit: 'cover' }}
                />
              ) : (
                <PosterFallbackTile
                  title={item.title}
                  width={layout.imageW}
                  height={layout.imageH}
                  radius={4}
                />
              )}
            </div>
          )
        })
      )}
    </FramedRoot>
  )
}

/* ---------------- 2. COLLAGE ---------------- */

function CollagePosters({ items }: { items: OgWatchlistItem[] }) {
  const gw = CONTENT_W
  const gh = REGION_H
  const spacing = 16

  if (items.length === 1) {
    const w = Math.min(gw, gh * 0.66)
    return <PosterCell item={items[0]} width={w} />
  }
  if (items.length === 2) {
    const w = Math.min((gw - spacing) / 2, gh * 0.66)
    return (
      <div style={{ display: 'flex', flexDirection: 'row', gap: spacing, alignItems: 'center' }}>
        <PosterCell item={items[0]} width={w} />
        <PosterCell item={items[1]} width={w} />
      </div>
    )
  }
  if (items.length === 3) {
    const rightW = Math.min((gw - spacing) * 0.4545, (gh - spacing) * 0.33)
    const leftW = Math.min(gw - spacing - rightW, gh * 0.66)
    return (
      <div style={{ display: 'flex', flexDirection: 'row', gap: spacing, alignItems: 'center' }}>
        <PosterCell item={items[0]} width={leftW} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: spacing }}>
          <PosterCell item={items[1]} width={rightW} />
          <PosterCell item={items[2]} width={rightW} />
        </div>
      </div>
    )
  }
  if (items.length === 4) {
    const cellW = Math.min((gw - spacing) / 2, ((gh - spacing) / 2) * 0.66)
    return (
      <div style={{ display: 'flex', flexDirection: 'row', gap: spacing, alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: spacing }}>
          <PosterCell item={items[0]} width={cellW} />
          <PosterCell item={items[2]} width={cellW} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: spacing }}>
          <PosterCell item={items[1]} width={cellW} />
          <PosterCell item={items[3]} width={cellW} />
        </div>
      </div>
    )
  }
  const cols = 3
  const rows = Math.ceil(items.length / cols)
  const cellW = Math.min(
    (gw - spacing * (cols - 1)) / cols,
    ((gh - spacing * (rows - 1)) / rows) * 0.66
  )
  return (
    <div style={{ display: 'flex', flexDirection: 'row', gap: spacing, alignItems: 'center' }}>
      {Array.from({ length: cols }).map((_, c) => (
        <div key={c} style={{ display: 'flex', flexDirection: 'column', gap: spacing }}>
          {Array.from({ length: rows }).map((_, r) => {
            const idx = r * cols + c
            return idx < items.length ? (
              <PosterCell key={idx} item={items[idx]} width={cellW} />
            ) : (
              <div key={`empty-${c}-${r}`} style={{ width: cellW, height: cellW * 1.5 }} />
            )
          })}
        </div>
      ))}
    </div>
  )
}

function CollageVariant({ watchlist }: { watchlist: OgWatchlistData }) {
  const accent = normalizeAccent(watchlist.accentColor)
  const items = watchlist.items.slice(0, 12)
  return (
    <FramedRoot watchlist={watchlist} accent={accent}>
      {items.length === 0 ? (
        <EmptyPosterArea watchlist={watchlist} accent={accent} />
      ) : (
        <CollagePosters items={items} />
      )}
    </FramedRoot>
  )
}

/* ---------------- 3. FAN ---------------- */

function FanVariant({ watchlist }: { watchlist: OgWatchlistData }) {
  const accent = normalizeAccent(watchlist.accentColor)
  const fan = watchlist.items.slice(0, 4)
  const count = Math.max(1, fan.length)
  const bboxFactor = count === 1 ? 1 : 1.35
  const maxW = CONTENT_W / ((count - 1) * 0.28 + bboxFactor)
  const maxH = (REGION_H - 40) * 0.66
  const cardWidth = Math.min(maxW, maxH)
  const step = cardWidth * 0.28
  const maxAngle = count <= 2 ? 8 : count === 3 ? 12 : 16
  const centerX = CONTENT_W / 2

  return (
    <FramedRoot watchlist={watchlist} accent={accent}>
      {fan.length === 0 ? (
        <EmptyPosterArea watchlist={watchlist} accent={accent} />
      ) : (
        fan.map((item, i) => {
          const t = count === 1 ? 0.5 : i / (count - 1)
          const angle = -maxAngle + t * 2 * maxAngle
          const xOff = (i - (count - 1) / 2) * step
          const cardH = cardWidth * 1.5
          const top = Math.max(40, (REGION_H - cardH) / 2)
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: centerX + xOff - cardWidth / 2,
                top,
                width: cardWidth,
                transform: `rotate(${angle}deg)`,
                display: 'flex',
              }}
            >
              <PosterCell item={item} width={cardWidth} radius={24} />
            </div>
          )
        })
      )}
    </FramedRoot>
  )
}

/* ---------------- 4. FILM_STRIP ---------------- */

function FilmStripVariant({ watchlist }: { watchlist: OgWatchlistData }) {
  const accent = normalizeAccent(watchlist.accentColor)
  const items = watchlist.items.slice(0, 12)

  const cols = 3
  const rows = Math.max(1, Math.ceil(items.length / cols))
  const rowMargin = 40
  const cellSpacing = 24
  const rowSpacing = 24
  const holeBand = 36
  const availW = CONTENT_W - rowMargin * 2 - cellSpacing * (cols - 1)
  const cellW0 = Math.max(1, availW / cols)
  const cellH0 = cellW0 * (9 / 16)
  const stripH0 = cellH0 + holeBand * 2
  const contentH = stripH0 * rows + rowSpacing * (rows - 1)
  const scale = contentH > REGION_H ? REGION_H / contentH : 1
  const finalCellW = Math.round(cellW0 * scale)
  const finalCellH = Math.round(cellH0 * scale)
  const finalStripH = Math.round(stripH0 * scale)
  const finalHoleBand = (finalStripH - finalCellH) / 2
  const holeW = Math.max(8, 32 * scale)
  const holeH = Math.max(6, 20 * scale)
  const holeCount = Math.max(4, Math.floor((CONTENT_W - 32) / (56 * Math.max(scale, 0.5))))

  const strips = items.length === 0 ? [] : Array.from({ length: rows }).map((_, r) => items.slice(r * cols, r * cols + cols))

  const holesRow = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: finalHoleBand,
        paddingLeft: 16,
        paddingRight: 16,
      }}
    >
      {Array.from({ length: holeCount }).map((_, i) => (
        <div
          key={i}
          style={{
            width: holeW,
            height: holeH,
            borderRadius: 6,
            backgroundColor: 'rgba(255,255,255,0.8)',
          }}
        />
      ))}
    </div>
  )

  return (
    <div
      style={{
        width: CANVAS_W,
        height: CANVAS_H,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: PAD,
        overflow: 'hidden',
        backgroundImage: accentStoryGradient(accent),
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <StoryHeader />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: rowSpacing,
          width: CONTENT_W,
          height: REGION_H,
        }}
      >
        {items.length === 0 ? (
          <EmptyPosterArea watchlist={watchlist} accent={accent} />
        ) : (
          strips.map((rowItems, r) => (
            <div
              key={r}
              style={{
                display: 'flex',
                flexDirection: 'column',
                width: CONTENT_W,
                height: finalStripH,
                backgroundColor: '#000000',
              }}
            >
              {holesRow}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: cellSpacing,
                  paddingLeft: rowMargin,
                  paddingRight: rowMargin,
                  height: finalCellH,
                }}
              >
                {rowItems.map((item, i) => {
                  const src = posterUrl(item.backdropPath ?? item.posterPath, 'w500')
                  return src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={i}
                      src={src}
                      alt={item.title}
                      width={finalCellW}
                      height={finalCellH}
                      style={{ width: finalCellW, height: finalCellH, borderRadius: 8, objectFit: 'cover' }}
                    />
                  ) : (
                    <PosterFallbackTile
                      key={i}
                      title={item.title}
                      width={finalCellW}
                      height={finalCellH}
                      radius={8}
                      dark
                    />
                  )
                })}
                {Array.from({ length: cols - rowItems.length }).map((_, i) => (
                  <div key={`spacer-${i}`} style={{ width: finalCellW, height: finalCellH }} />
                ))}
              </div>
              {holesRow}
            </div>
          ))
        )}
      </div>
      <StoryTitleBlock watchlist={watchlist} accent={accent} />
      <StoryFooter />
    </div>
  )
}

/* ---------------- 5. STREAMING_UI ---------------- */

function StreamingVariant({ watchlist }: { watchlist: OgWatchlistData }) {
  const accent = normalizeAccent(watchlist.accentColor)
  const hero = watchlist.items[0] ?? null
  const rail = watchlist.items.slice(1, 5)
  const heroBg = hero ? posterUrl(hero.backdropPath ?? hero.posterPath, 'w780') : null
  const RAIL_W = 223

  return (
    <div
      style={{
        position: 'relative',
        width: CANVAS_W,
        height: CANVAS_H,
        display: 'flex',
        overflow: 'hidden',
        backgroundImage: accentStoryGradient(accent),
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {heroBg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={heroBg}
          alt=""
          width={CANVAS_W}
          height={CANVAS_H}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: CANVAS_W,
            height: CANVAS_H,
            objectFit: 'cover',
            opacity: 0.25,
          }}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: CANVAS_W,
          height: CANVAS_H,
          backgroundImage: 'linear-gradient(to bottom, rgba(10,10,15,0.45), rgba(10,10,15,0.15) 40%, rgba(10,10,15,0.9))',
        }}
      />
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          width: CANVAS_W,
          height: CANVAS_H,
          padding: 64,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', color: accent, fontSize: 24, letterSpacing: 3, fontWeight: 900 }}>
            BINGEWISE
          </div>
          <div style={{ display: 'flex', color: 'rgba(255,255,255,0.6)', fontSize: 20, fontWeight: 700 }}>
            MY LIST
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            flexGrow: 1,
            width: '100%',
          }}
        >
          {hero ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: 520,
              }}
            >
              <div style={{ position: 'relative', display: 'flex', width: 520 }}>
                <PosterCell item={hero} width={520} radius={16} />
                <div
                  style={{
                    position: 'absolute',
                    left: -8,
                    top: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    backgroundColor: accent,
                    borderRadius: 4,
                    padding: '6px 12px',
                  }}
                >
                  <div style={{ display: 'flex', color: '#FFFFFF', fontSize: 12, fontWeight: 900 }}>TOP</div>
                  <div style={{ display: 'flex', color: '#FFFFFF', fontSize: 24, fontWeight: 900 }}>10</div>
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 32,
                  gap: 16,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: '#FFFFFF',
                    borderRadius: 8,
                    padding: '16px 48px',
                  }}
                >
                  <svg width="14" height="16" viewBox="0 0 14 16" style={{ marginRight: 12 }}>
                    <polygon points="0,0 14,8 0,16" fill="#000000" />
                  </svg>
                  <div style={{ display: 'flex', color: '#000000', fontSize: 24, fontWeight: 700 }}>Play</div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    borderRadius: 8,
                    padding: '16px 48px',
                  }}
                >
                  <div style={{ display: 'flex', color: '#FFFFFF', fontSize: 24, fontWeight: 700 }}>+ Save</div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', color: '#FFFFFF', fontSize: 52, fontWeight: 900, textAlign: 'center' }}>
              {truncate(watchlist.name, 40)}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
          <div style={{ display: 'flex', color: '#FFFFFF', fontSize: 32, fontWeight: 700 }}>
            {truncate(`Trending in ${watchlist.name}`, 36)}
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              gap: 20,
              marginTop: 24,
              width: '100%',
            }}
          >
            {rail.map((item, i) => (
              <PosterCell key={i} item={item} width={RAIL_W} radius={8} />
            ))}
            {Array.from({ length: 4 - rail.length }).map((_, i) => (
              <div key={`spacer-${i}`} style={{ width: RAIL_W, height: RAIL_W * 1.5 }} />
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 56, width: '100%' }}>
          <StoryFooter />
        </div>
      </div>
    </div>
  )
}

/* ---------------- 6. SPOTLIGHT (Pro) ---------------- */

/**
 * Pro variant: one hero poster with an editorial mini-row underneath.
 * Deliberately poster-led like the mobile cards, not a data panel.
 */
function SpotlightVariant({ watchlist }: { watchlist: OgWatchlistData }) {
  const accent = normalizeAccent(watchlist.accentColor)
  const hero = watchlist.items[0]
  const rest = watchlist.items.slice(1, 4)
  return (
    <FramedRoot watchlist={watchlist} accent={accent}>
      {!hero ? (
        <EmptyPosterArea watchlist={watchlist} accent={accent} />
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 34,
          }}
        >
          <div
            style={{
              display: 'flex',
              padding: 12,
              backgroundColor: '#FFFFFF',
              borderRadius: 12,
              transform: 'rotate(-2deg)',
            }}
          >
            <PosterCell item={hero} width={430} radius={6} />
          </div>
          {rest.length > 0 && (
            <div style={{ display: 'flex', gap: 18 }}>
              {rest.map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    padding: 6,
                    backgroundColor: '#FFFFFF',
                    borderRadius: 8,
                    transform: `rotate(${(i - 1) * 3}deg)`,
                  }}
                >
                  <PosterCell item={item} width={170} radius={4} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </FramedRoot>
  )
}

/* ---------------- Root ---------------- */

export function WatchlistStoryCard({
  watchlist,
  variant,
  preview = false,
}: {
  watchlist: OgWatchlistData
  variant: StoryVariantId
  preview?: boolean
}) {
  const card = (() => {
    switch (variant) {
      case 'polaroid':
        return <PolaroidScatterVariant watchlist={watchlist} />
      case 'fan':
        return <FanVariant watchlist={watchlist} />
      case 'filmstrip':
        return <FilmStripVariant watchlist={watchlist} />
      case 'streaming':
        return <StreamingVariant watchlist={watchlist} />
      case 'spotlight':
        return <SpotlightVariant watchlist={watchlist} />
      case 'collage':
      default:
        return <CollageVariant watchlist={watchlist} />
    }
  })()

  if (!preview) return card

  // Free preview of a Pro variant: fully rendered but visibly watermarked,
  // and the client never offers download/share for it.
  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        width: CANVAS_W,
        height: CANVAS_H,
      }}
    >
      {card}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            transform: 'rotate(-24deg)',
            fontSize: 92,
            fontWeight: 900,
            letterSpacing: 12,
            color: 'rgba(255,255,255,0.22)',
          }}
        >
          PREVIEW
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 44,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            backgroundColor: 'rgba(0,0,0,0.55)',
            borderRadius: 999,
            padding: '10px 26px',
            color: '#FFFFFF',
            fontSize: 24,
            fontWeight: 700,
          }}
        >
          BingeWise Pro preview
        </div>
      </div>
    </div>
  )
}
