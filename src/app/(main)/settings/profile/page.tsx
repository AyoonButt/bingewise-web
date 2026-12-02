"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { apiClient } from "@/lib/api-client";
import { userAvatarUrl } from "@/lib/avatar";
import {
  SettingsRestoringSkeleton,
  SettingsSignInRequired,
} from "@/components/settings/settings-states";
import { ChevronLeft, Loader2, Check } from "lucide-react";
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
          {user && (
            <Image
              src={userAvatarUrl(user.userId, 96)}
              alt={user.name}
              width={64}
              height={64}
              className="avatar avatar-xl rounded-full"
            />
          )}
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
    </div>
  );
}
