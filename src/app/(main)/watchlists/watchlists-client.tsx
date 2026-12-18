"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, Compass, ListChecks, Plus, Search } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { useWatchlists } from "@/hooks/use-watchlists";
import { usePublicWatchlists } from "@/hooks/use-public-watchlists";
import { WatchlistCard } from "@/components/watchlist/WatchlistCard";
import { CreateWatchlistDialog } from "@/components/watchlist/CreateWatchlistDialog";
import { TrackingTab } from "@/components/tracking/TrackingTab";
import { isTitleTrackingEnabled } from "@/lib/session";
import { cn } from "@/lib/utils";
import type { Watchlist } from "@/types/watchlist";
import { countWatchlistsByTopic } from "@/lib/watchlist-topics";

type Tab = "discover" | "mine" | "tracking";

export default function WatchlistsClient({
  initialPublicWatchlists,
  initialFetchOk,
  initialPreviewPosters,
}: {
  initialPublicWatchlists: Watchlist[];
  initialFetchOk: boolean;
  initialPreviewPosters: Record<number, string[]>;
}) {
  const user = useAuthStore((s) => s.user);
  const authStatus = useAuthStore((s) => s.authStatus);
  const openSignupPrompt = useUiStore((s) => s.openSignupPrompt);
  const { watchlists, isLoading, isCreating, error, createList } = useWatchlists(
    user?.userId
  );
  // Guests land on Discover. Signed-in users land on My Lists, but the auth
  // store is still "restoring" on the first client render — so default to
  // Discover (matches the server HTML) and flip to My Lists once auth resolves.
  // `userPickedTab` prevents yanking the tab if someone clicks before restore.
  const [tab, setTab] = useState<Tab>("discover");
  const [userPickedTab, setUserPickedTab] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const trackingEnabled = isTitleTrackingEnabled();

  useEffect(() => {
    if (userPickedTab) return;
    if (authStatus === "authenticated") {
      setTab("mine");
    } else if (authStatus === "guest") {
      setTab("discover");
    }
  }, [authStatus, userPickedTab]);

  const tabHint =
    tab === "tracking"
      ? "Track what you want to watch, what you're watching, and what you've finished."
      : tab === "mine"
        ? "Organize movies and TV shows into collections. Keep lists private or publish them so others can discover and clone them."
        : null;

  const handleCreateClick = () => {
    // Guest mode: prompt sign-up instead of opening the dialog
    if (!user) {
      openSignupPrompt();
      return;
    }
    setShowCreate(true);
  };

  const handleCreate = async (
    name: string,
    description: string | null,
    coverColor: string | null
  ) => {
    try {
      await createList(name, description, coverColor);
      setShowCreate(false);
    } catch {
      // keep dialog open; error shown inside it
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Movie &amp; TV Watchlists
          </h1>
          {tab === "discover" && (
            <p className="text-sm text-muted-foreground">
              Browse public watchlists for movies and TV shows, or create your
              own. BingeWise watchlists work across streaming services, and you
              can share or clone lists with friends.
            </p>
          )}
          {tabHint && (
            <p className="text-sm text-muted-foreground">{tabHint}</p>
          )}
        </div>
        {tab === "mine" && (
          <button
            onClick={handleCreateClick}
            className="btn-primary h-10 px-3.5 sm:px-4 flex items-center gap-2 text-sm whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>New List</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex p-1 rounded-xl bg-muted/60">
        <button
          onClick={() => { setUserPickedTab(true); setTab("discover"); }}
          className={cn(
            "flex-1 h-9 rounded-lg text-sm font-medium transition-colors inline-flex items-center justify-center gap-2",
            tab === "discover"
              ? "bg-background shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Compass className="h-4 w-4" />
          Discover
        </button>
        <button
          onClick={() => { setUserPickedTab(true); setTab("mine"); }}
          className={cn(
            "flex-1 h-9 rounded-lg text-sm font-medium transition-colors inline-flex items-center justify-center gap-2",
            tab === "mine"
              ? "bg-background shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Bookmark className="h-4 w-4" />
          My Lists
        </button>
        {trackingEnabled && (
          <button
            onClick={() => { setUserPickedTab(true); setTab("tracking"); }}
            className={cn(
              "flex-1 h-9 rounded-lg text-sm font-medium transition-colors inline-flex items-center justify-center gap-2",
              tab === "tracking"
                ? "bg-background shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <ListChecks className="h-4 w-4" />
            Tracking
          </button>
        )}
      </div>

      {tab === "tracking" && trackingEnabled ? (
        user ? (
          <TrackingTab userId={user.userId} />
        ) : (
          <TrackingGuest onCreateClick={handleCreateClick} />
        )
      ) : tab === "discover" ? (
        <DiscoverTab
          query={searchQuery}
          onQueryChange={setSearchQuery}
          initialResults={initialPublicWatchlists}
          initialFetchOk={initialFetchOk}
          initialPreviewPosters={initialPreviewPosters}
        />
      ) : (
        <MyListsTab
          watchlists={watchlists}
          isLoading={isLoading}
          isGuest={!user}
          onCreateClick={handleCreateClick}
        />
      )}

      <CreateWatchlistDialog
        open={showCreate}
        isCreating={isCreating}
        error={error}
        onClose={() => setShowCreate(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}

function DiscoverTab({
  query,
  onQueryChange,
  initialResults,
  initialFetchOk,
  initialPreviewPosters,
}: {
  query: string;
  onQueryChange: (q: string) => void;
  initialResults: Watchlist[];
  initialFetchOk: boolean;
  initialPreviewPosters: Record<number, string[]>;
}) {
  // Memoize the initial state so the hook's effect doesn't re-run on every render.
  const initial = useMemo(
    () => ({ results: initialResults, ok: initialFetchOk }),
    [initialResults, initialFetchOk]
  );
  const feed = usePublicWatchlists(query, initial);
  const topicsPresent = useMemo(
    () =>
      countWatchlistsByTopic(initialResults).sort(
        (a, b) => b.listCount - a.listCount
      ),
    [initialResults]
  );
  return (
    <div className="space-y-5">
      {!query.trim() && topicsPresent.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Browse by topic:
          </span>
          {topicsPresent.map(({ topic, listCount }) => (
            <Link
              key={topic.slug}
              href={`/watchlists/${topic.slug}`}
              className="inline-flex h-8 items-center rounded-full border border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              {topic.label} ({listCount})
            </Link>
          ))}
        </div>
      )}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search public lists…"
          className="input-base pl-10"
        />
      </div>

      {feed.isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card overflow-hidden">
              <div className="h-20 bg-muted animate-pulse" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-muted rounded w-2/3 animate-pulse" />
                <div className="h-3 bg-muted rounded w-1/3 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : feed.error ? (
        <p className="text-sm text-destructive text-center py-10">{feed.error}</p>
      ) : feed.results.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-muted mx-auto flex items-center justify-center">
            <Compass className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground">
            {query.trim()
              ? `No public lists match “${query.trim()}”.`
              : "No public lists yet. Make one of yours public to appear here."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {feed.results.map((w) => (
            <WatchlistCard
              key={w.id}
              watchlist={w}
              showSharedBy={false}
              initialPosters={!query.trim() ? initialPreviewPosters[w.id] : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function MyListsTab({
  watchlists,
  isLoading,
  isGuest,
  onCreateClick,
}: {
  watchlists: Watchlist[];
  isLoading: boolean;
  isGuest: boolean;
  onCreateClick: () => void;
}) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card overflow-hidden">
            <div className="h-20 bg-muted animate-pulse" />
            <div className="p-4 space-y-2">
              <div className="h-4 bg-muted rounded w-2/3 animate-pulse" />
              <div className="h-3 bg-muted rounded w-1/3 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isGuest) {
    return (
      <div className="text-center py-16 space-y-3">
        <div className="h-12 w-12 rounded-2xl bg-muted mx-auto flex items-center justify-center">
          <Bookmark className="h-6 w-6 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground max-w-xs mx-auto">
          Create a free account to build lists and save movies and shows.
        </p>
        <button
          onClick={onCreateClick}
          className="btn-primary h-10 px-4 inline-flex items-center gap-2 text-sm"
        >
          Sign up free
        </button>
      </div>
    );
  }

  if (watchlists.length === 0) {
    return (
      <div className="text-center py-16 space-y-3">
        <div className="h-12 w-12 rounded-2xl bg-muted mx-auto flex items-center justify-center">
          <Bookmark className="h-6 w-6 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground">
          No lists yet. Create one to save movies and shows.
        </p>
        <button
          onClick={onCreateClick}
          className="btn-primary h-10 px-4 inline-flex items-center gap-2 text-sm"
        >
          <Plus className="h-4 w-4" /> New list
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {[...watchlists]
        .sort(
          (a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt
        )
        .map((w) => (
          <WatchlistCard key={w.id} watchlist={w} />
        ))}
    </div>
  );
}

function TrackingGuest({ onCreateClick }: { onCreateClick: () => void }) {
  return (
    <div className="text-center py-16 space-y-3">
      <div className="h-12 w-12 rounded-2xl bg-muted mx-auto flex items-center justify-center">
        <ListChecks className="h-6 w-6 text-muted-foreground" />
      </div>
      <p className="text-muted-foreground max-w-xs mx-auto">
        Create a free account to track what you watch and build your history.
      </p>
      <button
        onClick={onCreateClick}
        className="btn-primary h-10 px-4 inline-flex items-center gap-2 text-sm"
      >
        Sign up free
      </button>
    </div>
  );
}
