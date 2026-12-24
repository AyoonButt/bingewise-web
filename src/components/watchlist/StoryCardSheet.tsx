"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Link2, Loader2, Lock, Share2, X } from "lucide-react";
import { analytics } from "@/lib/analytics";
import { useEntitlement } from "@/hooks/use-entitlement";
import { openUpgradeSheet } from "@/stores/upgrade-sheet-store";
import {
  STORY_VARIANT_OPTIONS,
  isPremiumStoryVariant,
  type StoryVariantId,
} from "@/lib/og/watchlist";
import { watchlistPath } from "@/lib/watchlist-slug";
import { cn } from "@/lib/utils";

const PRO_THEME_NOTICE = "This theme is part of Pro";

interface StoryCardSheetProps {
  watchlistId: number;
  watchlistName: string;
  onClose: () => void;
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "watchlist"
  );
}

/**
 * Story-card share sheet (web). The card itself is rendered server-side by
 * /api/og/watchlist/[id]/story — this sheet only previews it and offers
 * download / share-file (where supported) / copy-link actions.
 */
export function StoryCardSheet({
  watchlistId,
  watchlistName,
  onClose,
}: StoryCardSheetProps) {
  const [variant, setVariant] = useState<StoryVariantId>("polaroid");
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [canShareFiles, setCanShareFiles] = useState(false);
  const { isPro } = useEntitlement();

  const premium = isPremiumStoryVariant(variant);
  const lockedPreview = premium && !isPro;
  // The v=2 suffix only exists to avoid old cached free renders of the same
  // premium URL; the route itself enforces entitlement from the cookie. A
  // locked free viewer gets the watermarked preview render.
  const cardPath = `/api/og/watchlist/${watchlistId}/story?variant=${variant}${
    premium ? `&premium=1&v=2${lockedPreview ? "&preview=1" : ""}` : ""
  }`;
  const cardUrl = `${window.location.origin}${cardPath}`;
  const watchlistUrl = `${window.location.origin}${watchlistPath(watchlistId, watchlistName)}`;
  const fileName = `${slugify(watchlistName)}-story-${variant}.png`;

  useEffect(() => {
    analytics.logStoryCardImpression(watchlistId);
    try {
      const probe = new File(["x"], "x.png", { type: "image/png" });
      setCanShareFiles(
        typeof navigator.canShare === "function" &&
          navigator.canShare({ files: [probe] })
      );
    } catch {
      setCanShareFiles(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectVariant = (next: StoryVariantId) => {
    if (next === variant) return;
    setVariant(next);
    setLoaded(false);
    setNotice(
      isPremiumStoryVariant(next) && !isPro ? PRO_THEME_NOTICE : null
    );
    analytics.logStoryCardVariantSelected(watchlistId, next);
  };

  const fetchCardBlob = async (): Promise<Blob> => {
    const res = await fetch(cardPath);
    if (!res.ok) throw new Error(`Story card failed: ${res.status}`);
    return res.blob();
  };

  const handleDownload = async () => {
    if (lockedPreview) {
      setNotice(PRO_THEME_NOTICE);
      openUpgradeSheet("story-cards", "story-sheet");
      return;
    }
    try {
      const blob = await fetchCardBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      analytics.logStoryCardDownloaded(watchlistId, variant);
      setNotice("Downloaded");
    } catch {
      setNotice("Couldn't download the card — try again");
    }
  };

  const handleShareFile = async () => {
    if (lockedPreview) {
      setNotice(PRO_THEME_NOTICE);
      openUpgradeSheet("story-cards", "story-sheet");
      return;
    }
    try {
      const blob = await fetchCardBlob();
      const file = new File([blob], fileName, { type: "image/png" });
      await navigator.share({ files: [file], title: watchlistName });
      analytics.logStoryCardShared(watchlistId, variant, "file_share");
    } catch (err) {
      // AbortError = user dismissed the sheet; anything else (desktop
      // browsers that advertise canShare but can't share files) falls
      // back to downloading so the button never dead-ends.
      if (err instanceof DOMException && err.name === "AbortError") return;
      handleDownload();
    }
  };

  const handleCopy = async (text: string, method: string) => {
    try {
      await navigator.clipboard.writeText(text);
      analytics.logStoryCardShared(watchlistId, variant, method);
      setNotice("Link copied");
    } catch {
      setNotice("Couldn't copy — long-press the link instead");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Share your watchlist story"
    >
      <div
        className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-t-3xl border border-border bg-card p-4 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Share your watchlist story</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-muted-foreground hover:bg-accent"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative mx-auto aspect-[9/16] w-auto max-w-full overflow-hidden rounded-xl bg-muted" style={{ height: "min(46vh, 560px)" }}>
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cardPath}
            alt={`Story card for ${watchlistName}`}
            className="h-full w-full object-contain"
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
          />
        </div>

        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {STORY_VARIANT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => selectVariant(option.value)}
              className={cn(
                "inline-flex h-8 items-center gap-1 rounded-full px-3 text-xs font-semibold transition-colors",
                variant === option.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-accent text-muted-foreground hover:text-foreground"
              )}
            >
              {option.premium && !isPro && <Lock className="h-3 w-3" />}
              {option.label}
            </button>
          ))}
        </div>

        <p className="mt-2 h-5 text-center text-sm text-primary">
          {notice ?? ""}
          {notice === PRO_THEME_NOTICE && (
            <Link href="/pricing" className="ml-1 underline">
              See Pro
            </Link>
          )}
        </p>

        <div className="space-y-2">
          <button
            type="button"
            onClick={handleDownload}
            className="btn-primary flex h-11 w-full items-center justify-center gap-2 text-sm font-semibold"
          >
            <Download className="h-4 w-4" />
            {lockedPreview ? "Download with Pro" : "Download PNG"}
          </button>
          {canShareFiles && (
            <button
              type="button"
              onClick={handleShareFile}
              className="btn-outline flex h-11 w-full items-center justify-center gap-2 text-sm"
            >
              <Share2 className="h-4 w-4" />
              Share image
            </button>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleCopy(cardUrl, "copy_card_link")}
              className="btn-outline flex h-10 flex-1 items-center justify-center gap-2 text-sm"
            >
              <Link2 className="h-4 w-4" />
              Card link
            </button>
            <button
              type="button"
              onClick={() => handleCopy(watchlistUrl, "copy_watchlist_link")}
              className="btn-outline flex h-10 flex-1 items-center justify-center gap-2 text-sm"
            >
              <Link2 className="h-4 w-4" />
              Watchlist link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
