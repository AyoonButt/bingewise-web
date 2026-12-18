"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronRight, RotateCcw } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { MoodTiles } from "@/components/onboarding/MoodTiles";
import { MAX_MOODS, moodGenreIds, type MoodId } from "@/lib/moods";
import { ONBOARDING_STEP_LIST } from "@/lib/onboarding-progress";
import { useOnboardingStore } from "@/stores/onboarding-store";
import { useAuthStore } from "@/stores/auth-store";
import { onboardingProgressPercent } from "@/lib/onboarding-progress";
import { analytics } from "@/lib/analytics";
import { WelcomeBackdrop } from "@/components/onboarding/WelcomeBackdrop";

function acquisitionSource(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const params = new URLSearchParams(window.location.search);
  return (
    params.get("utm_source") ||
    params.get("utm_campaign") ||
    params.get("ref") ||
    document.referrer ||
    undefined
  );
}

// Derived from the canonical wizard order in lib/onboarding-progress.ts.
const STEPS = ONBOARDING_STEP_LIST.filter((s) => s.id !== "welcome").map(
  (s) => ({ label: s.label, href: s.href })
);

export default function OnboardingWelcomePage() {
  const router = useRouter();
  const { completedSteps, clear, loadForUser, isOwnedBy, getResumeRoute, markStepCompleted } =
    useOnboardingStore();
  const userId = useAuthStore((s) => s.user?.userId ?? 0);
  const authStatus = useAuthStore((s) => s.authStatus);
  const [moods, setMoods] = useState<MoodId[]>([]);

  const handleSkip = (event?: MouseEvent<HTMLElement>) => {
    event?.preventDefault();
    if (authStatus === "authenticated") {
      analytics.logOnboardingExited("welcome", "/feed");
      router.push("/feed");
      return;
    }
    // "Skip setup" should always let guests browse; don't trap them behind an account prompt.
    analytics.logOnboardingExited("welcome", "/feed?guest=1");
    router.push("/feed?guest=1");
  };

  useEffect(() => {
    if (authStatus === "restoring") return;
    loadForUser(userId);
  }, [authStatus, loadForUser, userId]);

  const hasProgress =
    completedSteps.some((step) => step !== "welcome") && isOwnedBy(userId);
  const progressPercent = onboardingProgressPercent(completedSteps);
  const completedCount = completedSteps.filter((step) => step !== "welcome").length;
  const remaining = Math.max(0, STEPS.length - Math.min(completedCount, STEPS.length));

  const toggleMood = (id: MoodId) => {
    const selected = moods.includes(id);
    if (!selected && moods.length >= MAX_MOODS) return;
    const next = selected
      ? moods.filter((mood) => mood !== id)
      : [...moods, id];
    setMoods(next);
    analytics.logOnboardingMoodToggled(id, !selected, next.length);
  };

  const startSetup = () => {
    const state = useOnboardingStore.getState();
    // Moods are explicit genre intent; they join the existing preferred-genre
    // channel. Adaptive per-title signals stay owned by the vibe check.
    state.setPreferredGenres(
      Array.from(new Set([...state.preferredGenres, ...moodGenreIds(moods)]))
    );
    analytics.logOnboardingMoodContinued(moods, moods.length);
    analytics.logOnboardingStarted(acquisitionSource());
    markStepCompleted("welcome");
    router.push("/onboarding/region-language");
  };

  const startFresh = () => {
    clear();
    loadForUser(userId);
    setMoods([]);
    analytics.logOnboardingStarted(acquisitionSource());
    markStepCompleted("welcome");
    router.push("/onboarding/region-language");
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <WelcomeBackdrop activeMoods={moods} />
      <div className="relative z-10 flex flex-1 flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-end gap-4 px-6 h-14 border-b border-border">
          {authStatus === "authenticated" ? (
            <Link
              href="/feed"
              onClick={handleSkip}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Skip setup
            </Link>
          ) : (
            <Link
              href="/auth/login?from=/onboarding"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign in
            </Link>
          )}
        </div>

        {/* Progress bar (show if resuming) */}
        {hasProgress && (
          <div className="px-6 pt-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
              <span>You have progress saved</span>
              <span>{progressPercent}% complete</span>
            </div>
            <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-lg space-y-8">
            {/* Hero */}
            <div className="text-center space-y-4">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                <BrandLogo size="md" className="text-primary" />
              </div>
              <h1 className="welcome-text-scrim mx-auto max-w-md rounded-2xl px-4 py-2 text-2xl font-bold tracking-tight">
                Find something great to watch, tuned to your taste.
              </h1>
            </div>

            {/* Mood picker */}
            <div className="space-y-3">
              <p className="welcome-text-scrim mx-auto w-fit rounded-full px-3 py-1 text-center text-sm font-medium text-muted-foreground">
                What sounds good tonight?
              </p>
              <MoodTiles selected={moods} onToggle={toggleMood} />
              <p className="welcome-text-scrim mx-auto w-fit rounded-full px-3 py-1 text-center text-xs text-muted-foreground">
                {moods.length >= MAX_MOODS
                  ? `${MAX_MOODS} is the max - deselect one to swap.`
                  : `Pick up to ${MAX_MOODS}.`}
              </p>
            </div>

            {/* CTA */}
            <div className="space-y-3">
              {hasProgress ? (
                <>
                  <button
                    onClick={() => {
                      analytics.logOnboardingResumeUsed(getResumeRoute());
                      router.push(getResumeRoute());
                    }}
                    className="w-full py-3 rounded-xl font-semibold text-sm bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    Resume Setup ({remaining} step{remaining !== 1 ? "s" : ""} left)
                  </button>
                  <button
                    onClick={startFresh}
                    className="w-full py-2.5 rounded-xl text-sm text-muted-foreground hover:text-foreground border border-border transition-colors"
                  >
                    <span className="flex items-center justify-center gap-1.5">
                      <RotateCcw className="h-3.5 w-3.5" />
                      Start Fresh
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={startSetup}
                    className="w-full py-3 rounded-xl font-semibold text-sm bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                  >
                    {moods.length > 0
                      ? `Continue (${moods.length} selected)`
                      : "Continue"}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <p className="welcome-text-scrim mx-auto w-fit rounded-full px-3 py-1 text-center text-xs text-muted-foreground">
                    About 2 minutes · skip anytime
                  </p>
                  <p className="welcome-text-scrim mx-auto w-fit rounded-full px-3 py-1 text-center text-xs text-muted-foreground">
                    No account needed
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
