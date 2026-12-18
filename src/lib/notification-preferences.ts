/**
 * Notification preferences are backend-stored (authoritative across devices via
 * `GET/PUT /api/users/{id}/notification-preferences`); this device keeps a local
 * master-flag copy only as an offline fallback. Web surfaces the master toggle
 * only — category-level suppression is managed on mobile.
 */
import { apiClient } from "@/lib/api-client";

export interface NotificationPreferences {
  userId: number;
  masterEnabled: boolean;
  repliesEnabled: boolean;
  releasesEnabled: boolean;
  sequelsEnabled: boolean;
  followRequestsEnabled: boolean;
  messagesEnabled: boolean;
  generalEnabled: boolean;
  subscriptionsEnabled: boolean;
  streamingEnabled: boolean;
  /** Days before a release for the "coming soon" alert (0..30). */
  alertLeadDays: number;
  /** Empty = every provider the user subscribes to. */
  streamingAlertProviderIds: number[];
  /** Release/streaming alerts: instant (default) or one daily summary. */
  digestMode: "instant" | "daily";
  digestHour: number;
  digestTimezone: string | null;
}

export function defaultNotificationPreferences(userId: number): NotificationPreferences {
  return {
    userId,
    masterEnabled: true,
    repliesEnabled: true,
    releasesEnabled: true,
    sequelsEnabled: true,
    followRequestsEnabled: true,
    messagesEnabled: true,
    generalEnabled: true,
    subscriptionsEnabled: true,
    streamingEnabled: true,
    alertLeadDays: 7,
    streamingAlertProviderIds: [],
    digestMode: "instant",
    digestHour: 18,
    digestTimezone: null,
  };
}

/** Full preferences from the backend (all categories — round-trip on save). */
export async function fetchNotificationPreferences(
  userId: number
): Promise<NotificationPreferences> {
  return apiClient<NotificationPreferences>(
    `/api/users/${userId}/notification-preferences`
  );
}

/** Full-DTO save so web's master toggle never resets mobile's category toggles. */
export async function saveNotificationPreferences(
  userId: number,
  preferences: NotificationPreferences
): Promise<void> {
  await apiClient(`/api/users/${userId}/notification-preferences`, {
    method: "PUT",
    body: JSON.stringify({ ...preferences, userId }),
  });
}

export interface LocalNotificationPreferences {
  masterEnabled: boolean;
}

export const DEFAULT_NOTIFICATION_PREFERENCES: LocalNotificationPreferences = {
  masterEnabled: true,
};

const STORAGE_KEY = "bingewise-notification-preferences";

type StoredPreferences = Record<string, LocalNotificationPreferences>;

function readStore(): StoredPreferences {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function readLocalNotificationPreferences(
  userId?: number
): LocalNotificationPreferences | null {
  if (!userId) return null;
  const stored = readStore()[String(userId)];
  if (!stored || typeof stored !== "object") return null;
  return { ...DEFAULT_NOTIFICATION_PREFERENCES, masterEnabled: !!stored.masterEnabled };
}

export function writeLocalNotificationPreferences(
  userId: number,
  preferences: LocalNotificationPreferences
): void {
  if (typeof window === "undefined") return;
  try {
    const store = readStore();
    store[String(userId)] = { masterEnabled: preferences.masterEnabled };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Preferences are best-effort local state; never fail onboarding for them.
  }
}
