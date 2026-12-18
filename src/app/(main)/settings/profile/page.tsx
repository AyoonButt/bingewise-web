"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { apiClient } from "@/lib/api-client";
import { userAvatarUrl } from "@/lib/avatar";
import { removeAvatar, uploadAvatar } from "@/lib/profile";
import { PROFILE_THEMES } from "@/lib/profile-themes";
import { useEntitlement } from "@/hooks/use-entitlement";
import { useProfileSettings } from "@/hooks/use-profile-settings";
import { useMyReviews, usePinnedReview } from "@/hooks/use-pinned-review";
import { UpgradeSheet } from "@/components/premium/upgrade-sheet";
import { ProLock } from "@/components/premium/pro-lock";
import {
  SettingsRestoringSkeleton,
  SettingsSignInRequired,
} from "@/components/settings/settings-states";
import { Camera, ChevronLeft, Loader2, Check, Pin, Trash2 } from "lucide-react";
import Image from "next/image";

export default function ProfileSettingsPage() {
  const user = useAuthStore((s) => s.user);
  const authStatus = useAuthStore((s) => s.authStatus);
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = useState(user?.name ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [syncedFor, setSyncedFor] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { isPro } = useEntitlement();
  const { settings: profileSettings, update: updateProfileTheme } =
    useProfileSettings(user?.userId);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [showUpgrade, setShowUpgrade] = useState(false);

  const { pinned, pin, unpin } = usePinnedReview(user?.userId);
  const { data: myReviews } = useMyReviews(!!user);
  const [reviewChoice, setReviewChoice] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewNotice, setReviewNotice] = useState("");

  useEffect(() => {
    setReviewChoice(pinned ? String(pinned.commentId) : "");
  }, [pinned]);

  const handleSavePinnedReview = async () => {
    setReviewBusy(true);
    setReviewError("");
    setReviewNotice("");
    try {
      if (!reviewChoice) await unpin.mutateAsync();
      else await pin.mutateAsync(Number(reviewChoice));
      setReviewNotice("Pinned review updated");
    } catch (err) {
      setReviewError(
        err instanceof Error ? err.message : "Could not update pinned review"
      );
    } finally {
      setReviewBusy(false);
    }
  };

  const handleAvatarPick = () => {
    if (!isPro) {
      setShowUpgrade(true);
      return;
    }
    fileInputRef.current?.click();
  };

  const handleAvatarFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !user) return;
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError("Image must be 5 MB or smaller");
      return;
    }
    setAvatarBusy(true);
    setAvatarError("");
    try {
      const avatarUrl = await uploadAvatar(file);
      setUser({ ...user, avatarUrl });
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleAvatarRemove = async () => {
    if (!user) return;
    setAvatarBusy(true);
    setAvatarError("");
    try {
      await removeAvatar();
      setUser({ ...user, avatarUrl: null });
    } catch (err) {
      setAvatarError(
        err instanceof Error ? err.message : "Could not remove photo"
      );
    } finally {
      setAvatarBusy(false);
    }
  };

  // The session is restored after first paint, so the fields above start empty
  // on a hard load of this page. Fill them once per account without clobbering
  // whatever the user has already typed.
  useEffect(() => {
    if (!user?.userId || syncedFor === user.userId) return;
    setName(user.name ?? "");
    setUsername(user.username ?? "");
    setEmail(user.email ?? "");
    setSyncedFor(user.userId);
  }, [user, syncedFor]);

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      const updated = await apiClient<Partial<typeof user>>(
        `/api/users/${user.userId}`,
        {
          method: "PUT",
          body: JSON.stringify({ name, username, email }),
        }
      );
      // Merge instead of replace: the response may omit session-only fields
      // (and historically used a different key spelling for the id). Losing
      // userId here would blank every other settings page.
      setUser({
        ...user,
        ...updated,
        userId: updated.userId ?? user.userId,
        username: updated.username ?? user.username,
        name: updated.name ?? user.name,
        email: updated.email ?? user.email,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const header = (
    <div className="flex items-center gap-2">
      <Link
        href="/settings"
        className="p-2 -ml-2 rounded-lg hover:bg-accent transition-colors"
      >
        <ChevronLeft className="h-5 w-5" />
      </Link>
      <h2 className="text-xl font-bold tracking-tight">Edit Profile</h2>
    </div>
  );

  if (authStatus === "restoring") return <SettingsRestoringSkeleton rows={3} />;

  if (!user) {
    return (
      <div className="space-y-6">
        {header}
        <SettingsSignInRequired />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      {saved && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-600 text-sm">
          <Check className="h-4 w-4" />
          Profile updated successfully
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          {error}
        </div>
      )}

      <div className="card p-6 space-y-5">
        <div className="flex items-center gap-4">
          <Image
            src={userAvatarUrl(user.userId, 96, user.avatarUrl)}
            alt={user.name}
            width={64}
            height={64}
            className="avatar avatar-xl rounded-full"
          />
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAvatarPick}
                disabled={avatarBusy}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:bg-muted/50 disabled:opacity-50"
              >
                {avatarBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
                {isPro ? "Change photo" : "Change photo · Pro"}
              </button>
              {user.avatarUrl && (
                <button
                  type="button"
                  onClick={() => void handleAvatarRemove()}
                  disabled={avatarBusy}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-muted-foreground hover:text-destructive disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              JPEG, PNG or WebP · up to 5 MB
            </p>
            {avatarError && (
              <p role="alert" className="text-xs text-destructive">
                {avatarError}
              </p>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void handleAvatarFile(e)}
            className="hidden"
          />
        </div>

        <div className="space-y-2">
          <span className="text-sm font-medium">Profile theme</span>
          <div className="flex flex-wrap gap-2">
            {PROFILE_THEMES.map((theme) => {
              const selected =
                (profileSettings?.theme ?? "default") === theme.value;
              return (
                <button
                  key={theme.value}
                  type="button"
                  aria-label={`${theme.label} theme`}
                  aria-pressed={selected}
                  onClick={() => {
                    if (theme.value !== "default" && !isPro) {
                      setShowUpgrade(true);
                      return;
                    }
                    updateProfileTheme.mutate(theme.value);
                  }}
                  className={`flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs transition-colors ${
                    selected
                      ? "border-primary text-foreground"
                      : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    className={`h-4 w-4 rounded-full bg-gradient-to-br ${theme.gradient}`}
                  />
                  {theme.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            The default theme is free. Other themes are part of Pro.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">
            Display Name
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-base"
            placeholder="Your display name"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="username" className="text-sm font-medium">
            Username
          </label>
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="input-base"
            placeholder="username"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-base"
            placeholder="you@example.com"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={loading || !name.trim() || !username.trim() || !email.trim()}
        className="btn-primary w-full h-11"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          "Save Changes"
        )}
      </button>

      <div className="card space-y-3 p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Pin className="h-4 w-4" />
            Pinned review
          </p>
          {!isPro && <ProLock />}
        </div>
        <p className="text-xs text-muted-foreground">
          Feature one of your reviews at the top of your profile. The picker
          lists your recent reviews; clearing it removes the pin.
        </p>
        <select
          value={reviewChoice}
          onChange={(e) => setReviewChoice(e.target.value)}
          disabled={!isPro}
          className="input-base disabled:opacity-50"
          aria-label="Choose a review to pin"
        >
          <option value="">No pinned review</option>
          {(myReviews ?? []).map((review) => (
            <option key={review.commentId} value={review.commentId}>
              {(review.postTitle || `Title ${review.tmdbId}`) +
                " · " +
                review.content.slice(0, 60)}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => void handleSavePinnedReview()}
          disabled={!isPro || reviewBusy}
          className="h-9 rounded-xl border border-border px-3 text-sm font-medium hover:bg-muted/50 disabled:opacity-50"
        >
          {reviewBusy ? "Saving..." : "Save pinned review"}
        </button>
        {reviewNotice && <p className="text-xs text-primary">{reviewNotice}</p>}
        {reviewError && <p className="text-xs text-destructive">{reviewError}</p>}
      </div>

      <UpgradeSheet
        open={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        title="Custom profile photo"
        description="Upload your own photo with BingeWise Pro. The generated avatar stays free."
      />
    </div>
  );
}
