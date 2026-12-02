"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { register as registerUser } from "@/lib/auth";
import { acceptWatchlistInvite } from "@/lib/watchlist";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import {
  needsOnboardingResume,
  onboardingResumeHref,
  promoteGuestProgress,
} from "@/lib/onboarding-submit";
import { isNewOnboardingEnabled } from "@/lib/session";
import { analytics } from "@/lib/analytics";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  username: z
    .string()
    .min(3, "Must be at least 3 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers, and underscores"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Must be at least 8 characters"),
});

type FormData = z.infer<typeof schema>;

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setSession = useAuthStore((s) => s.setSession);
  const authStatus = useAuthStore((s) => s.authStatus);
  const userId = useAuthStore((s) => s.user?.userId);
  const closeSignupPrompt = useUiStore((s) => s.closeSignupPrompt);
  const [error, setError] = useState("");
  const [saveFailure, setSaveFailure] = useState("");
  const [retrying, setRetrying] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [inviteToken, setInviteToken] = useState<string | null>(null);
  const [inviteWatchlistId, setInviteWatchlistId] = useState<number | null>(null);
  const [processingInvite, setProcessingInvite] = useState(false);

  const from = searchParams.get("from");
  // The signup popup offers this page as the full email sign-up UI. Don't bounce
  // those guests back into onboarding; the gate still applies to normal entries.
  const fromSignupPrompt = searchParams.get("signup") === "prompt";
  const accountStep = from === "/onboarding/recommended-for-you" || fromSignupPrompt;
  const waitingForAuth =
    isNewOnboardingEnabled() && !accountStep && authStatus === "restoring";
  const onboardingGate =
    isNewOnboardingEnabled() && !accountStep && authStatus === "guest";

  useEffect(() => {
    if (!onboardingGate) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("fresh", "1");
    router.replace(`/onboarding?${params.toString()}`);
  }, [onboardingGate, router, searchParams]);

  useEffect(() => {
    const token = searchParams.get("invite");
    const watchlistId = searchParams.get("watchlistId");
    if (token && watchlistId) {
      setInviteToken(token);
      setInviteWatchlistId(Number(watchlistId));
    }
  }, [searchParams]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const finishSetup = async (userId: number) => {
    try {
      const promoted = await promoteGuestProgress(userId);
      if (promoted !== "saved" && needsOnboardingResume(userId)) {
        router.push(onboardingResumeHref());
        return;
      }
      router.push("/feed");
    } catch (e) {
      const reason = e instanceof Error ? e.message : String(e);
      console.error("Failed to promote guest setup:", e);
      // The account already exists and the session is live, but none of the
      // onboarding choices reached the backend — surface that loudly, because
      // every settings screen reads from what failed to save here.
      setSaveFailure(reason);
    }
  };

  const retrySave = async () => {
    if (!userId || retrying) return;
    setRetrying(true);
    setSaveFailure("");
    await finishSetup(userId);
    setRetrying(false);
  };

  const onSubmit = async (data: FormData) => {
    analytics.registerAttempt();
    try {
      setError("");
      setSaveFailure("");
      const { user, tokenExpiresAt } = await registerUser(data);

      if (!user.userId) {
        setError("Registration failed. Please try again.");
        return;
      }

      setSession(user, tokenExpiresAt);
      // Clear the guest prompt that opened this page before entering the app.
      closeSignupPrompt();
      analytics.registerSuccess(user.userId);

      // Handle invite token after successful registration
      if (inviteToken && inviteWatchlistId) {
        setProcessingInvite(true);
        try {
          await acceptWatchlistInvite(inviteWatchlistId, inviteToken);
        } catch (e) {
          console.error("Failed to accept invite:", e);
        } finally {
          setProcessingInvite(false);
        }
      }

      await finishSetup(user.userId);
    } catch (err: any) {
      const message = err?.message ?? "Registration failed";
      const code = Number(message.match?.(/\d{3}/)?.[0]) || 0;
      analytics.registerFailure(code, message);
      if (err.message?.includes("409") || err.message?.includes("already")) {
        setError("An account with this username or email already exists");
      } else {
        setError(err.message || "Registration failed. Please try again.");
      }
    }
  };

  if (waitingForAuth || onboardingGate) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link href="/feed" className="lg:hidden block mb-6">
          <BrandLogo />
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Create account</h1>
        <p className="text-muted-foreground">
          Join BingeWise to discover and share movies
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {error}
          </div>
        )}

        {saveFailure && (
          <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 text-sm space-y-3">
            <div className="space-y-1">
              <p className="font-semibold text-amber-600">
                Your onboarding picks have not been saved yet
              </p>
              <p className="text-muted-foreground">
                Your account is ready, but saving your choices failed (
                {saveFailure}). Until this succeeds, settings such as genres,
                streaming services and preferences will show empty defaults.
                Your picks are still on this device.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={retrySave}
                disabled={retrying}
                className="btn-primary w-full h-10 inline-flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {retrying && <Loader2 className="h-4 w-4 animate-spin" />}
                Retry saving my picks
              </button>
              <button
                type="button"
                onClick={() =>
                  router.push(
                    needsOnboardingResume(userId)
                      ? onboardingResumeHref()
                      : "/feed"
                  )
                }
                className="text-xs text-muted-foreground hover:underline"
              >
                Continue without saving (settings will be empty) →
              </button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">
            Full Name
          </label>
          <input
            id="name"
            {...register("name")}
            placeholder="John Doe"
            autoComplete="name"
            className="input-base"
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="username" className="text-sm font-medium">
            Username
          </label>
          <input
            id="username"
            {...register("username")}
            placeholder="johndoe"
            autoComplete="username"
            className="input-base"
          />
          {errors.username && (
            <p className="text-xs text-destructive">{errors.username.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            {...register("email")}
            type="email"
            placeholder="john@example.com"
            autoComplete="email"
            className="input-base"
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              {...register("password")}
              type={showPassword ? "text" : "password"}
              placeholder="Create a strong password"
              autoComplete="new-password"
              className="input-base pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-1 top-1/2 -translate-y-1/2 p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full h-11"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            "Create Account"
          )}
        </button>
        <p className="text-center text-xs text-muted-foreground">
          You&rsquo;ll stay signed in until you sign out.
        </p>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/auth/login" className="text-primary hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>}>
      <RegisterForm />
    </Suspense>
  );
}
