"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing, Check, Loader2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import type { UserSubscriptionDto } from "@/types/provider";
import { useEntitlement } from "@/hooks/use-entitlement";
import { ProLock } from "@/components/premium/pro-lock";
import {
  defaultNotificationPreferences,
  fetchNotificationPreferences,
  saveNotificationPreferences,
  type NotificationPreferences,
} from "@/lib/notification-preferences";

const LEAD_OPTIONS = [0, 1, 3, 7, 14, 30];

/**
 * Pro alert controls that are live today: lead time for release alerts.
 * Provider-specific streaming alerts use the same stored DTO and are set from
 * Streaming Services; multi-region was dropped.
 */
export function AlertControlsCard() {
  const user = useAuthStore((s) => s.user);
  const { isPro } = useEntitlement();
  const [prefs, setPrefs] = useState<NotificationPreferences | null>(null);
  const [providers, setProviders] = useState<UserSubscriptionDto[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.userId) return;
    let cancelled = false;
    apiClient<UserSubscriptionDto[]>(
      `/api/providers/user/${user.userId}/subscriptions`
    )
      .then((subs) => {
        if (!cancelled) setProviders(subs ?? []);
      })
      .catch(() => {
        if (!cancelled) setProviders([]);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.userId]);

  useEffect(() => {
    if (!user?.userId) return;
    let cancelled = false;
    fetchNotificationPreferences(user.userId)
      .then((data) => {
        if (!cancelled) setPrefs(data);
      })
      .catch(() => {
        if (!cancelled) setPrefs(defaultNotificationPreferences(user.userId));
      });
    return () => {
      cancelled = true;
    };
  }, [user?.userId]);

  const save = async (next: NotificationPreferences) => {
    if (!user?.userId) return;
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await saveNotificationPreferences(user.userId, next);
      setPrefs(next);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const leadDays = prefs?.alertLeadDays ?? 7;

  /** Saves a patch and stamps the device timezone when daily digest is on. */
  const saveWith = (patch: Partial<NotificationPreferences>) => {
    if (!prefs) return;
    const next = { ...prefs, ...patch };
    if (next.digestMode === "daily") {
      next.digestTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    }
    void save(next);
  };

  const selectedProviderIds = prefs?.streamingAlertProviderIds ?? [];
  const alertsAllProviders = selectedProviderIds.length === 0;
  const isProviderAlerted = (providerId: number) =>
    alertsAllProviders || selectedProviderIds.includes(providerId);

  const toggleProvider = (providerId: number) => {
    if (!prefs) return;
    const allIds = providers.map((provider) => provider.providerId);
    const current = alertsAllProviders ? allIds : selectedProviderIds;
    const next = current.includes(providerId)
      ? current.filter((id) => id !== providerId)
      : [...current, providerId];
    // Empty means "all" in the backend; never let the user end at zero.
    if (next.length === 0) return;
    saveWith({
      streamingAlertProviderIds: next.length === allIds.length ? [] : next,
    });
  };

  return (
    <div className="card space-y-3 p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <BellRing className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">Alert controls</p>
            <p className="text-xs text-muted-foreground">
              When release alerts arrive
            </p>
          </div>
        </div>
        {!isPro && <ProLock feature="alerts" />}
      </div>

      <label className="flex items-center justify-between gap-3 text-sm">
        <span>Notify me before a release</span>
        <select
          value={leadDays}
          disabled={!isPro || saving || !prefs}
          onChange={(e) => saveWith({ alertLeadDays: Number(e.target.value) })}
          className="h-9 rounded-lg border border-border bg-transparent px-3 text-sm disabled:opacity-50"
        >
          {LEAD_OPTIONS.map((days) => (
            <option key={days} value={days}>
              {days === 0 ? "On release day" : `${days} day${days === 1 ? "" : "s"} before`}
            </option>
          ))}
        </select>
      </label>

      <label className="flex items-center justify-between gap-3 text-sm">
        <span>Delivery</span>
        <select
          value={prefs?.digestMode ?? "instant"}
          disabled={!isPro || saving || !prefs}
          onChange={(e) =>
            saveWith({ digestMode: e.target.value as "instant" | "daily" })
          }
          className="h-9 rounded-lg border border-border bg-transparent px-3 text-sm disabled:opacity-50"
        >
          <option value="instant">Instant</option>
          <option value="daily">Daily digest</option>
        </select>
      </label>

      {prefs?.digestMode === "daily" && (
        <label className="flex items-center justify-between gap-3 text-sm">
          <span>Digest time</span>
          <select
            value={prefs.digestHour}
            disabled={!isPro || saving}
            onChange={(e) => saveWith({ digestHour: Number(e.target.value) })}
            className="h-9 rounded-lg border border-border bg-transparent px-3 text-sm disabled:opacity-50"
          >
            {Array.from({ length: 24 }).map((_, hour) => (
              <option key={hour} value={hour}>
                {String(hour).padStart(2, "0")}:00
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="space-y-2">
        <p className="text-sm">Streaming alerts for</p>
        {providers.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Add streaming services first to choose which ones can alert you.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {providers.map((provider) => {
              const active = isProviderAlerted(provider.providerId);
              return (
                <button
                  key={provider.providerId}
                  type="button"
                  aria-pressed={active}
                  disabled={!isPro || saving || !prefs}
                  onClick={() => toggleProvider(provider.providerId)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors disabled:opacity-50",
                    active
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Bell className={cn("h-3 w-3", active && "fill-current")} />
                  {provider.providerName}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        Streaming alerts only use the services you selected, and stay in your
        account region. Digest time uses this device&apos;s time zone.
      </p>

      {saved && (
        <p className="flex items-center gap-1 text-xs text-primary">
          <Check className="h-3.5 w-3.5" /> Saved
        </p>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
      {saving && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
    </div>
  );
}
