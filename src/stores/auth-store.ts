import { create } from "zustand";
import type { UserDto } from "@/types/user";
import type { SessionData } from "@/types/auth";
import {
  ACTIVITY_UPDATE_THROTTLE_MS,
  CLOCK_SKEW_TOLERANCE_MS,
  SESSION_INACTIVITY_MS,
  SESSION_KEY,
} from "@/lib/session";

export type AuthStatus = "restoring" | "authenticated" | "guest";

interface AuthState {
  user: UserDto | null;
  isAuthenticated: boolean;
  authStatus: AuthStatus;
  sessionEpoch: number;
  tokenExpiresAt: number | null;
  loginTimestamp: number | null;
  lastActivityAt: number | null;
  setUser: (user: UserDto | null) => void;
  setSession: (user: UserDto, tokenExpiresAt: number) => void;
  refreshSessionData: (user: UserDto, tokenExpiresAt: number) => void;
  touchActivity: () => void;
  logout: () => void;
  restoreSession: () => boolean;
}

let lastActivityWriteMs = 0;

function loadSession(): SessionData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SessionData;
  } catch {
    return null;
  }
}

function persistSession(session: SessionData) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  lastActivityWriteMs = session.lastActivityAt ?? Date.now();
  syncSessionHintCookie(true);
}

/**
 * Non-httpOnly session hint read by middleware (see SESSION_HINT_COOKIE).
 * Server auth routes set it too; this keeps it in sync for sessions restored
 * or refreshed purely client-side.
 */
function syncSessionHintCookie(hasSession: boolean) {
  if (typeof window === "undefined") return;
  try {
    if (hasSession) {
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `bw_has_session=1; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax${secure}`;
    } else {
      document.cookie = "bw_has_session=; path=/; max-age=0";
    }
  } catch {
    // Cookies unavailable (private mode etc.) — hint is best-effort only.
  }
}

function saveSession(user: UserDto, tokenExpiresAt: number) {
  const now = Date.now();
  persistSession({
    user,
    tokenExpiresAt,
    loginTimestamp: now,
    lastActivityAt: now,
  });
}

