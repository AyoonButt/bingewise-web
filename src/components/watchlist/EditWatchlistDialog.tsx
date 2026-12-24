"use client";

import { useEffect, useState } from "react";
import { FolderOpen, Loader2, Pin, X } from "lucide-react";
import { useEntitlement } from "@/hooks/use-entitlement";
import { ProLock } from "@/components/premium/pro-lock";
import { WATCHLIST_PALETTE, parseCoverColor } from "./palette";

interface EditWatchlistDialogProps {
  open: boolean;
  name: string;
  description: string | null;
  coverColor: string | null;
  pinned: boolean;
  folder: string | null;
  isSaving: boolean;
  error?: string | null;
  onClose: () => void;
  onSave: (patch: {
    name?: string;
    description?: string | null;
    coverColor?: string | null;
    pinned?: boolean;
    folder?: string | null;
  }) => void;
}

/** Edit a watchlist's title, description, accent color and Pro list tools. */
export function EditWatchlistDialog({
  open,
  name: initialName,
  description: initialDescription,
  coverColor,
  pinned: initialPinned,
  folder: initialFolder,
  isSaving,
  error,
  onClose,
  onSave,
}: EditWatchlistDialogProps) {
  const { isPro } = useEntitlement();
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription ?? "");
  const [color, setColor] = useState(parseCoverColor(coverColor));
  const [pinned, setPinned] = useState(initialPinned);
  const [folder, setFolder] = useState(initialFolder ?? "");

  useEffect(() => {
    if (open) {
      setName(initialName);
      setDescription(initialDescription ?? "");
      setColor(parseCoverColor(coverColor));
      setPinned(initialPinned);
      setFolder(initialFolder ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose, isSaving]);

  if (!open) return null;

  const dirty =
    name.trim() !== initialName ||
    description.trim() !== (initialDescription ?? "") ||
    color !== parseCoverColor(coverColor) ||
    pinned !== initialPinned ||
    folder.trim() !== (initialFolder ?? "");
  const canSave = name.trim().length > 0 && dirty && !isSaving;

  const handleSave = () => {
    if (!canSave) return;
    const patch: {
      name?: string;
      description?: string | null;
      coverColor?: string | null;
      pinned?: boolean;
      folder?: string | null;
    } = {};
    if (name.trim() !== initialName) patch.name = name.trim();
    if (description.trim() !== (initialDescription ?? "")) {
      patch.description = description.trim() || null;
    }
    if (color !== parseCoverColor(coverColor)) patch.coverColor = color;
    if (pinned !== initialPinned) patch.pinned = pinned;
    if (folder.trim() !== (initialFolder ?? "")) {
      patch.folder = folder.trim() || null;
    }
    onSave(patch);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 animate-in fade-in duration-200"
        onClick={isSaving ? undefined : onClose}
      />
      <div className="relative w-full max-w-md bg-background border border-border rounded-2xl p-5 space-y-4 animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg">Edit Watchlist</h3>
          <button
            onClick={onClose}
            disabled={isSaving}
            className="p-1 rounded-full hover:bg-accent transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="edit-watchlist-name">
            Name
          </label>
          <input
            id="edit-watchlist-name"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-base"
            maxLength={60}
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="edit-watchlist-description">
            Description <span className="text-muted-foreground">(optional)</span>
          </label>
          <textarea
            id="edit-watchlist-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this list about?"
            className="input-base min-h-[70px] resize-none"
            maxLength={200}
          />
        </div>

        <div className="space-y-2">
          <span className="text-sm font-medium">Accent color</span>
          <div className="flex flex-wrap gap-2">
            {WATCHLIST_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-label={`Use color ${c}`}
                className="h-8 w-8 rounded-full transition-transform hover:scale-105"
                style={{
                  backgroundColor: c,
                  transform: color === c ? "scale(1.15)" : undefined,
                  boxShadow: color === c ? `0 0 0 3px ${c}66` : undefined,
                }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-border p-3">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-sm font-medium">
              <Pin className="h-4 w-4" />
              Pin to top
            </span>
            {!isPro && <ProLock label="Pro" feature="list-tools" />}
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">
              Pinned lists appear first in My Lists.
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={pinned}
              disabled={!isPro}
              onClick={() => setPinned((value) => !value)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                pinned ? "bg-primary" : "bg-muted"
              } disabled:opacity-50`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  pinned ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <div className="space-y-1 border-t border-border pt-3">
            <label
              className="flex items-center gap-2 text-sm font-medium"
              htmlFor="edit-watchlist-folder"
            >
              <FolderOpen className="h-4 w-4" />
              Folder
              {!isPro && <ProLock label="Pro" feature="list-tools" />}
            </label>
            <input
              id="edit-watchlist-folder"
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              disabled={!isPro}
              placeholder="e.g. Sci-fi marathon"
              className="input-base disabled:opacity-50"
              maxLength={100}
            />
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex gap-3 pt-1">
          <button onClick={onClose} disabled={isSaving} className="btn-outline flex-1 h-10">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!canSave}
            className="btn-primary flex-1 h-10 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
