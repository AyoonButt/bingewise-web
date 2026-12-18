"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Sparkles, X } from "lucide-react";
import { useEntitlement } from "@/hooks/use-entitlement";
import { useAuthStore } from "@/stores/auth-store";
import {
  PREMIUM_ENABLED,
  PRO_ANNUAL_PRICE,
  PRO_ANNUAL_SAVINGS,
  PRO_MONTHLY_PRICE,
} from "@/lib/premium";

const BENEFITS = [
  "Ad-free on web and mobile",
  "Full stats, yearly recap and saved filters",
  "Up to 3 content languages in your feed",
  "Alert controls: calendar feed and provider filters",
  "HD story cards, premium themes and list tools",
  "Custom profile photo, theme and Pro badge",
];

/**
 * The single upgrade surface. It never starts a purchase on its own: callers
 * pass `onCheckout` once billing is wired, and the sheet stays informational
 * while NEXT_PUBLIC_PREMIUM is off.
 */
export function UpgradeSheet({
  open,
  onClose,
  title = "Go Pro",
  description = "Power tools for people who live in the app. Everything core stays free.",
  onCheckout,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  onCheckout?: (interval: "month" | "year") => Promise<void>;
}) {
  const user = useAuthStore((s) => s.user);
  const { isPro } = useEntitlement();
  const [busy, setBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  const handleCheckout = async (interval: "month" | "year") => {
    if (!onCheckout) return;
    setBusy(true);
    setCheckoutError("");
    try {
      await onCheckout(interval);
    } catch (error) {
      setCheckoutError(
        error instanceof Error ? error.message : "Could not start checkout"
      );
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="card w-full max-w-md space-y-5 p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight">
              <Sparkles className="h-5 w-5 text-primary" />
              {title}
            </h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-medium">Annual</span>
            <span className="text-sm">
              <span className="text-lg font-bold">{PRO_ANNUAL_PRICE}</span>
              <span className="text-muted-foreground">/year</span>
              <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                save {PRO_ANNUAL_SAVINGS}
              </span>
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-border pt-2">
            <span className="text-sm font-medium">Monthly</span>
            <span className="text-sm">
              <span className="text-lg font-bold">{PRO_MONTHLY_PRICE}</span>
              <span className="text-muted-foreground">/month</span>
            </span>
          </div>
        </div>

        <ul className="space-y-2">
          {BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-start gap-2 text-sm">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {benefit}
            </li>
          ))}
        </ul>

        {!user ? (
          <Link
            href="/auth/register"
            className="btn-primary flex h-11 w-full items-center justify-center"
          >
            Create an account
          </Link>
        ) : isPro ? (
          <div className="rounded-xl border border-primary/20 bg-primary/10 p-3 text-center text-sm font-medium text-primary">
            You&apos;re already Pro.
          </div>
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              disabled={!PREMIUM_ENABLED || !onCheckout || busy}
              onClick={() => void handleCheckout("year")}
              className="btn-primary flex h-11 w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {PREMIUM_ENABLED && onCheckout
                ? `Continue · ${PRO_ANNUAL_PRICE}/year`
                : "Pro checkout is coming soon"}
            </button>
            {PREMIUM_ENABLED && onCheckout && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleCheckout("month")}
                className="w-full text-center text-sm text-muted-foreground hover:text-foreground disabled:opacity-50"
              >
                or {PRO_MONTHLY_PRICE}/month
              </button>
            )}
            {checkoutError && (
              <p role="alert" className="text-center text-xs text-destructive">
                {checkoutError}
              </p>
            )}
            <p className="text-center text-xs text-muted-foreground">
              Cancel anytime. Your free features never go away.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
