/**
 * The Pro catalog: one source of truth for what each locked surface is
 * actually selling. The upgrade sheet reads this by feature, so opening a lock
 * always pitches the benefit the user just reached for.
 */
export type ProFeature =
  | "general"
  | "stats"
  | "alerts"
  | "feed-languages"
  | "profile"
  | "story-cards"
  | "list-tools"
  | "remove-ads";

export interface ProFeatureCopy {
  title: string;
  description: string;
  benefits: string[];
}

export const PRO_FEATURE_COPY: Record<ProFeature, ProFeatureCopy> = {
  general: {
    title: "Go Pro",
    description:
      "Power tools for people who live in the app. Everything core stays free.",
    benefits: [
      "Ad-free on web and mobile",
      "Stats, yearly recap and saved filters",
      "Up to 3 content languages in your feed",
      "Alert controls and a calendar feed",
      "Profile customization and premium story cards",
    ],
  },
  stats: {
    title: "See what you actually love",
    description: "Your taste profile, rating history and year in review.",
    benefits: [
      "Top genres and your rating breakdown",
      "Activity across the year",
      "Your highest-rated titles",
      "Saved filters for the views you check most",
    ],
  },
  alerts: {
    title: "Never miss a release",
    description: "Make alerts fit you instead of the other way around.",
    benefits: [
      "Choose which streaming services can alert you",
      "Set how early release alerts arrive",
      "One daily digest instead of constant pings",
      "Subscribe to your alerts in any calendar app",
    ],
  },
  "feed-languages": {
    title: "Watch across languages",
    description:
      "Add more languages to your recommendations. The app stays in your language.",
    benefits: [
      "Up to 3 content languages",
      "Your app language stays the same",
      "Widen what gets recommended",
      "Switch back to one language anytime",
    ],
  },
  profile: {
    title: "Make it yours",
    description: "Your profile, your photo, your look.",
    benefits: [
      "Upload your own profile photo",
      "Profile themes and a Pro badge",
      "More favorite titles",
      "Pin a review to your profile",
    ],
  },
  "story-cards": {
    title: "Better story cards",
    description: "Share your lists in the layouts that stand out.",
    benefits: [
      "Premium story layouts",
      "HD exports without a watermark",
      "Stats cards and animated cards",
    ],
  },
  "list-tools": {
    title: "Organize your lists",
    description: "For people with more than a few watchlists.",
    benefits: [
      "Pin lists and group them in folders",
      "Bulk edit items",
      "Saved filters for your tracking views",
    ],
  },
  "remove-ads": {
    title: "No ads, anywhere",
    description: "Keep every free feature and remove the ads.",
    benefits: [
      "No ads on web, iOS or Android",
      "Nothing else changes or gets locked",
    ],
  },
};
