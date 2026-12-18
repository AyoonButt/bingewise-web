"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { MAX_MOODS, MOODS, type MoodId } from "@/lib/moods";

interface MoodTilesProps {
  selected: MoodId[];
  onToggle: (id: MoodId) => void;
}

/**
 * Universal mood picker: text + icon tiles, no poster imagery. Selection is
 * capped at MAX_MOODS; extra tiles are disabled once the cap is reached.
 */
export function MoodTiles({ selected, onToggle }: MoodTilesProps) {
  const atMax = selected.length >= MAX_MOODS;

  return (
    <div
      role="group"
      aria-label="What sounds good tonight?"
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-3"
    >
      {MOODS.map((mood) => {
        const isSelected = selected.includes(mood.id);
        const isDisabled = atMax && !isSelected;

        return (
          <button
            key={mood.id}
            type="button"
            aria-pressed={isSelected}
            disabled={isDisabled}
            onClick={() => onToggle(mood.id)}
            className={cn(
              "relative flex min-h-[92px] flex-col justify-between overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200",
              mood.surface,
              isSelected
                ? "border-primary shadow-lg ring-2 ring-primary/60 scale-[1.02]"
                : "border-border/70 hover:border-primary/40",
              isDisabled && "opacity-40"
            )}
          >
            <mood.icon
              aria-hidden="true"
              className="h-6 w-6 text-foreground/80"
              strokeWidth={1.75}
            />
            <span className="text-xs font-semibold leading-tight">
              {mood.label}
            </span>
            {isSelected && (
              <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="h-3 w-3" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
