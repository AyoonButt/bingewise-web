import { apiClient } from "@/lib/api-client";
import { writeLocalNotificationPreferences } from "@/lib/notification-preferences";
import { markLocalLocaleWrite, SESSION_KEY } from "@/lib/session";
import type { SessionData } from "@/types/auth";
import { useAuthStore } from "@/stores/auth-store";
import { useOnboardingStore } from "@/stores/onboarding-store";

const FINALIZED_KEY = "bingewise-onboarding-finalized";
const PREVIEW_KEYS_KEY = "bingewise-onboarding-preview-keys";

/**
 * Persists the exact preview shelf (displayed order) so the finalize call can
 * send it after the guest→account redirect. The backend pins these titles
 * interleaved into the first live feed page, then the live ranking takes over.
 */
export function storePreviewKeys(
  posts: Array<{ tmdbId?: number | null; type?: string | null }>
): void {
  if (typeof window === "undefined") return;
  const keys = Array.from(
    new Set(
      posts
        .filter(
          (post): post is { tmdbId: number; type?: string | null } =>
            typeof post.tmdbId === "number" && Number.isFinite(post.tmdbId)
        )
        .map((post) => `${(post.type ?? "movie").toLowerCase()}:${post.tmdbId}`)
    )
  ).slice(0, 6);
  if (keys.length === 0) {
    localStorage.removeItem(PREVIEW_KEYS_KEY);
    return;
  }
  localStorage.setItem(PREVIEW_KEYS_KEY, JSON.stringify(keys));
}

function readPreviewKeys(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(PREVIEW_KEYS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((key): key is string => typeof key === "string").slice(0, 6);
  } catch {
    return [];
  }
}

interface FinalizeRecord {
  userId: number;
  at: number;
}

interface FinalizeOnboardingResponse {
  success?: boolean;
  userId?: number;
  profileUpdated?: boolean;
  vectorStored?: boolean;
  swipeCount?: number;
  positiveCount?: number;
  negativeCount?: number;
  cacheInvalidated?: boolean;
}

function uniqueNumbers(values: number[]): number[] {
  return Array.from(new Set(values));
}

function readFinalizeRecord(): FinalizeRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(FINALIZED_KEY);
    return raw ? (JSON.parse(raw) as FinalizeRecord) : null;
  } catch {
    return null;
  }
}

const NEEDS_SETUP_COOKIE = "bw_needs_setup";

