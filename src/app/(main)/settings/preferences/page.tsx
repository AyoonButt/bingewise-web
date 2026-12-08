"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { apiClient } from "@/lib/api-client";
import { markLocalLocaleWrite } from "@/lib/session";
import { FULL_LANGUAGES, FULL_REGIONS } from "@/lib/locales";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  SettingsLoadError,
  SettingsSignInRequired,
} from "@/components/settings/settings-states";
import { ChevronLeft, Loader2, Check } from "lucide-react";

export default function PreferencesPage() {
  const user = useAuthStore((s) => s.user);
  const authStatus = useAuthStore((s) => s.authStatus);
  const setUser = useAuthStore((s) => s.setUser);
  const [language, setLanguage] = useState("en");
  const [region, setRegion] = useState("US");
  const [contentLanguagePreference, setContentLanguagePreference] = useState<
    "ANY" | "PREFER_SELECTED" | "ONLY_SELECTED"
  >("ANY");
  const [clpSaving, setClpSaving] = useState(false);
  const [clpSaved, setClpSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (authStatus === "restoring") return;
    if (!user?.userId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setLoadError(false);
    apiClient<{
      language?: string;
      region?: string;
      contentLanguagePreference?: string;
    }>(`/api/users/${user.userId}/preferences`)
      .then((prefs) => {
        if (cancelled) return;
        if (prefs?.language) setLanguage(prefs.language);
        if (prefs?.region) setRegion(prefs.region);
        if (
          prefs?.contentLanguagePreference === "PREFER_SELECTED" ||
          prefs?.contentLanguagePreference === "ONLY_SELECTED"
        ) {
          setContentLanguagePreference(prefs.contentLanguagePreference);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.userId, authStatus, reloadKey]);

  // Partial one-key save (mirrors mobile's setContentLanguagePreference) so a
  // language-preference change never touches language, region or other fields.
  const handleContentLanguagePreference = async (
    value: "ANY" | "PREFER_SELECTED" | "ONLY_SELECTED"
  ) => {
    if (!user) return;
    setContentLanguagePreference(value);
    setClpSaving(true);
    try {
      await apiClient(`/api/users/${user.userId}`, {
        method: "PUT",
        body: JSON.stringify({ contentLanguagePreference: value }),
      });
      setClpSaved(true);
      setTimeout(() => setClpSaved(false), 3000);
    } catch {
      // Keep the selection; the next successful save re-syncs it.
    } finally {
      setClpSaving(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await apiClient(`/api/users/${user.userId}`, {
        method: "PUT",
        body: JSON.stringify({ language, region }),
      });
      markLocalLocaleWrite(user.userId, language, region);
      setUser({ ...user, ...({ language, region } as Partial<typeof user>) });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      // error
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg skeleton" />
          <div className="h-6 skeleton w-40" />
        </div>
        <div className="card p-6 space-y-4">
          <div className="h-4 skeleton w-20" />
          <div className="h-10 skeleton w-full" />
          <div className="h-4 skeleton w-20" />
          <div className="h-10 skeleton w-full" />
        </div>
      </div>
    );
  }

  const header = (
    <div className="flex items-center gap-2">
      <Link
        href="/settings"
        className="p-2 -ml-2 rounded-lg hover:bg-accent transition-colors"
      >
        <ChevronLeft className="h-5 w-5" />
      </Link>
      <h2 className="text-xl font-bold tracking-tight">Language & Region</h2>
    </div>
  );

  const selectedLanguageName =
    FULL_LANGUAGES.find((l) => l.code === language)?.name ??
    FULL_LANGUAGES.find((l) => language.startsWith(l.code))?.name ??
    "English";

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
        <SettingsLoadError onRetry={() => setReloadKey((k) => k + 1)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      {saved && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-600 text-sm">
          <Check className="h-4 w-4" />
          Preferences saved
        </div>
      )}

      <div className="card p-6 space-y-4">
        <div className="space-y-2">
          <label htmlFor="language" className="text-sm font-medium">
            Language
          </label>
          <SearchableSelect
            value={language}
            onChange={setLanguage}
            placeholder="Select language"
            searchPlaceholder="Search languages…"
            options={FULL_LANGUAGES.map((l) => ({
              value: l.code,
              label:
                l.nativeName && l.nativeName !== l.name
                  ? `${l.name} (${l.nativeName})`
                  : l.name,
              keywords: `${l.name} ${l.nativeName ?? ""}`,
            }))}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="region" className="text-sm font-medium">
            Region
          </label>
          <SearchableSelect
            value={region}
            onChange={setRegion}
            placeholder="Select country"
            searchPlaceholder="Search countries…"
            options={FULL_REGIONS.map((r) => ({
              value: r.code,
              label: r.name,
            }))}
          />
        </div>
      </div>

      {/* Mirrors mobile's ContentLanguagePreferenceSelector so the wording
          (including the subtitle/dub caveat) cannot drift between platforms. */}
      <div className="card p-6 space-y-3">
        <div className="space-y-1">
          <p className="text-sm font-medium">Original language of titles</p>
          <p className="text-xs text-muted-foreground">
            Choose which titles appear based on the language they were originally
            made in.
          </p>
        </div>
        {(
          [
            ["ANY", "Any language", "Show titles in any language."],
            [
              "PREFER_SELECTED",
              `Mostly ${selectedLanguageName}`,
              `Prefer titles originally made in ${selectedLanguageName}, without hiding others.`,
            ],
            [
              "ONLY_SELECTED",
              `Only ${selectedLanguageName}`,
              `Only titles originally made in ${selectedLanguageName} will be shown. Titles in other languages are hidden even if subtitles or dubs are available.`,
            ],
          ] as const
        ).map(([value, label, description]) => (
          <label
            key={value}
            className="flex items-start gap-3 p-3 rounded-xl border border-border cursor-pointer hover:bg-accent/50 transition-colors"
          >
            <input
              type="radio"
              name="contentLanguagePreference"
              checked={contentLanguagePreference === value}
              disabled={clpSaving}
              onChange={() => handleContentLanguagePreference(value)}
              className="mt-0.5"
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-medium">{label}</span>
              <span className="block text-xs text-muted-foreground">
                {description}
              </span>
            </span>
          </label>
        ))}
        {clpSaved && (
          <p className="text-xs text-green-600 flex items-center gap-1">
            <Check className="h-3.5 w-3.5" /> Language preference saved
          </p>
        )}
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="btn-primary w-full h-11"
      >
        {saving ? (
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
