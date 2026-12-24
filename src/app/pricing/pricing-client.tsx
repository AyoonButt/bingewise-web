"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, Sparkles } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { analytics } from "@/lib/analytics";
import { useAuthStore } from "@/stores/auth-store";
import { useEntitlement } from "@/hooks/use-entitlement";
import { createCheckoutSession } from "@/lib/billing";
import { ProBadge } from "@/components/premium/pro-badge";
import { UpgradeSheet } from "@/components/premium/upgrade-sheet";
import {
  PREMIUM_ENABLED,
  PRO_ANNUAL_PRICE,
  PRO_ANNUAL_SAVINGS,
  PRO_MONTHLY_PRICE,
} from "@/lib/premium";

const FREE_FEATURES = [
  "Personalized discovery and recommendations",
  "Unlimited watchlists, collaboration and cloning",
  "Track want / watching / watched with ratings and notes",
  "Release, season and streaming alerts for tracked titles",
  "Story cards in all current styles",
];

const PRO_FEATURES = [
  "Everything in Free, with no ads",
  "Stats dashboard, yearly recap and saved filters",
  "Up to 3 content languages in your feed",
  "Alert controls: calendar feed and provider filters",
  "List themes, folders, pinned lists and bulk edit",
  "HD story cards, premium themes and stats cards",
  "Custom profile photo, theme and Pro badge",
  "Early access to new features",
];

const FAQ = [
  {
    q: "What stays free?",
    a: "Everything you use to find, save and follow what you watch: discovery, recommendations, watchlists, tracking, alerts for tracked titles, and sharing. Pro adds power tools and removes ads.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Subscriptions are managed by the store you bought them from (Apple, Google or the web) and can be cancelled there. You keep Pro until the end of the paid period.",
  },
  {
    q: "Do you sell my data?",
    a: "No. We do not sell personal data, and we never resell raw TMDB metadata. See the Privacy Policy for what is stored and why.",
  },
  {
    q: "Which platforms are supported?",
    a: "Web, iOS and Android. One account keeps Pro across all of them.",
  },
];

export function PricingClient() {
  const [annual, setAnnual] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [banner, setBanner] = useState<"success" | "cancel" | null>(null);
  const user = useAuthStore((s) => s.user);
  const { isPro } = useEntitlement();
  const queryClient = useQueryClient();

  const price = annual ? PRO_ANNUAL_PRICE : PRO_MONTHLY_PRICE;
  const period = annual ? "/year" : "/month";

  // Stripe redirects back here; the entitlement flips when its webhook lands,
  // so refetch rather than assuming the purchase is already reflected.
  useEffect(() => {
    const checkout = new URLSearchParams(window.location.search).get("checkout");
    if (checkout !== "success" && checkout !== "cancel") return;
    setBanner(checkout);
    if (checkout === "success") {
      // The actual interval is decided on Stripe; the return only confirms it.
      analytics.logPurchaseCompleted("return");
      void queryClient.invalidateQueries({ queryKey: ["entitlement"] });
    }
  }, [queryClient]);

  const handleCheckout = async (interval: "month" | "year") => {
    const url = await createCheckoutSession(interval);
    window.location.href = url;
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-10 px-4 py-10">
      <div className="space-y-4 text-center">
        <Link
          href="/feed"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to BingeWise
        </Link>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Find what to watch.
          <br />
          <span className="brand-gradient-text">Keep what you love.</span>
        </h1>
        <p className="mx-auto max-w-xl text-muted-foreground">
          Everything core is free. Pro adds power tools and removes ads.
        </p>
        {user && isPro && (
          <div className="flex justify-center">
            <ProBadge />
          </div>
        )}
      </div>

      {banner && (
        <div
          className={`rounded-xl border p-3 text-center text-sm ${
            banner === "success"
              ? "border-primary/20 bg-primary/10 text-primary"
              : "border-border bg-muted/30 text-muted-foreground"
          }`}
        >
          {banner === "success"
            ? "Payment received. Pro unlocks as soon as the store confirms it (usually a few seconds)."
            : "Checkout canceled - you're still on Free."}
        </div>
      )}

      <div className="flex justify-center">
        <div className="inline-flex items-center rounded-full border border-border p-1 text-sm">
          <button
            onClick={() => setAnnual(false)}
            className={`rounded-full px-4 py-1.5 transition-colors ${
              !annual ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setAnnual(true)}
            className={`rounded-full px-4 py-1.5 transition-colors ${
              annual ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            Annual · save {PRO_ANNUAL_SAVINGS}
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card space-y-5 p-6">
          <div>
            <h2 className="text-lg font-semibold">Free</h2>
            <p className="text-sm text-muted-foreground">The whole core loop.</p>
          </div>
          <p className="text-3xl font-bold">
            $0
            <span className="text-base font-normal text-muted-foreground"> forever</span>
          </p>
          <ul className="space-y-2">
            {FREE_FEATURES.map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                {feature}
              </li>
            ))}
          </ul>
          <Link
            href="/feed"
            className="flex h-11 w-full items-center justify-center rounded-xl border border-border text-sm font-semibold hover:bg-muted/50"
          >
            Continue free
          </Link>
        </div>

        <div className="card relative space-y-5 border-primary/30 p-6">
          <span className="absolute right-4 top-4 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
            Recommended
          </span>
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              Pro <Sparkles className="h-4 w-4 text-primary" />
            </h2>
            <p className="text-sm text-muted-foreground">Power tools, zero ads.</p>
          </div>
          <p className="text-3xl font-bold">
            {price}
            <span className="text-base font-normal text-muted-foreground">{period}</span>
          </p>
          <ul className="space-y-2">
            {PRO_FEATURES.map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                {feature}
              </li>
            ))}
          </ul>
          {isPro ? (
            <div className="flex h-11 w-full items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-sm font-semibold text-primary">
              You&apos;re Pro
            </div>
          ) : (
            <button
              onClick={() => setSheetOpen(true)}
              className="btn-primary h-11 w-full"
            >
              {user ? "Start Pro" : "Get started"}
            </button>
          )}
          {!PREMIUM_ENABLED && (
            <p className="text-center text-xs text-muted-foreground">
              Pro checkout opens soon.
            </p>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">Questions</h2>
        <div className="card divide-y divide-border">
          {FAQ.map((item) => (
            <details key={item.q} className="group p-4">
              <summary className="cursor-pointer list-none text-sm font-medium">
                {item.q}
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </div>

      <UpgradeSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        source="pricing"
        onCheckout={handleCheckout}
      />
    </div>
  );
}
