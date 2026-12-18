"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type DragEvent,
} from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  Bookmark,
  Check,
  ChevronLeft,
  Copy,
  Globe,
  GripVertical,
  Image as ImageIcon,
  ListChecks,
  Loader2,
  Lock,
  LogIn,
  Pencil,
  Share2,
  Trash2,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { useWatchlistDetail } from "@/hooks/use-watchlist-detail";
import { useBatchTitleTracking } from "@/hooks/use-title-tracking";
import { toTrackingKey } from "@/lib/title-tracking";
import { useTouchReorder } from "@/hooks/use-touch-reorder";
import { WatchlistItemCard } from "@/components/watchlist/WatchlistItemCard";
import { EditWatchlistDialog } from "@/components/watchlist/EditWatchlistDialog";
import { parseCoverColor } from "@/components/watchlist/palette";
import { cloneWatchlist, getWatchlists, getWatchlistShareInfo, acceptWatchlistInvite } from "@/lib/watchlist";
import { ShareDialog } from "@/components/share/ShareDialog";
import { StoryCardSheet } from "@/components/watchlist/StoryCardSheet";
import { Send as SendIcon } from "lucide-react";
import { cn, siteUrl } from "@/lib/utils";
import { parseWatchlistSegment, watchlistPath } from "@/lib/watchlist-slug";
import { matchWatchlistTopics } from "@/lib/watchlist-topics";
import { MobileAppBanner } from "@/components/mobile-app-banner";
import { CollaboratorsRow } from "@/components/watchlist/CollaboratorsRow";
import { ManageMembersModal } from "@/components/watchlist/ManageMembersModal";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";
import type { Watchlist, WatchlistDetailResponse } from "@/types/watchlist";

export default function WatchlistDetailPage({
  initialData,
}: {
  initialData?: WatchlistDetailResponse | null;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <WatchlistDetailInner initialData={initialData} />
    </Suspense>
  );
}

