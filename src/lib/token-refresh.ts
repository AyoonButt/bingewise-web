import type { AuthResponse } from "@/types/auth";
import type { UserDto } from "@/types/user";
import {
  SESSION_KEY,
  isDefinitiveRefreshFailure,
  isRetryableRefreshFailure,
} from "./session";

export type RefreshResult =
  | {
      status: "ok";
      user: UserDto | null;
      expiresIn: number | null;
    }
  | { status: "unauthorized" }
  | { status: "error" };

let refreshPromise: Promise<RefreshResult> | null = null;

export async function getRefreshResult(): Promise<RefreshResult> {
  return doRefresh();
}

async function doRefresh(): Promise<RefreshResult> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = doRefreshInner();
  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

function hasLocalSession(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return Boolean(window.localStorage.getItem(SESSION_KEY));
  } catch {
    return true;
  }
}

async function doRefreshInner(): Promise<RefreshResult> {
  if (!hasLocalSession()) {
    return { status: "unauthorized" };
  }

  const maxAttempts = 3;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const res = await fetch("/api/auth/refresh", { method: "POST" });
      if (res.ok) {
        const auth: AuthResponse = await res.json();
        const user = auth.user
          ? {
              userId: auth.user.id,
              name: auth.user.name || auth.user.username,
              username: auth.user.username,
              email: auth.user.email,
              ...(auth.user.language ? { language: auth.user.language } : {}),
              ...(auth.user.region ? { region: auth.user.region } : {}),
              isPrivate: false,
              needsSetup: auth.user.needsSetup ?? false,
              createdAt: new Date().toISOString(),
            }
          : null;
        return {
          status: "ok",
          user,
          expiresIn: auth.expiresIn,
        };
      }
      if (isDefinitiveRefreshFailure(res.status)) {
        return { status: "unauthorized" };
      }
      if (!isRetryableRefreshFailure(res.status)) {
        return { status: "error" };
      }
    } catch {
      // Network failure: retry with backoff and keep the local session.
    }

    if (attempt < maxAttempts - 1) {
      const delay = 1000 * Math.pow(2, attempt);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  return { status: "error" };
}

export async function forceLogout(): Promise<void> {
  // Dynamic import so the analytics/Firebase SDK never enters a server bundle
  // that pulls in this module (api-client -> token-refresh).
  const { analytics } = await import("./analytics");
  analytics.sessionEnd();
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    // cookies may already be gone
  }
  const { useAuthStore } = await import("@/stores/auth-store");
  useAuthStore.getState().logout();
  if (
    typeof window !== "undefined" &&
    window.location.pathname !== "/auth/login"
  ) {
    const from = window.location.pathname + window.location.search;
    window.location.href = `/auth/login?from=${encodeURIComponent(from)}`;
  }
}
