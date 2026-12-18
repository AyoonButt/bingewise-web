"use client";

import { useState, DragEvent, PointerEvent, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, Move, Loader2, Trash2, X } from "lucide-react";
import { tmdbImage } from "@/lib/tmdb";
import { cn } from "@/lib/utils";
import type { WatchlistItem } from "@/types/watchlist";
import type { TitleTrackingDto } from "@/types/title-tracking";
import { TrackingEntryBadges } from "@/components/tracking/TrackingBadges";

/** Drag-and-drop wiring for a card in reorder mode. */
export interface WatchlistCardReorder {
  rank: number;
  dragging: boolean;
  dragOver: boolean;
  onDragStart: (e: DragEvent<HTMLElement>) => void;
  onDragOver: (e: DragEvent<HTMLDivElement>) => void;
  onDrop: (e: DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
  /** Touch/pointer-based reorder handlers */
  onPointerDown?: (e: PointerEvent) => void;
  isTouchDragging?: boolean;
  touchDragOffset?: { x: number; y: number };
}

interface WatchlistItemCardProps {
  item: WatchlistItem;
  isOwner?: boolean;
  canRemove?: boolean;
  onRemove: (itemId: number) => Promise<void> | void;
  trackingEntry?: TitleTrackingDto | null;
  /** When present the card renders in reorder mode: draggable + move controls. */
  reorder?: WatchlistCardReorder;
  /** When present the card renders in selection mode (bulk edit). */
  selection?: { selected: boolean; onToggle: () => void };
}

export function WatchlistItemCard({
  item,
  isOwner,
  canRemove,
  onRemove,
  trackingEntry,
  reorder,
  selection,
}: WatchlistItemCardProps) {
  const [confirming, setConfirming] = useState(false);
  const [removing, setRemoving] = useState(false);
  const allowRemove =
    (canRemove ?? isOwner ?? false) && !reorder && !selection;

  const handleRemove = async () => {
    setRemoving(true);
    try {
      await onRemove(item.id);
    } finally {
      setRemoving(false);
      setConfirming(false);
    }
  };

  return (
    <>
      <div
        className={cn(
          "relative group",
          reorder?.dragging && "opacity-40",
          reorder?.dragOver && "ring-2 ring-primary ring-inset rounded-xl",
          reorder?.isTouchDragging && "opacity-40 z-10",
          selection?.selected && "ring-2 ring-primary ring-inset rounded-xl"
        )}
        onDragOver={reorder?.onDragOver}
        onDrop={reorder?.onDrop}
        onPointerDown={reorder?.onPointerDown}
        style={
          reorder?.isTouchDragging && reorder?.touchDragOffset
            ? { transform: `translateY(${reorder.touchDragOffset.y}px)`, zIndex: 50 }
            : undefined
        }
      >
        <Link
          href={`/post/${item.tmdbId}?type=${item.mediaType}`}
          className={cn("block", reorder && "cursor-grab active:cursor-grabbing")}
          draggable={!!reorder}
          onDragStart={reorder?.onDragStart}
          onDragEnd={reorder?.onDragEnd}
          onClick={
            selection
              ? (event) => {
                  event.preventDefault();
                  selection.onToggle();
                }
              : undefined
          }
        >
          <div className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-md bg-muted">
            {item.posterPath ? (
              <Image
                src={tmdbImage(item.posterPath, "w342")}
                alt={item.title}
                fill
                draggable={false}
                className="object-cover group-hover:scale-105 transition-transform"
                sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm p-2 text-center">
                {item.title}
              </div>
            )}
            {selection && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-2 left-2 flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors",
                  selection.selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-white/80 bg-black/50 text-transparent"
                )}
              >
                <Check className="h-4 w-4" />
              </span>
            )}
            {reorder && (
              <span
                draggable={true}
                onDragStart={reorder?.onDragStart}
                onDragEnd={reorder?.onDragEnd}
                className="absolute top-2 left-2 flex items-center gap-0.5 h-6 px-1.5 rounded-full bg-black/70 text-white text-xs font-semibold cursor-grab active:cursor-grabbing select-none touch-none"
                role="button"
                tabIndex={0}
                aria-label="Drag to reorder"
              >
                <Move className="h-3.5 w-3.5" aria-hidden />
                #{reorder.rank}
              </span>
            )}
          </div>
          <p className="mt-2 text-sm font-medium truncate">{item.title}</p>
          <p className="text-xs text-muted-foreground">
            {item.releaseYear ?? ""}
          </p>
          <TrackingEntryBadges entry={trackingEntry} className="mt-1" />
        </Link>
        {allowRemove && (
          <button
            onClick={() => setConfirming(true)}
            aria-label={`Remove ${item.title}`}
            className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {confirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 animate-in fade-in duration-200"
            onClick={() => !removing && setConfirming(false)}
          />
          <div className="relative w-full max-w-sm bg-background border border-border rounded-2xl p-5 space-y-4 animate-in fade-in zoom-in duration-200">
            <h3 className="font-semibold">Remove from watchlist?</h3>
            <p className="text-sm text-muted-foreground">
              &ldquo;{item.title}&rdquo; will be removed from this list.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirming(false)}
                disabled={removing}
                className="btn-outline flex-1 h-10"
              >
                Cancel
              </button>
              <button
                onClick={handleRemove}
                disabled={removing}
                className="flex-1 h-10 rounded-xl bg-destructive text-destructive-foreground text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {removing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
