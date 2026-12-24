"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Copy, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { useEntitlement } from "@/hooks/use-entitlement";
import { ProLock } from "@/components/premium/pro-lock";
import {
  disableCalendarFeed,
  getCalendarLink,
  getCalendarPreview,
  rotateCalendarFeed,
  type CalendarPreviewEvent,
} from "@/lib/alerts";

/**
 * Pro alert controls: a subscribable ICS feed of upcoming seasons and movie
 * releases. The URL is a bearer secret, so it can be rotated or disabled here.
 */
export function CalendarFeedCard() {
  const { isPro } = useEntitlement();
  const [url, setUrl] = useState<string | null>(null);
  const [preview, setPreview] = useState<CalendarPreviewEvent[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (isPro) return;
    let cancelled = false;
    getCalendarPreview()
      .then((events) => {
        if (!cancelled) setPreview(events);
      })
      .catch(() => {
        if (!cancelled) setPreview([]);
      });
    return () => {
      cancelled = true;
    };
  }, [isPro]);

  const load = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      setUrl(await getCalendarLink());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load calendar feed");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (isPro) void load();
  }, [isPro, load]);

  const copy = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Copied");
    } catch {
      setNotice("Couldn't copy — select the link instead");
    }
  };

  const rotate = async () => {
    setBusy(true);
    setError("");
    try {
      setUrl(await rotateCalendarFeed());
      setNotice("New link created — the old one stopped working");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not rotate link");
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    setError("");
    try {
      await disableCalendarFeed();
      setUrl(null);
      setNotice("Calendar feed disabled");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not disable feed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card space-y-3 p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <CalendarDays className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">Calendar feed</p>
            <p className="text-xs text-muted-foreground">
              Upcoming seasons and releases in your calendar app
            </p>
          </div>
        </div>
        {!isPro && <ProLock feature="alerts" />}
      </div>

      {!isPro ? (
        <div className="space-y-3">
          <div className="space-y-1.5 rounded-xl border border-border p-3">
            <p className="text-xs font-medium text-muted-foreground">
              Your next releases
            </p>
            {preview === null ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" />
                Loading…
              </div>
            ) : preview.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No upcoming releases from your subscriptions yet.
              </p>
            ) : (
              preview.map((event) => (
                <div
                  key={`${event.mediaType}:${event.tmdbId}`}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="truncate">{event.title}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {event.date}
                  </span>
                </div>
              ))
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Subscribe to your alerts with{" "}
            <Link href="/pricing" className="text-primary underline">
              BingeWise Pro
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {url ? (
            <>
              <input
                readOnly
                value={url}
                onFocus={(e) => e.currentTarget.select()}
                className="input-base text-xs"
                aria-label="Calendar feed URL"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void copy()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:bg-muted/50"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
                <button
                  type="button"
                  onClick={() => void rotate()}
                  disabled={busy}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:bg-muted/50 disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Rotate
                </button>
                <button
                  type="button"
                  onClick={() => void disable()}
                  disabled={busy}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-muted-foreground hover:text-destructive disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Disable
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => void load()}
              disabled={busy}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium hover:bg-muted/50 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CalendarDays className="h-3.5 w-3.5" />}
              Create calendar link
            </button>
          )}
          {notice && <p className="text-xs text-primary">{notice}</p>}
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
      )}
    </div>
  );
}
