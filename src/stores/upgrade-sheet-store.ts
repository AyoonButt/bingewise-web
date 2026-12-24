"use client";

import { create } from "zustand";
import type { ProFeature } from "@/lib/pro-features";

interface UpgradeSheetState {
  open: boolean;
  feature: ProFeature;
  source: string;
  openSheet: (feature: ProFeature, source: string) => void;
  closeSheet: () => void;
}

export const useUpgradeSheetStore = create<UpgradeSheetState>((set) => ({
  open: false,
  feature: "general",
  source: "unknown",
  openSheet: (feature, source) => set({ open: true, feature, source }),
  closeSheet: () => set({ open: false }),
}));

/** Open the global upgrade sheet, scoped to the feature that triggered it. */
export function openUpgradeSheet(
  feature: ProFeature = "general",
  source = "unknown"
): void {
  useUpgradeSheetStore.getState().openSheet(feature, source);
}
