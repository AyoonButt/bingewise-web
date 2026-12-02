"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle, LogIn } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Settings screens must never render as a blank page or as silent defaults.
 * These three states cover everything a settings page can be in before it has
 * trustworthy data: session still restoring, signed out, or the load failed.
 */

export function SettingsLoadError({
  message = "We couldn't load your saved settings.",
  onRetry,
  compact = false,
}: {
  message?: string;
  onRetry: () => void;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-center space-y-2">
        <p className="text-sm text-destructive">{message}</p>
        <button
          onClick={onRetry}
          className="btn-outline h-9 px-4 text-sm mx-auto inline-flex"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="card p-6 space-y-4 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10">
        <AlertTriangle className="h-6 w-6 text-destructive" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">{message}</p>
        <p className="text-xs text-muted-foreground">
          Your saved values are still on your account — this is a loading
          problem, not lost data.
        </p>
      </div>
      <button onClick={onRetry} className="btn-outline h-10 px-6 mx-auto inline-flex">
        Try again
      </button>
    </div>
  );
}

export function SettingsSignInRequired() {
  const pathname = usePathname();
  const from = encodeURIComponent(pathname || "/settings");

  return (
    <div className="card p-6 space-y-4 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
        <LogIn className="h-6 w-6 text-primary" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">Sign in to see your settings</p>
        <p className="text-xs text-muted-foreground">
          Your saved preferences live on your account, not on this device.
        </p>
      </div>
      <Link
        href={`/auth/login?from=${from}`}
        className="btn-primary h-10 px-6 mx-auto inline-flex"
      >
        Sign in
      </Link>
    </div>
  );
}

export function SettingsRestoringSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading settings">
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-8 rounded-lg" />
        <Skeleton className="h-6 w-40" />
      </div>
      <div className="card p-6 space-y-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
