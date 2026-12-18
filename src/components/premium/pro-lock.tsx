"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useEntitlement } from "@/hooks/use-entitlement";
import { cn } from "@/lib/utils";

/** Inline "Pro" chip used to label a locked control. */
export function ProLock({
  label = "Pro",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <Link
      href="/pricing"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground",
        className
      )}
    >
      <Lock className="h-3 w-3" />
      {label}
    </Link>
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