function syncNeedsSetupCookie(needsSetup: boolean | undefined) {
  if (typeof window === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  const value = needsSetup ? "1" : "0";
  document.cookie = `bw_needs_setup=${value}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax${secure}`;
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  lastActivityWriteMs = 0;
  syncSessionHintCookie(false);
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  authStatus: "restoring",
  sessionEpoch: 0,
  tokenExpiresAt: null,
  loginTimestamp: null,
  lastActivityAt: null,

  setUser: (user) => {
    if (!user) {
      clearSession();
      syncNeedsSetupCookie(false);
      set((state) => ({
        user: null,
        isAuthenticated: false,
        authStatus: "guest",
        sessionEpoch: state.sessionEpoch + 1,
        tokenExpiresAt: null,
        loginTimestamp: null,
        lastActivityAt: null,
      }));
      return;
    }

    if (typeof window !== "undefined") {
      const state = get();
      const session = loadSession();
      const tokenExpiresAt =
        state.tokenExpiresAt ??
        session?.tokenExpiresAt ??
        Date.now() + SESSION_INACTIVITY_MS;
      const loginTimestamp =
        session?.loginTimestamp ?? state.loginTimestamp ?? Date.now();
      const lastActivityAt =
        session?.lastActivityAt ?? state.lastActivityAt ?? Date.now();
      persistSession({ user, tokenExpiresAt, loginTimestamp, lastActivityAt });
      syncNeedsSetupCookie(user.needsSetup);
      set((current) => ({
        user,
        isAuthenticated: true,
        authStatus: "authenticated",
        sessionEpoch: current.sessionEpoch + 1,
        tokenExpiresAt,
        loginTimestamp,
        lastActivityAt,
      }));
      return;
    }

    syncNeedsSetupCookie(user.needsSetup);
    set((state) => ({
      user,
      isAuthenticated: true,
      authStatus: "authenticated",
      sessionEpoch: state.sessionEpoch + 1,
    }));
  },

  setSession: (user, tokenExpiresAt) => {
    saveSession(user, tokenExpiresAt);
    syncNeedsSetupCookie(user.needsSetup);
    const now = Date.now();
    set((state) => ({
      user,
      isAuthenticated: true,
      authStatus: "authenticated",
      sessionEpoch: state.sessionEpoch + 1,
      tokenExpiresAt,
      loginTimestamp: now,
      lastActivityAt: now,
    }));
  },

  refreshSessionData: (user, tokenExpiresAt) => {
    const session = loadSession();
    const storedIsPrivate = session?.user?.isPrivate;
    const mergedUser =
      typeof user.isPrivate === "boolean" || typeof storedIsPrivate !== "boolean"
        ? user
        : { ...user, isPrivate: storedIsPrivate };
    const loginTimestamp = session?.loginTimestamp ?? Date.now();
    const lastActivityAt = session?.lastActivityAt ?? Date.now();
    persistSession({ user: mergedUser, tokenExpiresAt, loginTimestamp, lastActivityAt });
    syncNeedsSetupCookie(mergedUser.needsSetup);
    set((state) => ({
      user: mergedUser,
      isAuthenticated: true,
      authStatus: "authenticated",
      sessionEpoch: state.sessionEpoch + 1,
      tokenExpiresAt,
      loginTimestamp,
      lastActivityAt,
    }));
  },

  touchActivity: () => {
    if (typeof window === "undefined") return;
    const state = get();
    if (!state.isAuthenticated) return;

    const now = Date.now();
    const previous = state.lastActivityAt ?? state.loginTimestamp ?? 0;
    if (previous && now - lastActivityWriteMs < ACTIVITY_UPDATE_THROTTLE_MS) {
      return;
    }

    const session = loadSession();
    if (session) {
      persistSession({ ...session, lastActivityAt: now });
    } else {
      lastActivityWriteMs = now;
    }
    set({ lastActivityAt: now });
  },

  logout: () => {
    clearSession();
    syncNeedsSetupCookie(false);
    set((state) => ({
      user: null,
      isAuthenticated: false,
      authStatus: "guest",
      sessionEpoch: state.sessionEpoch + 1,
      tokenExpiresAt: null,
      loginTimestamp: null,
      lastActivityAt: null,
    }));
  },

  restoreSession: () => {
    const session = loadSession();
    if (!session) {
      // Keep the session in "restoring" until revalidation has decided whether
      // httpOnly cookies still identify a user. Serving a guest feed on the
      // first paint is what makes a resumed sign-up look like a guest session.
      return false;
    }

    const now = Date.now();
    const lastActivityAt = session.lastActivityAt ?? session.loginTimestamp;

    // A future timestamp means the device clock moved backwards. Treat that as
    // tampering, but never log out merely because local activity is old: the
    // httpOnly cookies decide whether the session is still valid.
    if (lastActivityAt > now + CLOCK_SKEW_TOLERANCE_MS) {
      clearSession();
      syncNeedsSetupCookie(false);
      set((state) => ({
        user: null,
        isAuthenticated: false,
        authStatus: "guest",
        sessionEpoch: state.sessionEpoch + 1,
        tokenExpiresAt: null,
        loginTimestamp: null,
        lastActivityAt: null,
      }));
      return false;
    }

    const user = session.user;
    if (!user || !user.userId || !user.username || user.username === "undefined") {
      clearSession();
      syncNeedsSetupCookie(false);
      set((state) => ({
        user: null,
        isAuthenticated: false,
        authStatus: "guest",
        sessionEpoch: state.sessionEpoch + 1,
        tokenExpiresAt: null,
        loginTimestamp: null,
        lastActivityAt: null,
      }));
      return false;
    }

    if (!user.name) {
      user.name = user.username;
    }

    syncNeedsSetupCookie(user.needsSetup);
    set((state) => ({
      user,
      isAuthenticated: true,
      authStatus: "authenticated",
      sessionEpoch: state.sessionEpoch + 1,
      tokenExpiresAt: session.tokenExpiresAt,
      loginTimestamp: session.loginTimestamp,
      lastActivityAt,
    }));
    return true;
  },
}));
