"use client";

import { Lock } from "lucide-react";
import { useEntitlement } from "@/hooks/use-entitlement";
import { analytics } from "@/lib/analytics";
import { openUpgradeSheet } from "@/stores/upgrade-sheet-store";
import type { ProFeature } from "@/lib/pro-features";
import { cn } from "@/lib/utils";

/**
 * Inline "Pro" chip. It is a door, not a badge: tapping opens the global
 * upgrade sheet scoped to the feature the user just reached for.
 */
export function ProLock({
  label = "Pro",
  feature = "general",
  className,
}: {
  label?: string;
  feature?: ProFeature;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        analytics.logProLockTapped(feature);
        openUpgradeSheet(feature, "lock");
      }}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground",
        className
      )}
    >
      <Lock className="h-3 w-3" />
      {label}
    </button>
  );
}

/** Renders children only for Pro users (or a fallback while free). */
export function ProGate({
  children,
  fallback = null,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { isPro } = useEntitlement();
  return isPro ? <>{children}</> : <>{fallback}</>;
}
