import type { ProfileTheme } from "@/types/profile";

/**
 * Profile banner presets. Tailwind scans these literal class strings, so keep
 * every gradient written out in full.
 */
export const PROFILE_THEMES: Array<{
  value: ProfileTheme;
  label: string;
  gradient: string;
}> = [
  {
    value: "default",
    label: "BingeWise",
    gradient: "from-[#0D47A1] via-[#1565C0] to-[#42A5F5]",
  },
  {
    value: "ocean",
    label: "Ocean",
    gradient: "from-[#0f766e] via-[#0891b2] to-[#38bdf8]",
  },
  {
    value: "sunset",
    label: "Sunset",
    gradient: "from-[#7c2d12] via-[#ea580c] to-[#fbbf24]",
  },
  {
    value: "forest",
    label: "Forest",
    gradient: "from-[#14532d] via-[#15803d] to-[#4ade80]",
  },
  {
    value: "noir",
    label: "Noir",
    gradient: "from-[#111827] via-[#374151] to-[#9ca3af]",
  },
];

export function themeGradient(theme?: string | null): string {
  return (
    PROFILE_THEMES.find((option) => option.value === theme)?.gradient ??
    PROFILE_THEMES[0].gradient
  );
}
