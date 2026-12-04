"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { login, socialSignIn, type SocialProvider } from "@/lib/auth";
import { acceptWatchlistInvite } from "@/lib/watchlist";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { promoteGuestProgress, onboardingResumeHref } from "@/lib/onboarding-submit";
import { analytics } from "@/lib/analytics";

const schema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type FormData = z.infer<typeof schema>;


function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3Z" />
      <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.5l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.2H3.1v2.6A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.4 13.8a6 6 0 0 1 0-3.6V7.6H3.1a10 10 0 0 0 0 8.8l3.3-2.6Z" />
      <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 3.1 7.6l3.3 2.6C7.2 7.8 9.4 6 12 6Z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M16.7 12.9c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.9-3.5.9-.7 0-1.8-.9-3-.9-1.5 0-3 .9-3.8 2.2-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 3 2.3 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.1.8 1.3 0 2.1-1.2 2.9-2.3.9-1.3 1.3-2.5 1.3-2.6-.1 0-2.9-1.1-2.9-4.6ZM14.5 5.8c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.8 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 2.8-1.3Z" />
    </svg>
  );
}
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setSession = useAuthStore((s) => s.setSession);
  const closeSignupPrompt = useUiStore((s) => s.closeSignupPrompt);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [socialBusy, setSocialBusy] = useState<SocialProvider | null>(null);
  const [inviteToken, setInviteToken] = useState<string | null>(null);
  const [inviteWatchlistId, setInviteWatchlistId] = useState<number | null>(null);
  const [processingInvite, setProcessingInvite] = useState(false);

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
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });


  const resolvePostAuthDestination = async (user: { userId: number; needsSetup?: boolean }) => {
    await promoteGuestProgress(user.userId);
    if (user.needsSetup) {
      return onboardingResumeHref();
    }
    const from = searchParams.get("from");
    return from && from.startsWith("/") && !from.startsWith("//") && !from.startsWith("/onboarding")
      ? from
      : "/feed";
  };

  const handleSocial = async (provider: SocialProvider) => {
    setSocialBusy(provider);
    setError("");
    try {
      const { user, tokenExpiresAt } = await socialSignIn(provider);
      if (!user.userId) {
        setError("Sign-in failed. Please try again.");
        return;
      }
      setSession(user, tokenExpiresAt);
      closeSignupPrompt();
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
      const destination = await resolvePostAuthDestination(user);
      router.push(destination);
    } catch (err: any) {
      setError(err?.message || "Sign-in failed. Please try again.");
    } finally {
      setSocialBusy(null);
    }
  };
  const onSubmit = async (data: FormData) => {
    analytics.loginAttempt();
    try {
      setError("");
      const { user, tokenExpiresAt } = await login(data);

      if (!user.userId) {
        setError("Login failed. Please try again.");
        return;
      }

      setSession(user, tokenExpiresAt);
      // The login screen may have been opened from the required signup overlay;
      // clear that guest prompt before returning to the app.
      closeSignupPrompt();
      analytics.loginSuccess(user.userId);

      // Handle invite token after successful login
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

    const destination = await resolvePostAuthDestination(user);
    router.push(destination);
    } catch (err: any) {
      const message = err?.message ?? "Login failed";
      const code = Number(message.match?.(/\d{3}/)?.[0]) || 0;
      analytics.loginFailure(code, message);
      if (err.message?.includes("401") || err.message?.includes("Unauthorized")) {
        setError("Invalid username or password");
      } else if (err.message?.includes("429")) {
        setError("Too many attempts. Please try again later.");
      } else {
        setError(err.message || "Login failed. Please try again.");
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link href="/feed" className="lg:hidden block mb-6">
          <BrandLogo />
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-muted-foreground">
          Sign in to your account to continue
        </p>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={() => handleSocial("google")}
          disabled={isSubmitting || !!socialBusy}
          className="btn-outline w-full h-11 gap-2"
        >
          {socialBusy === "google" ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
          Continue with Google
        </button>
        <button
          type="button"
          onClick={() => handleSocial("apple")}
          disabled={isSubmitting || !!socialBusy}
          className="btn-outline w-full h-11 gap-2"
        >
          {socialBusy === "apple" ? <Loader2 className="h-4 w-4 animate-spin" /> : <AppleIcon />}
          Continue with Apple
        </button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">Or continue with email</span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="username" className="text-sm font-medium">
            Username
          </label>
          <input
            id="username"
            {...register("username")}
            placeholder="Enter your username"
            autoComplete="username"
            className="input-base"
          />
          {errors.username && (
            <p className="text-xs text-destructive">{errors.username.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <Link
              href="/auth/forgot-password"
              className="text-xs text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              {...register("password")}
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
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
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full h-11"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </button>
        <p className="text-center text-xs text-muted-foreground">
          You&rsquo;ll stay signed in until you sign out.
        </p>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            New to BingeWise?
          </span>
        </div>
      </div>

      <p className="text-center">
        <Link
          href="/onboarding?fresh=1"
          className="btn-outline w-full h-11 inline-flex"
        >
          Create an account
        </Link>
      </p>

    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
