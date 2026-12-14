import React from 'react'
import { accentStoryGradient, normalizeAccent, type OgWatchlistData, type OgWatchlistItem } from './watchlist'
import { polaroidLayout, scatterPolaroid } from './polaroid-layout'

export { MIN_POLAROID_WIDTH, polaroidLayout, scatterPolaroid } from './polaroid-layout'

/* eslint-disable @next/next/no-img-element -- Satori renders this component to a PNG; next/image is unsupported */

export type { OgWatchlistData, OgWatchlistItem } from './watchlist'

const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p'

export function posterUrl(path: string | null, size = 'w500'): string | null {
  return path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null
}

// scatterPolaroid / polaroidLayout / MIN_POLAROID_WIDTH live in
// ./polaroid-layout (pure math, unit-verified) and are re-exported above for
// existing importers.

export function Polaroid({
  item,
  layout,
  posterSize = 'w500'
}: {
  item: OgWatchlistItem
  layout: ReturnType<typeof polaroidLayout>
  posterSize?: string
}) {
  const src = posterUrl(item.posterPath, posterSize)
  return (
    <div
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
        transform: `rotate(${layout.rotation}deg)`
      }}
    >
      {src ? (
        <img
          src={src}
          alt={item.title}
          width={layout.imageW}
          height={layout.imageH}
          style={{ borderRadius: 4, objectFit: 'cover' }}
        />
      ) : (
        <div
          style={{
            width: layout.imageW,
            height: layout.imageH,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            backgroundColor: '#E7E7EE',
            borderRadius: 4
          }}
        >
          <div style={{ fontSize: 14, lineHeight: 1.3, color: '#6B7280', fontWeight: 500, padding: 8, textAlign: 'center' }}>
            {item.title || 'No poster'}
          </div>
        </div>
      )}
    </div>
  )
}

export function OgPolaroidCard({ watchlist }: { watchlist: OgWatchlistData }) {
  const accent = normalizeAccent(watchlist.accentColor)
  const count = watchlist.items.length
  const regionW = 660
  const regionH = 470

  const leftPanel = (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 18,
        paddingLeft: 56,
        paddingRight: 8
      }}
    >
      <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 20, letterSpacing: 8, fontWeight: 700 }}>
        BINGEWISE
      </div>
      <div style={{ color: '#FFFFFF', fontSize: 54, lineHeight: 1.08, fontWeight: 900 }}>
        {watchlist.name}
      </div>
      {watchlist.description ? (
        <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 20, lineHeight: 1.35 }}>
          {watchlist.description}
        </div>
      ) : null}
      <div
        style={{
          alignSelf: 'flex-start',
          borderRadius: 999,
          backgroundColor: `${accent}D9`,
          padding: '10px 24px',
          color: '#FFFFFF',
          fontSize: 16,
          letterSpacing: 3,
          fontWeight: 700,
          marginTop: 6
        }}
      >
        {`${watchlist.itemCount} TITLES`}
      </div>
      <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16, fontWeight: 500, marginTop: 6 }}>
        Check out this watchlist on BingeWise
      </div>
    </div>
  )

  const scatter =
    count === 0 ? null : (
      <div
        style={{
          position: 'relative',
          display: 'flex',
          width: regionW,
          height: regionH,
          alignSelf: 'center',
          marginRight: 40
        }}
      >
        {watchlist.items.slice(0, 12).map((item, i) => (
          <Polaroid
            key={i}
            item={item}
            layout={polaroidLayout(watchlist.id, i, count, regionW, regionH)}
          />
        ))}
      </div>
    )

  return (
    <div
      style={{
        width: 1200,
        height: 630,
        display: 'flex',
        overflow: 'hidden',
        backgroundImage: accentStoryGradient(accent),
        fontFamily: 'Inter, sans-serif'
      }}
    >
      {leftPanel}
      {scatter}
    </div>
  )
}