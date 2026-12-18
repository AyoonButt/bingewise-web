"use client";

import { useState } from "react";
import Link from "next/link";
import { BarChart3, ChevronLeft, ChevronRight, Crown, Loader2, Sparkles } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useEntitlement } from "@/hooks/use-entitlement";
import { ProBadge } from "@/components/premium/pro-badge";
import { CalendarFeedCard } from "@/components/premium/calendar-feed-card";
import { AlertControlsCard } from "@/components/premium/alert-controls-card";
import { AdminAvatarModerationCard } from "@/components/premium/admin-avatar-moderation-card";
import { createPortalSession } from "@/lib/billing";
import { PREMIUM_ENABLED, PRO_ANNUAL_PRICE } from "@/lib/premium";
import {
  SettingsRestoringSkeleton,
  SettingsSignInRequired,
} from "@/components/settings/settings-states";

export default function ProSettingsPage() {
  const user = useAuthStore((s) => s.user);
  const authStatus = useAuthStore((s) => s.authStatus);
  const { snapshot, isPro, isLoading } = useEntitlement();
  const [portalBusy, setPortalBusy] = useState(false);
  const [portalError, setPortalError] = useState("");

  const handlePortal = async () => {
    setPortalBusy(true);
    setPortalError("");
    try {
      const url = await createPortalSession(window.location.href);
      window.location.href = url;
    } catch (error) {
      setPortalError(
        error instanceof Error ? error.message : "Could not open billing portal"
      );
    } finally {
      setPortalBusy(false);
    }
  };

  const header = (
    <div className="flex items-center gap-2">
      <Link
        href="/settings"
        className="p-2 -ml-2 rounded-lg hover:bg-accent transition-colors"
      >
        <ChevronLeft className="h-5 w-5" />
      </Link>
      <h2 className="text-xl font-bold tracking-tight">BingeWise Pro</h2>
    </div>
  );

  if (authStatus === "restoring") return <SettingsRestoringSkeleton rows={2} />;
  if (!user) {
    return (
      <div className="space-y-6">
        {header}
        <SettingsSignInRequired />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      <div className="card space-y-4 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
            <Crown className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="flex items-center gap-2 font-semibold">
              {isPro ? "Pro" : "Free"}
              {isPro && <ProBadge />}
            </p>
            <p className="text-sm text-muted-foreground">
              {isPro
                ? snapshot?.expiresAt
                  ? `Renews or ends ${new Date(snapshot.expiresAt).toLocaleDateString()}`
                  : "Lifetime access"
                : "The core app is free. Pro adds power tools and removes ads."}
            </p>
          </div>
          {isLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
        </div>

        {!isPro && (
          <Link
            href="/pricing"
            className="btn-primary flex h-11 w-full items-center justify-center gap-2"
          >
            <Sparkles className="h-4 w-4" />
            See Pro · from {PRO_ANNUAL_PRICE}/year
          </Link>
        )}

        {isPro && (
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              Manage or cancel your subscription from the store you bought it
              from (Apple, Google, or the web billing portal).
            </p>
            {snapshot?.source === "stripe" && (
              <button
                onClick={() => void handlePortal()}
                disabled={portalBusy}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted/50 disabled:opacity-50"
              >
                {portalBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                Manage web subscription
              </button>
            )}
            {portalError && (
              <p role="alert" className="text-xs text-destructive">
                {portalError}
              </p>
            )}
            {snapshot?.source && (
              <p className="text-xs uppercase tracking-wide">
                Source: {snapshot.source}
              </p>
            )}
          </div>
        )}

        {!PREMIUM_ENABLED && !isPro && (
          <p className="text-center text-xs text-muted-foreground">
            Pro checkout opens soon.
          </p>
        )}
      </div>

      <Link
        href="/settings/pro/stats"
        className="card flex items-center justify-between gap-3 p-4 transition-colors hover:bg-accent/50"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <BarChart3 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">Stats &amp; insights</p>
            <p className="text-xs text-muted-foreground">
              Taste profile, ratings and activity
            </p>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      </Link>

      <CalendarFeedCard />

      <AlertControlsCard />

      <AdminAvatarModerationCard />

      <div className="card space-y-3 p-6 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">What Pro includes</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Ad-free on web and mobile</li>
          <li>Stats, yearly recap and saved filters</li>
          <li>Alert controls: calendar feed and provider filters</li>
          <li>List tools, HD story cards and profile customization</li>
          <li>Early access to new features</li>
        </ul>
      </div>
    </div>
  );
}