function WatchlistDetailInner({
  initialData,
}: {
  initialData?: WatchlistDetailResponse | null;
}) {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const user = useAuthStore((s) => s.user);
  // Route segment is "{slug}-{id}" (canonical) or a bare numeric id (legacy).
  const rawSegment = Array.isArray(params.id) ? params.id[0] : params.id;
  const watchlistId = parseWatchlistSegment(rawSegment ?? "")?.id ?? NaN;
  // Secret share-link token — grants access to private shared lists.
  const shareToken = searchParams.get("st");
  // Invite token — auto-adds logged-in user as collaborator.
  const inviteToken = searchParams.get("invite");
  const {
    detail,
    isLoading,
    isDeleting,
    error,
    updateError,
    reorderError,
    metaSaving,
    removeItem,
    reorderItems,
    bulkRemoveItems,
    bulkMoveItems,
    togglePublic,
    updateMeta,
    deleteList,
    refresh,
  } = useWatchlistDetail(watchlistId, shareToken, inviteToken, initialData);
  const [showEdit, setShowEdit] = useState(false);

  // Auto-accept invite for logged-in users
  useEffect(() => {
    if (inviteToken && user && !isLoading) {
      const watchlist = detail?.watchlist;
      const isAlreadyMember = watchlist?.isOwner || detail?.collaborators?.some((c) => c.userId === user.userId);
      if (!isAlreadyMember) {
        acceptWatchlistInvite(watchlistId, inviteToken).catch(console.error);
        refresh();
      }
      const newUrl = window.location.pathname;
      router.replace(newUrl, { scroll: false });
    }
  }, [inviteToken, user, isLoading, detail, watchlistId, refresh, router]);

  const items = useMemo(() => detail?.items ?? [], [detail]);
  const trackingKeys = useMemo(
    () => items.map((item) => toTrackingKey(item)),
    [items]
  );
  const { entries: trackingEntries } = useBatchTitleTracking(
    user?.userId,
    trackingKeys
  );

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSend, setShowSend] = useState(false);
  const [showManage, setShowManage] = useState(false);
  const [showStoryCard, setShowStoryCard] = useState(false);

  const watchlist = detail?.watchlist;
  const collaborators = detail?.collaborators ?? [];
  const isOwner =
    !!watchlist &&
    (watchlist.isOwner ||
      watchlist.userId === user?.userId ||
      watchlist.ownerId === user?.userId);
  const isCollaborator =
    !!user && collaborators.some((c) => c.userId === user.userId);
  const isMember = isOwner || isCollaborator;

  // ── Touch reorder ──────────────────────────────────────────────────────
  // Works on mobile (touch) and desktop (mouse) via pointer events
  const ITEM_HEIGHT = 280; // approximate card height in px
  const ITEM_GAP = 16; // gap-4 = 16px

  const { itemsContainerRef, handlePointerDown, draggingIndex, dragOffset, dropTargetIndex } = useTouchReorder({
    onReorder: async (fromIndex, toIndex) => {
      if (fromIndex === toIndex) return;
      const next = [...items];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      await reorderItems(next.map((i) => i.id)).catch(() => {});
    },
    getItemCount: () => items.length,
    itemHeight: ITEM_HEIGHT,
    gap: ITEM_GAP,
  });

  // ── Reorder mode (HTML5 drag for desktop) ──────────────────────────────
  const [reorderMode, setReorderMode] = useState(false);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);

  // ── Bulk edit mode (Pro list tool) ─────────────────────────────────────
  const [selectMode, setSelectMode] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState<Set<number>>(new Set());
  const [moveTargetId, setMoveTargetId] = useState("");
  const [myLists, setMyLists] = useState<Watchlist[]>([]);
  const [bulkError, setBulkError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectMode || !user) return;
    getWatchlists(user.userId)
      .then(setMyLists)
      .catch(() => setMyLists([]));
  }, [selectMode, user]);

  const toggleSelected = (itemId: number) => {
    setSelectedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  };

  const handleBulkRemove = async () => {
    if (selectedItemIds.size === 0) return;
    const label = selectedItemIds.size === 1 ? "item" : "items";
    if (!window.confirm(`Remove ${selectedItemIds.size} ${label} from this list?`)) {
      return;
    }
    setBulkError(null);
    try {
      await bulkRemoveItems([...selectedItemIds]);
      setSelectedItemIds(new Set());
      setSelectMode(false);
    } catch (e) {
      setBulkError(e instanceof Error ? e.message : "Bulk remove failed");
    }
  };

  const handleBulkMove = async () => {
    const target = Number(moveTargetId);
    if (!target || selectedItemIds.size === 0) return;
    setBulkError(null);
    try {
      const result = await bulkMoveItems([...selectedItemIds], target);
      if (result.skipped > 0) {
        setBulkError(
          `${result.moved} moved · ${result.skipped} already in the target list`
        );
      }
      setSelectedItemIds(new Set());
      setSelectMode(false);
      setMoveTargetId("");
    } catch (e) {
      setBulkError(e instanceof Error ? e.message : "Bulk move failed");
    }
  };

  const handleDragStart = useCallback((id: number, e: DragEvent) => {
    setDraggingId(id);
    e.dataTransfer.effectAllowed = "move";
  }, []);

  const handleDragOver = useCallback((id: number, e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverId(id);
  }, []);

  const handleDrop = useCallback(
    (id: number, e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const fromId = draggingId;
      setDraggingId(null);
      setDragOverId(null);
      if (fromId == null || fromId === id) return;
      const from = items.findIndex((i) => i.id === fromId);
      const to = items.findIndex((i) => i.id === id);
      if (from < 0 || to < 0) return;
      const next = [...items];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      void reorderItems(next.map((i) => i.id)).catch(() => {});
    },
    [draggingId, items, reorderItems]
  );

  const handleDragEnd = useCallback(() => {
    setDraggingId(null);
    setDragOverId(null);
  }, []);

  // Resolves the share URL for notifications: owners/collaborators mint a secret link;
  // other viewers reuse the current URL (which already carries ?st=).
  const getShareLink = useCallback(async () => {
    const currentPath = window.location.pathname + window.location.search;
    if (isMember) {
      // Members (owner/collaborator) MUST get a secret-link token for private lists.
      // No silent fallback — a token-less link would 403 for recipients.
      const info = await getWatchlistShareInfo(watchlistId);
      return info?.deepLink || siteUrl(currentPath);
    }
    // Non-members share their own access context (URL already carries ?st=).
    return siteUrl(currentPath);
  }, [isMember, watchlistId]);
  const [isCloning, setIsCloning] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(null), 2500);
  };

  const handleShare = async () => {
    try {
      let url = siteUrl(window.location.pathname + window.location.search);
      try {
        const info = await getWatchlistShareInfo(watchlistId);
        if (info?.deepLink) url = info.deepLink;
      } catch {
        // fall back to current URL
      }
      if (navigator.share) {
        await navigator.share({
          title: watchlist?.name ?? "Watchlist",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        showNotice("Link copied to clipboard");
      }
    } catch {
      // user cancelled share
    }
  };

  const handleClone = async () => {
    // Guest mode: prompt sign-up instead of cloning
    if (!user) {
      useUiStore.getState().openSignupPrompt();
      return;
    }
    setIsCloning(true);
    try {
      const result = await cloneWatchlist(watchlistId, shareToken ?? undefined);
      router.push(watchlistPath(result.watchlist.id, result.watchlist.name));
    } catch {
      showNotice("Failed to clone watchlist");
    } finally {
      setIsCloning(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteList();
      router.push("/watchlists");
    } catch {
      setShowDeleteConfirm(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-8 rounded-lg bg-muted animate-pulse" />
        <div className="h-32 rounded-2xl bg-muted animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="aspect-[2/3] rounded-xl bg-muted animate-pulse" />
              <div className="h-3 bg-muted rounded w-3/4 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error || !detail || !watchlist) {
    return (
      <div className="text-center py-16 space-y-3">
        <p className="text-muted-foreground">{error || "Watchlist not found"}</p>
        <Link
          href="/watchlists"
          aria-label="Back to Lists"
          className="p-2 rounded-lg hover:bg-accent transition-colors inline-flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
      </div>
    );
  }

  const color = parseCoverColor(watchlist.coverColor);

  return (
    <PullToRefresh onRefresh={refresh} refreshing={isLoading}>
      <div className="space-y-6">
        <div className="flex items-center gap-2">
        <Link
          href="/watchlists"
          className="p-2 -ml-2 rounded-lg hover:bg-accent transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <h2 className="text-xl font-bold tracking-tight flex-1">Watchlist</h2>
        {isMember && items.length > 1 && (
          <div className="flex gap-1 p-1 rounded-xl bg-muted">
            <button
              onClick={() => {
                setReorderMode((v) => !v);
                setSelectMode(false);
                setSelectedItemIds(new Set());
              }}
              aria-label={reorderMode ? "Done reordering" : "Reorder items"}
              aria-pressed={reorderMode}
              className={cn(
                "p-1.5 rounded-lg transition-colors",
                reorderMode
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {reorderMode ? (
                <Check className="h-4 w-4" />
              ) : (
                <GripVertical className="h-4 w-4" />
              )}
            </button>
            <button
              onClick={() => {
                setSelectMode((v) => !v);
                setReorderMode(false);
                setSelectedItemIds(new Set());
              }}
              aria-label={selectMode ? "Done selecting" : "Select items"}
              aria-pressed={selectMode}
              className={cn(
                "p-1.5 rounded-lg transition-colors",
                selectMode
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {selectMode ? (
                <Check className="h-4 w-4" />
              ) : (
                <ListChecks className="h-4 w-4" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Cover banner */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${color}, ${color}99)`,
        }}
      >
        <div className="p-5 sm:p-6 space-y-1">
          <h1 className="text-2xl font-bold text-white">{watchlist.name}</h1>
          {watchlist.description && (
            <p className="text-sm text-white/80">{watchlist.description}</p>
          )}
        </div>
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
        {!isOwner && watchlist.ownerName && (
          <span>by {watchlist.ownerName}</span>
        )}
        <span>
          {watchlist.itemCount} {watchlist.itemCount === 1 ? "item" : "items"}
        </span>
        {isOwner ? (
          <button
            onClick={togglePublic}
            className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
          >
            {watchlist.isPublic ? (
              <Globe className="h-4 w-4" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            {watchlist.isPublic ? "Public. Make private" : "Private. Make public"}
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5">
            {watchlist.isPublic ? (
              <Globe className="h-4 w-4" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            {watchlist.isPublic ? "Public" : "Private"}
          </span>
        )}
      </div>

      {/* Collaborators row */}
      <CollaboratorsRow
        ownerName={watchlist.ownerName}
        ownerAvatarUrl={watchlist.ownerAvatarUrl}
        collaborators={detail.collaborators ?? []}
        onManageClick={() => setShowManage(true)}
      />

      <ManageMembersModal
        open={showManage}
        onOpenChange={setShowManage}
        watchlistId={watchlistId}
        isOwner={isOwner}
        ownerName={watchlist.ownerName}
        ownerAvatarUrl={watchlist.ownerAvatarUrl}
        collaborators={detail.collaborators ?? []}
        onChanged={refresh}
      />

      {updateError && (
        <p className="text-sm text-destructive">{updateError}</p>
      )}

      {/* Actions */}
      {isMember ? (
        <div className="flex gap-3">
          {isOwner && (
            <button
              onClick={() => setShowEdit(true)}
              className="btn-outline flex-1 h-10 flex items-center justify-center gap-2 text-xs sm:text-sm whitespace-nowrap"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>
          )}
          <button
            onClick={handleShare}
            className="btn-outline flex-1 h-10 flex items-center justify-center gap-2 text-xs sm:text-sm whitespace-nowrap"
          >
            <Share2 className="h-4 w-4" />
            Share Link
          </button>
          {isOwner && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              disabled={isDeleting}
              className="flex-1 h-10 rounded-xl border border-destructive/30 text-destructive text-xs sm:text-sm font-medium flex items-center justify-center gap-2 hover:bg-destructive/5 transition-colors disabled:opacity-50"
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Delete
            </button>
          )}
        </div>
      ) : (
        <button
          onClick={handleClone}
          disabled={isCloning}
          className="btn-primary w-full h-10 flex items-center justify-center gap-2 text-sm disabled:opacity-50"
        >
          {isCloning ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          Add to My Lists
        </button>
      )}

      {/* Story card — server-rendered share image (mirrors the mobile feature) */}
      {detail.items.length > 0 && (
        <button
          onClick={() => setShowStoryCard(true)}
          className="btn-outline w-full h-10 flex items-center justify-center gap-2 text-sm"
        >
          <ImageIcon className="h-4 w-4" />
          Share story card
        </button>
      )}

      {/* Topic links — internal linking into the /watchlists/[topic] hubs */}
      {watchlist &&
        (() => {
          const topics = matchWatchlistTopics(watchlist);
          if (topics.length === 0) return null;
          return (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground">More lists like this:</span>
              {topics.map((topic) => (
                <Link
                  key={topic.slug}
                  href={`/watchlists/${topic.slug}`}
                  className="inline-flex h-8 items-center rounded-full border border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                >
                  {topic.label}
                </Link>
              ))}
            </div>
          );
        })()}

      {notice && <p className="text-sm text-center text-primary">{notice}</p>}
      {error && <p className="text-sm text-destructive text-center">{error}</p>}
      {reorderError && (
        <p className="text-sm text-destructive text-center">{reorderError}</p>
      )}

      {/* Send via notification — any signed-in viewer */}
      {user && (
        <button
          onClick={() => setShowSend(true)}
          className="btn-outline w-full h-10 flex items-center justify-center gap-2 text-sm"
        >
          <SendIcon className="h-4 w-4" />
          Send to a friend
        </button>
      )}

      {showStoryCard && watchlist && (
        <StoryCardSheet
          watchlistId={watchlistId}
          watchlistName={watchlist.name}
          onClose={() => setShowStoryCard(false)}
        />
      )}

      {showSend && watchlist && (
        <ShareDialog
          postId={0}
          postTitle={watchlist.name}
          postMediaType={null}
          onClose={() => setShowSend(false)}
          watchlistTarget={{
            id: watchlistId,
            name: watchlist.name,
            getLink: getShareLink,
            isOwner,
          }}
        />
      )}

      {/* Items */}
      {detail.items.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-muted mx-auto flex items-center justify-center">
            <Bookmark className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground">
            {isMember
              ? "Nothing in this list yet. Add titles from any poster page."
              : "This watchlist is empty."}
          </p>
          {isMember && (
            <Link href="/explore" className="btn-primary inline-flex">
              Explore titles
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Invite-only join prompt for unauthenticated users */}
          {!user && inviteToken && (
            <div className="card p-6 text-center space-y-4 bg-primary/5 border-primary/20">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                <Bookmark className="h-6 w-6 text-primary" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-semibold">Join this watchlist</h3>
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium">{watchlist?.name}</span> invited you to collaborate.
                  {watchlist?.description && <span className="ml-2">“{watchlist.description}”</span>}
                </p>
<p className="text-xs text-muted-foreground">
              {watchlist?.itemCount} {watchlist?.itemCount === 1 ? "title" : "titles"} &bull; {collaborators.length} collaborators
            </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 justify-center">
                <Link
                  href={`/auth/login?invite=${encodeURIComponent(inviteToken!)}&watchlistId=${watchlistId}`}
                  className="btn-primary flex-1 h-10 flex items-center justify-center gap-2"
                >
                  <LogIn className="h-4 w-4" />
                  Sign in to join
                </Link>
                <Link
                  href={`/auth/register?invite=${encodeURIComponent(inviteToken!)}&watchlistId=${watchlistId}`}
                  className="btn-outline flex-1 h-10"
                >
                  Create account & join
                </Link>
              </div>
            </div>
          )}
          {reorderMode && (
            <p className="text-xs text-muted-foreground text-center">
              Drag cards to reorder &mdash; order saves automatically.
            </p>
          )}
          {selectMode && (
            <div className="card flex flex-col gap-2 p-3 sm:flex-row sm:items-center">
              <p className="flex-1 text-sm font-medium">
                {selectedItemIds.size} selected
              </p>
              <select
                value={moveTargetId}
                onChange={(e) => setMoveTargetId(e.target.value)}
                className="input-base h-9 text-sm sm:w-44"
                aria-label="Move selected items to list"
              >
                <option value="">Move to…</option>
                {myLists
                  .filter((list) => list.id !== watchlistId && list.isOwner)
                  .map((list) => (
                    <option key={list.id} value={list.id}>
                      {list.name}
                    </option>
                  ))}
              </select>
              <button
                onClick={() => void handleBulkMove()}
                disabled={!moveTargetId || selectedItemIds.size === 0}
                className="h-9 rounded-xl border border-border px-3 text-sm font-medium hover:bg-muted/50 disabled:opacity-50"
              >
                Move
              </button>
              <button
                onClick={() => void handleBulkRemove()}
                disabled={selectedItemIds.size === 0}
                className="h-9 rounded-xl border border-destructive/30 px-3 text-sm font-medium text-destructive hover:bg-destructive/5 disabled:opacity-50"
              >
                Remove
              </button>
              <button
                onClick={() => {
                  setSelectMode(false);
                  setSelectedItemIds(new Set());
                }}
                className="h-9 rounded-xl px-3 text-sm text-muted-foreground hover:text-foreground"
              >
                Done
              </button>
            </div>
          )}
          {bulkError && (
            <p className="text-sm text-destructive text-center">{bulkError}</p>
          )}
<div ref={itemsContainerRef} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {detail.items.map((item, index) => {
              const canRemove =
                isOwner || (!!user && item.addedBy === user.userId);
              const key = toTrackingKey(item);
              const trackingEntry =
                !!user && (isOwner || item.addedBy === user.userId)
                  ? (trackingEntries[`${key.tmdbId}:${key.mediaType}`] ?? null)
                  : null;
              return (
<WatchlistItemCard
                  key={item.id}
                  item={item}
                  canRemove={canRemove}
                  onRemove={removeItem}
                  trackingEntry={trackingEntry}
                  selection={
                    selectMode
                      ? {
                          selected: selectedItemIds.has(item.id),
                          onToggle: () => toggleSelected(item.id),
                        }
                      : undefined
                  }
reorder={
                      reorderMode
                        ? {
                            rank: index + 1,
                            dragging: draggingId === item.id,
                            dragOver:
                              dragOverId === item.id && draggingId !== item.id,
                            onDragStart: (e) => handleDragStart(item.id, e),
                            onDragOver: (e) => handleDragOver(item.id, e),
                            onDrop: (e) => handleDrop(item.id, e),
                            onDragEnd: handleDragEnd,
                            // Touch/pointer reorder
                            onPointerDown: (e) => handlePointerDown(e, index),
                            isTouchDragging: draggingIndex === index,
                            touchDragOffset: draggingIndex === index ? dragOffset : undefined,
                          }
                        : undefined
                    }
                />
              );
            })}
          </div>
        </>
      )}

      {/* Delete confirm */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 animate-in fade-in duration-200"
            onClick={() => !isDeleting && setShowDeleteConfirm(false)}
          />
          <div className="relative w-full max-w-sm bg-background border border-border rounded-2xl p-5 space-y-4 animate-in fade-in zoom-in duration-200">
            <h3 className="font-semibold">Delete watchlist?</h3>
            <p className="text-sm text-muted-foreground">
              &ldquo;{watchlist.name}&rdquo; and its {watchlist.itemCount}{" "}
              {watchlist.itemCount === 1 ? "item" : "items"} will be permanently
              deleted.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="btn-outline flex-1 h-10"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 h-10 rounded-xl bg-destructive text-destructive-foreground text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isDeleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      <EditWatchlistDialog
        open={showEdit}
        name={detail?.watchlist.name ?? ""}
        description={detail?.watchlist.description ?? null}
        coverColor={detail?.watchlist.coverColor ?? null}
        pinned={detail?.watchlist.pinned ?? false}
        folder={detail?.watchlist.folder ?? null}
        isSaving={metaSaving}
        error={updateError}
        onClose={() => setShowEdit(false)}
        onSave={(patch) => {
          updateMeta(patch)
            .then(() => setShowEdit(false))
            .catch(() => {});
        }}
      />
      {(shareToken || !isOwner) && <MobileAppBanner />}
    </div>
    </PullToRefresh>
  );
}