export function setNeedsSetupCookie(needsSetup: boolean): void {
  if (typeof window === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${NEEDS_SETUP_COOKIE}=${needsSetup ? "1" : "0"}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax${secure}`;
}

export function markOnboardingFinalized(userId: number): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(FINALIZED_KEY, JSON.stringify({ userId, at: Date.now() }));
  setNeedsSetupCookie(false);
}

export function clearOnboardingFinalized(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(FINALIZED_KEY);
}

export function isOnboardingFinalized(userId?: number): boolean {
  if (!userId) return false;
  return readFinalizeRecord()?.userId === userId;
}

export function hasCompletedVibeCheck(): boolean {
  const state = useOnboardingStore.getState();
  if (
    state.completedSteps.includes("vibe-check") ||
    state.completedSteps.includes("genres")
  ) {
    return true;
  }
  return Object.keys(state.vibeDeckProgress?.decisions ?? {}).length > 0;
}

export function needsOnboardingResume(userId?: number): boolean {
  return !!userId && hasCompletedVibeCheck() && !isOnboardingFinalized(userId);
}

export function onboardingResumeHref(): string {
  const state = useOnboardingStore.getState();
  if (state.completedSteps.includes("recommended-for-you")) return "/onboarding";
  const route = state.getResumeRoute();
  return route.startsWith("/onboarding") ? route : "/onboarding";
}

export function buildOnboardingPayload() {
  const state = useOnboardingStore.getState();
  const providers =
    state.orderedSelectedProviders.length > 0
      ? state.orderedSelectedProviders
      : state.selectedProviders;
  const genres = uniqueNumbers([...state.preferredGenres, ...state.vibeLikedGenres]);
  const avoidGenres = uniqueNumbers(state.avoidedGenres).filter(
    (id) => !genres.includes(id)
  );
  const softAvoidGenreIds = uniqueNumbers(state.vibeSoftAvoidedGenres).filter(
    (id) => !genres.includes(id) && !avoidGenres.includes(id)
  );

  return {
    language: state.language.split("-")[0] || "en",
    region: state.region,
    minMovie: state.minMovieDuration,
    maxMovie: state.maxMovieDuration,
    minTV: state.minTvDuration,
    maxTV: state.maxTvDuration,
    oldestDate: state.oldestDate || "1900-01-01",
    recentDate:
      state.recentDate === "CURRENT"
        ? new Date().toISOString().split("T")[0]
        : state.recentDate || "2099-12-31",
    isPrivate: state.isPrivateAccount,
    contentRatingAge: state.contentRating,
    contentLanguagePreference: state.contentLanguagePreference,
    subscriptions: providers,
    genres,
    avoidGenres,
    softAvoidGenreIds,
    excludedTmdbIds: uniqueNumbers(state.vibeExcludedTmdbIds),
  };
}

function buildOnboardingSwipes() {
  const decisions = useOnboardingStore.getState().vibeDeckProgress?.decisions ?? {};
  return Object.entries(decisions).flatMap(([tmdbId, decision]) => {
    if (decision !== "liked" && decision !== "soft-avoid") return [];
    return [
      {
        tmdbId: Number(tmdbId),
        direction: decision === "liked" ? "right" : "left",
      },
    ];
  });
}

function markSetupCompleteLocally(language?: string, region?: string, isPrivate?: boolean) {
  const auth = useAuthStore.getState();
  if (!auth.user) return;
  let tokenExpiresAt = auth.tokenExpiresAt ?? Date.now() + 30 * 24 * 60 * 60 * 1000;
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      const session = raw ? (JSON.parse(raw) as SessionData) : null;
      if (session?.tokenExpiresAt) tokenExpiresAt = session.tokenExpiresAt;
    } catch {
      tokenExpiresAt = auth.tokenExpiresAt ?? Date.now() + 30 * 24 * 60 * 60 * 1000;
    }
  }
  markLocalLocaleWrite(auth.user.userId, language, region);
  auth.refreshSessionData(
    {
      ...auth.user,
      needsSetup: false,
      language: language || auth.user.language,
      region: region || auth.user.region,
      ...(isPrivate === undefined ? {} : { isPrivate }),
    },
    tokenExpiresAt
  );
}

export async function submitOnboarding(): Promise<void> {
  const userId = useAuthStore.getState().user?.userId;
  if (!userId) throw new Error("Sign in to save your preferences");

  clearOnboardingFinalized();
  const state = useOnboardingStore.getState();
  const profile = buildOnboardingPayload();
  const swipes = buildOnboardingSwipes();
  const previewKeys = readPreviewKeys();

  const response = await apiClient<FinalizeOnboardingResponse>(
    `/api/users/${userId}/onboarding/finalize`,
    {
      method: "POST",
      body: JSON.stringify({
        profile,
        swipes,
        ...(previewKeys.length > 0 ? { previewKeys } : {}),
      }),
    }
  );
  if (response?.success !== true) {
    throw new Error("Onboarding could not be finalized");
  }
  // The endpoint can report overall success while the profile write itself was
  // skipped. Settings screens read that profile, so treat it as a failed save
  // instead of clearing progress (parity with the mobile guard).
  if (response.profileUpdated === false) {
    throw new Error("Onboarding profile was not persisted");
  }

  markOnboardingFinalized(userId);
  if (typeof window !== "undefined") localStorage.removeItem(PREVIEW_KEYS_KEY);

  writeLocalNotificationPreferences(userId, {
    masterEnabled: state.notificationsEnabled,
  });

  markSetupCompleteLocally(state.language, state.region, profile.isPrivate);
}

export async function promoteGuestProgress(userId: number): Promise<"saved" | "resume" | "none"> {
  const store = useOnboardingStore.getState();
  const meaningfulSteps = store.completedSteps.filter((step) => step !== "welcome");

  if (meaningfulSteps.length === 0) {
    store.clear();
    store.loadForUser(userId);
    return "none";
  }

  store.loadForUser(userId);
  const state = useOnboardingStore.getState();

  if (state.completedSteps.includes("recommended-for-you")) {
    await submitOnboarding();
    useOnboardingStore.getState().clear();
    return "saved";
  }

  return "resume";
}
