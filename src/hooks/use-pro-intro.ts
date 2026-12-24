"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useEntitlement } from "@/hooks/use-entitlement";

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_AGE_DAYS = 7;
const COOLDOWN_DAYS = 30;

/**
 * One honest Pro introduction after the user has had time to get value.
 * Day-7 gate, once per session, 30-day cooldown after dismissal.
 */
export function useProIntro() {
  const user = useAuthStore((s) => s.user);
  const authStatus = useAuthStore((s) => s.authStatus);
  const { isPro } = useEntitlement();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!user || isPro || authStatus !== "authenticated") {
      setVisible(false);
      return;
    }
    const createdAt = new Date(user.createdAt).getTime();
    if (
      !Number.isFinite(createdAt) ||
      Date.now() - createdAt < MIN_AGE_DAYS * DAY_MS
    ) {
      setVisible(false);
      return;
    }
    const key = `bingewise-pro-intro-${user.userId}`;
    const dismissedAt = Number(window.localStorage.getItem(key) ?? 0);
    if (
      Number.isFinite(dismissedAt) &&
      dismissedAt > 0 &&
      Date.now() - dismissedAt < COOLDOWN_DAYS * DAY_MS
    ) {
      setVisible(false);
      return;
    }
    if (window.sessionStorage.getItem(key) === "shown") {
      setVisible(false);
      return;
    }
    window.sessionStorage.setItem(key, "shown");
    setVisible(true);
  }, [user, isPro, authStatus]);

  const dismiss = useCallback(() => {
    if (user) {
      window.localStorage.setItem(
        `bingewise-pro-intro-${user.userId}`,
        String(Date.now())
      );
    }
    setVisible(false);
  }, [user]);

  return { visible, dismiss };
}
