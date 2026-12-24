"use client";

import { UpgradeSheet } from "@/components/premium/upgrade-sheet";
import { useUpgradeSheetStore } from "@/stores/upgrade-sheet-store";

/** One upgrade sheet for the whole main layout, opened from any ProLock. */
export function UpgradeSheetHost() {
  const open = useUpgradeSheetStore((s) => s.open);
  const feature = useUpgradeSheetStore((s) => s.feature);
  const source = useUpgradeSheetStore((s) => s.source);
  const closeSheet = useUpgradeSheetStore((s) => s.closeSheet);

  return (
    <UpgradeSheet
      open={open}
      onClose={closeSheet}
      feature={feature}
      source={source}
    />
  );
}
