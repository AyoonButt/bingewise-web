"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { MOOD_IDS, type MoodId } from "@/lib/moods";

/**
 * Four curated TMDB posters per mood, matched to the mood's genres. Shared
 * with the mobile welcome backdrop: keep both lists in sync.
 */
const POSTERS_BY_MOOD: Record<MoodId, string[]> = {
  laugh: [
    "https://image.tmdb.org/t/p/w342/7Q3efxd3AF1vQjlSxnlerSA7RzN.jpg", // Airplane!
    "https://image.tmdb.org/t/p/w342/7DJKHzAi83BmQrWLrYYOqcoKfhR.jpg", // The Office
    "https://image.tmdb.org/t/p/w342/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg", // The Grand Budapest Hotel
    "https://image.tmdb.org/t/p/w342/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg", // Barbie
  ],
  thrill: [
    "https://image.tmdb.org/t/p/w342/qJ2tW6WMUDux911r6m7haRef0WH.jpg", // The Dark Knight
    "https://image.tmdb.org/t/p/w342/tFXcEccSQMf3lfhfXKSU9iRBpa3.jpg", // Get Out
    "https://image.tmdb.org/t/p/w342/191nKfP0ehp3uIvWqgPbFmI4lv9.jpg", // Se7en
    "https://image.tmdb.org/t/p/w342/7fn624j5lj3xTme2SgiLCeuedmO.jpg", // Whiplash
  ],
  cozy: [
    "https://image.tmdb.org/t/p/w342/1QZNWOOwfRi86ZApGvr2TtJZPBK.jpg", // Julie & Julia
    "https://image.tmdb.org/t/p/w342/rFOiFUhTMtDetqCGClC9PIgnC1P.jpg", // When Harry Met Sally...
    "https://image.tmdb.org/t/p/w342/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg", // La La Land
    "https://image.tmdb.org/t/p/w342/nSxDa3M9aMvGVLoItzWTepQ5h5d.jpg", // Amélie
  ],
  mind: [
    "https://image.tmdb.org/t/p/w342/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg", // Inception
    "https://image.tmdb.org/t/p/w342/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", // Interstellar
    "https://image.tmdb.org/t/p/w342/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg", // The Matrix
    "https://image.tmdb.org/t/p/w342/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg", // Arrival
  ],
  family: [
    "https://image.tmdb.org/t/p/w342/uXDfjJbdP4ijW5hWSBrPrlKpxab.jpg", // Toy Story
    "https://image.tmdb.org/t/p/w342/6Ryitt95xrO8KXuqRGm1fUuNwqF.jpg", // Coco
    "https://image.tmdb.org/t/p/w342/1OJ9vkD5xPt3skC6KguyXAgagRZ.jpg", // Paddington 2
    "https://image.tmdb.org/t/p/w342/mFvoEwSfLqbcWwFsDjQebn9bzFe.jpg", // Up
  ],
  asia: [
    "https://image.tmdb.org/t/p/w342/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg", // Spirited Away
    "https://image.tmdb.org/t/p/w342/2iUyLK0QyTI6VlXOp3SZbBeR7UW.jpg", // Alice in Borderland
    "https://image.tmdb.org/t/p/w342/fgBNLPr6mC8pxuR79ENAJY4nBmj.jpg", // Crash Landing on You
    "https://image.tmdb.org/t/p/w342/8TZbpPpLQVS2i7P7yUVhrFlFsmW.jpg", // The Untamed
  ],
};

const POSTERS = MOOD_IDS.flatMap((mood) =>
  POSTERS_BY_MOOD[mood].map((url) => ({ url, mood }))
);

interface Placement {
  url: string;
  mood: MoodId;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

interface WelcomeBackdropProps {
  /** Moods currently selected on the welcome screen; empty means no highlight. */
  activeMoods?: MoodId[];
}

function seededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

export function WelcomeBackdrop({ activeMoods = [] }: WelcomeBackdropProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const update = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const active = useMemo(() => new Set(activeMoods), [activeMoods]);

  const placements = useMemo<Placement[]>(() => {
    if (!size.width || !size.height) return [];

    const cardWidth = Math.min(220, Math.max(120, size.width * 0.34));
    const cardHeight = cardWidth * 1.5 + 23;
    // Tighter horizontal spacing fits another column of polaroids into the backdrop.
    const stepX = cardWidth * 0.55;
    const stepY = cardHeight * 0.58;
    const columns = Math.floor(size.width / stepX) + 2;
    const rows = Math.floor(size.height / stepY) + 2;
    const random = seededRandom(0x51de);
    const order = shuffled(POSTERS, seededRandom(0xc011a6e));

    return Array.from({ length: columns * rows }, (_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const x = -cardWidth * 0.5 + stepX * column + (random() - 0.5) * cardWidth * 0.2;
      const y = -cardHeight * 0.5 + stepY * row + (random() - 0.5) * cardHeight * 0.16;
      const rotation = (random() - 0.5) * 16;
      const poster = order[index % order.length];

      return {
        url: poster.url,
        mood: poster.mood,
        x,
        y,
        width: cardWidth,
        height: cardHeight,
        rotation,
      };
    });
  }, [size]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {placements.map((placement, index) => {
        const isHighlighting = active.size > 0;
        const isLit = isHighlighting && active.has(placement.mood);

        return (
          <div
            key={index}
            className={cn(
              "welcome-polaroid",
              isLit && "welcome-polaroid-lit",
              isHighlighting && !isLit && "welcome-polaroid-dim"
            )}
            style={
              {
                left: `${placement.x}px`,
                top: `${placement.y}px`,
                width: `${placement.width}px`,
                height: `${placement.height}px`,
                "--welcome-rotation": `${placement.rotation}deg`,
              } as CSSProperties
            }
          >
            <div className="h-full w-full rounded-[3px] bg-white p-[5px] pb-[18px] shadow-[0_10px_24px_rgba(15,23,42,0.28)]">
              <div className="relative h-full w-full overflow-hidden rounded-[1px] bg-muted">
                <Image
                  src={placement.url}
                  alt=""
                  fill
                  sizes={`${Math.round(placement.width)}px`}
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        );
      })}
      <div className="welcome-gradient-overlay absolute inset-0" />
    </div>
  );
}
