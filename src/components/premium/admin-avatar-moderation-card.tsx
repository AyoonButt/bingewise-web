"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, ShieldAlert, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";

interface AvatarReportRow {
  userId: number;
  username: string;
  name: string | null;
  reportCount: number;
  lastReportedAt: string | null;
  reason: string | null;
}

/**
 * Admin-only avatar report queue. Renders nothing for non-admins (the backend
 * answers 403), so it is safe to mount unconditionally.
 */
export function AdminAvatarModerationCard() {
  const [rows, setRows] = useState<AvatarReportRow[] | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await apiClient<AvatarReportRow[]>(
        "/api/admin/avatar-reports"
      );
      setRows(data ?? []);
    } catch {
      setRows(null);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const takedown = async (userId: number) => {
    setBusyId(userId);
    setError("");
    try {
      // Admin-protected endpoint; also resolves that user's open reports.
      await apiClient<null>(`/api/profile/avatar/${userId}`, {
        method: "DELETE",
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Takedown failed");
    } finally {
      setBusyId(null);
    }
  };

  if (!rows || rows.length === 0) return null;

  return (
    <div className="card space-y-3 p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10">
          <ShieldAlert className="h-5 w-5 text-destructive" />
        </div>
        <div>
          <p className="text-sm font-medium">Avatar reports</p>
          <p className="text-xs text-muted-foreground">
            {rows.length} account{rows.length === 1 ? "" : "s"} awaiting review
          </p>
        </div>
      </div>

      <div className="divide-y divide-border">
        {rows.map((row) => (
          <div key={row.userId} className="flex items-center gap-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">@{row.username}</p>
              <p className="truncate text-xs text-muted-foreground">
                {row.reportCount} report{row.reportCount === 1 ? "" : "s"}
                {row.reason ? ` · ${row.reason}` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void takedown(row.userId)}
              disabled={busyId === row.userId}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-destructive/30 px-3 text-xs text-destructive hover:bg-destructive/5 disabled:opacity-50"
            >
              {busyId === row.userId ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              Remove avatar
            </button>
          </div>
        ))}
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
