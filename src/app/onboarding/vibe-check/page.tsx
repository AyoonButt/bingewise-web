"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ChevronLeft, Loader2, Sparkles } from "lucide-react";
import { useOnboardingStore } from "@/stores/onboarding-store";
import { fetchVibeSlate, parseGenreIds } from "@/lib/onboarding-preview";
import { VibeDeckEngine, type VibeSignal } from "@/lib/vibe-deck-engine";
import { tmdbImage } from "@/lib/tmdb";
import type { PostDto } from "@/types/post";
import { analytics } from "@/lib/analytics";

/**
 * Web vibe check — unified with mobile (VibeCheckScreen + VibeDeckEngine):
 * poster-only stacked deck (next two cards peek behind), three actions
 * (Not for me / Skip / Love it), adaptive cluster probing, deck widens
 * 6 → 8 only on weak signal (0 likes with ≥2 rejects), and the last
 * decision goes straight to taste calibration (no reveal screen).
 */
export default function VibeCheckPage() {
  const router = useRouter();
  const [deckPosts, setDeckPosts] = useState<PostDto[]>([]);
  const [cursor, setCursor] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const engineRef = useRef<VibeDeckEngine | null>(null);
  const interactedRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const posts = await fetchVibeSlate(reloadKey > 0);
      const slate = posts.filter((post) => post.posterPath);
      const state = useOnboardingStore.getState();
      const saved = state.vibeDeckProgress;

      // Resume mid-deck: replay saved cards + signals into a fresh engine so
      // taste weights/exposure match where the user left off (mobile parity).
      if (saved && saved.deck.length > 0 && !interactedRef.current) {
        const byTmdbId = new Map(slate.map((p) => [p.tmdbId, p]));
        const restoredCards = saved.deck
          .map((id) => byTmdbId.get(id))
          .filter((p): p is PostDto => Boolean(p));
        if (restoredCards.length === saved.deck.length) {
          if (saved.cursor >= saved.deck.length) {
            // Deck was completed before the tab closed — go straight on.
            state.markStepCompleted("vibe-check");
            router.replace("/onboarding/taste-calibration");
            return;
          }
          const signalsById = new Map<number, VibeSignal>();
          for (const [tmdbId, decision] of Object.entries(saved.decisions)) {
            signalsById.set(
              Number(tmdbId),
              decision === "liked" ? "LIKE" : "NOT_INTERESTED"
            );
          }
          engineRef.current = new VibeDeckEngine(
            slate,
            new Set(state.vibeExcludedTmdbIds),
            undefined,
            undefined,
            { cards: restoredCards, signalsById }
          );
          setDeckPosts(restoredCards);
          setCursor(Math.min(saved.cursor, restoredCards.length - 1));
          setLoading(false);
          return;
        }
      }

      const engine = new VibeDeckEngine(slate, new Set(state.vibeExcludedTmdbIds));
      engineRef.current = engine;
      const first = engine.nextCard();
      if (first) {
        setDeckPosts([first]);
        state.setVibeDeckProgress({
          deck: [first.tmdbId],
          cursor: 0,
          decisions: {},
        });
      } else {
        setDeckPosts([]);
      }
      setCursor(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load vibeCheck");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  useEffect(() => {
    void load();
  }, [load]);

  const current = deckPosts[cursor] ?? null;
  const second = deckPosts[cursor + 1] ?? null;
  const third = deckPosts[cursor + 2] ?? null;

  const activeTilt = (((cursor * 17) % 5) - 2) * 0.6;
  const secondTilt = 4 + ((((cursor + 1) * 23) % 5) - 2) * 0.9;
  const thirdTilt = -6 + ((((cursor + 2) * 19) % 5) - 2) * 0.9;

  const advance = (signal: VibeSignal) => {
    const engine = engineRef.current;
    if (!current || !engine) return;
    interactedRef.current = true;

    engine.record(current, signal);
    analytics.logVibeCardDecision(
      signal === "LIKE" ? "liked" : signal === "NOT_INTERESTED" ? "soft-avoid" : "skip"
    );

    const store = useOnboardingStore.getState();
    if (signal === "LIKE") {
      store.recordVibeDecision(
        current.tmdbId,
        "liked",
        [...parseGenreIds(current.genreIds), ...(current.virtualGenreIds ?? [])],
        current.type
      );
    } else if (signal === "NOT_INTERESTED") {
      store.recordVibeDecision(
        current.tmdbId,
        "soft-avoid",
        [...parseGenreIds(current.genreIds), ...(current.virtualGenreIds ?? [])],
        current.type
      );
    }

    const next = engine.nextCard();
    const nextDeck = next ? [...deckPosts, next] : deckPosts;
    const nextCursor = cursor + 1;
    const decisions =
      useOnboardingStore.getState().vibeDeckProgress?.decisions ?? {};
    store.setVibeDeckProgress({
      deck: nextDeck.map((p) => p.tmdbId),
      cursor: Math.min(nextCursor, nextDeck.length),
      decisions,
    });

    if (next) {
      setDeckPosts(nextDeck);
      setCursor(nextCursor);
    } else {
      // No reveal screen: the last decision goes straight to calibration.
      store.markStepCompleted("vibe-check");
      router.push("/onboarding/taste-calibration");
    }
  };

  const skipSetup = () => {
    const state = useOnboardingStore.getState();
    state.markStepCompleted("vibe-check");
    state.markStepCompleted("taste-calibration");
    router.push("/onboarding/recommended-for-you?prompt=1");
  };

  const continueFromEmpty = () => {
    const state = useOnboardingStore.getState();
    state.markStepCompleted("vibe-check");
    router.push("/onboarding/taste-calibration");
  };

  const posterImg = (post: PostDto) => (
    <div className="relative h-full w-full overflow-hidden rounded-[28px] border border-border bg-card shadow-xl">
      {post.posterPath && (
        <Image
          src={tmdbImage(post.posterPath, "w780")}
          alt={post.title}
          fill
          className="object-cover"
          sizes="(min-width: 640px) 400px, 88vw"
          priority
        />
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      {loading && (
        <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-border bg-card">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {!loading && error && (
        <div className="space-y-3 rounded-xl border border-border bg-card p-6 text-center">
          <p className="text-sm text-muted-foreground">{error}</p>
          <button
            onClick={() => setReloadKey((key) => key + 1)}
            className="rounded-xl border border-border px-4 py-2 text-sm hover:bg-muted/50"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && deckPosts.length === 0 && (
        <div className="card space-y-3 p-6 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-primary" />
          <p className="font-medium">Your vibe deck is warming up</p>
          <p className="text-sm text-muted-foreground">
            We couldn&apos;t load picks in your region right now. Try again, or
            continue and we&apos;ll keep personalizing as you browse.
          </p>
          <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:justify-center">
            <button
              onClick={() => setReloadKey((key) => key + 1)}
              className="rounded-xl border border-border px-4 py-2.5 text-sm hover:bg-muted/50"
            >
              Try again
            </button>
            <button
              onClick={continueFromEmpty}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {!loading && !error && current && (
        <div className="space-y-4">
          <div className="relative mx-auto aspect-[2/3] w-full max-w-[400px]">
            {third && (
              <div
                className="absolute inset-0"
                style={{
                  transform: `scale(0.86) translateY(5%) rotate(${thirdTilt}deg)`,
                  opacity: 0.65,
                }}
              >
                {posterImg(third)}
              </div>
            )}
            {second && (
              <div
                className="absolute inset-0"
                style={{
                  transform: `scale(0.93) translateY(2.5%) rotate(${secondTilt}deg)`,
                  opacity: 0.85,
                }}
              >
                {posterImg(second)}
              </div>
            )}
            <div
              className="absolute inset-0"
              style={{ transform: `rotate(${activeTilt}deg)` }}
            >
              {posterImg(current)}
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-[400px] gap-2">
            <button
              onClick={() => advance("NOT_INTERESTED")}
              className="flex-[1.2] rounded-2xl border border-border py-3 text-sm font-semibold text-muted-foreground hover:bg-muted/50"
            >
              Not for me
            </button>
            <button
              onClick={() => advance("SKIP")}
              className="flex-[0.8] rounded-2xl border border-border py-3 text-sm font-semibold text-muted-foreground hover:bg-muted/50"
            >
              Skip
            </button>
            <button
              onClick={() => advance("LIKE")}
              className="flex-[1.2] rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Love it
            </button>
          </div>

          <div className="text-center">
            <button
              onClick={skipSetup}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Skip setup
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => router.push("/onboarding/stay-connected")}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Back
      </button>
    </div>
  );
}
