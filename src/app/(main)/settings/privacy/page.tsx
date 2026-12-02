"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { apiClient } from "@/lib/api-client";
import { PrivacyToggle } from "@/components/settings/PrivacyToggle";
import {
  SettingsLoadError,
  SettingsSignInRequired,
} from "@/components/settings/settings-states";
import { ChevronLeft, Shield, Lock, Globe } from "lucide-react";

export default function PrivacyPage() {
  const user = useAuthStore((s) => s.user);
  const authStatus = useAuthStore((s) => s.authStatus);
  const setUser = useAuthStore((s) => s.setUser);
  const [isPrivate, setIsPrivate] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (authStatus === "restoring" || !user?.userId) return;
    let cancelled = false;
    setLoadError(false);
    apiClient<{ private?: boolean; isPrivate?: boolean }>(
      `/api/users/${user.userId}/preferences`
    )
      .then((prefs) => {
        if (cancelled) return;
        const effective = prefs?.private ?? prefs?.isPrivate;
        if (typeof effective === "boolean") setIsPrivate(effective);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.userId, authStatus, reloadKey]);

  const header = (
    <div className="flex items-center gap-2">
      <Link
        href="/settings"
        className="p-2 -ml-2 rounded-lg hover:bg-accent transition-colors"
      >
        <ChevronLeft className="h-5 w-5" />
      </Link>
      <h2 className="text-xl font-bold tracking-tight">Privacy</h2>
    </div>
  );

  if (!user) {
    return (
      <div className="space-y-6">
        {header}
        <SettingsSignInRequired />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        {header}
        <SettingsLoadError
          message="We couldn't load your privacy setting."
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      </div>
    );
  }

  const handleToggle = async (next: boolean) => {
    setIsPrivate(next);
    setUser({ ...user, isPrivate: next });
  };

  return (
    <div className="space-y-6">
      {header}

      <div className="card p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Shield className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">Account Privacy</p>
            <p className="text-xs text-muted-foreground">
              Control who can see your content
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/50">
            <div className="flex items-center gap-3">
              {isPrivate ? (
                <Lock className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Globe className="h-5 w-5 text-muted-foreground" />
              )}
              <div>
                <p className="text-sm font-medium">Private Account</p>
                <p className="text-xs text-muted-foreground">
                  {isPrivate
                    ? "Only approved followers can see your posts"
                    : "Anyone can see your posts"}
                </p>
              </div>
            </div>
            <PrivacyToggle
              userId={user.userId}
              isPrivate={isPrivate}
              onToggle={handleToggle}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
