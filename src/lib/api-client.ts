import { forceLogout, getRefreshResult } from "./token-refresh";
import { DEFAULT_TOKEN_TTL_SECONDS } from "./session";

/** Backend errors use either `message` or `error`; surface whichever is present. */
function apiErrorMessage(body: unknown, status: number): string {
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    const value = record.message ?? record.error;
    if (typeof value === "string" && value.trim()) return value;
  }
  return `API error: ${status}`;
}

async function fetchWithAuthRaw(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const url = `/api/backend/${path.replace(/^\//, "")}`;

  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  // The backend answers 401 from the proxy when no access-token cookie exists,
  // but Spring returns 403 for a rejected/expired bearer token. Both mean the
  // request never reached the handler, so both must refresh-and-retry —
  // otherwise every settings read fails silently and renders as empty defaults.
  if (res.status === 401 || res.status === 403) {
    const result = await getRefreshResult();
    if (result.status === "ok") {
      if (result.user) {
        const { useAuthStore } = await import("@/stores/auth-store");
        useAuthStore.getState().refreshSessionData(
          result.user,
          Date.now() + (result.expiresIn ?? DEFAULT_TOKEN_TTL_SECONDS) * 1000
        );
      }
      // The refresh response just set fresh httpOnly cookies; the backend
      // proxy injects Authorization from them. No token in JS needed.
      const retryRes = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
      });
      if (!retryRes.ok) {
        const errorBody = await retryRes.json().catch(() => null);
        throw new Error(apiErrorMessage(errorBody, retryRes.status));
      }
      return retryRes;
    }
    if (result.status === "unauthorized") {
      // Only hard-logout when there was a real session to lose. Guests (never
      // logged in) hit 401s constantly on discovery pages — redirecting them
      // to login would break guest browsing.
      const { useAuthStore } = await import("@/stores/auth-store");
      if (useAuthStore.getState().isAuthenticated) {
        await forceLogout();
      }
    }
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
    throw new Error(apiErrorMessage(errorBody, res.status));
  }

  const { useAuthStore } = await import("@/stores/auth-store");
  if (useAuthStore.getState().isAuthenticated) {
    useAuthStore.getState().touchActivity();
  }

  return res;
}

async function fetchWithAuth<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetchWithAuthRaw(path, options);
  if (res.status === 204) return null as T;
  return res.json();
}

export async function apiClientWithHeaders<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ data: T; headers: Headers }> {
  const res = await fetchWithAuthRaw(path, options);
  const data = res.status === 204 ? (null as T) : await res.json();
  return { data, headers: res.headers };
}

export { fetchWithAuth as apiClient };
