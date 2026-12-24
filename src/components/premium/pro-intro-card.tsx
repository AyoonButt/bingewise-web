"use client";

import { useEffect } from "react";
import { Sparkles, X } from "lucide-react";
import { useProIntro } from "@/hooks/use-pro-intro";
import { analytics } from "@/lib/analytics";
import { openUpgradeSheet } from "@/stores/upgrade-sheet-store";

/**
 * Post-value introduction: appears once after a week (or not at all for Pro),
 * then respects a 30-day cooldown. A card, never a full-screen interstitial.
 */
export function ProIntroCard() {
  const { visible, dismiss } = useProIntro();

  useEffect(() => {
    if (visible) analytics.logProIntroViewed("feed-card");
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="card relative space-y-3 p-4">
      <button
        onClick={dismiss}
        aria-label="Dismiss"
        className="absolute right-2 top-2 rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
      <p className="flex items-center gap-2 pr-8 text-sm font-semibold">
        <Sparkles className="h-4 w-4 text-primary" />
        More from BingeWise
      </p>
      <p className="text-sm text-muted-foreground">
        Pro adds stats, alert controls, more feed languages and no ads - while
        everything you already use stays free.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => {
            dismiss();
            openUpgradeSheet("general", "intro-card");
          }}
          className="btn-primary h-9 px-4 text-sm"
        >
          See what Pro adds
        </button>
        <button
          onClick={dismiss}
          className="h-9 rounded-xl border border-border px-4 text-sm hover:bg-muted/50"
        >
          Not now
        </button>
      </div>
    </div>
  );
}
