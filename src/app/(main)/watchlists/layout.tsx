import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Watchlists",
  description:
    "Discover public movie and TV watchlists from the BingeWise community. Browse curated lists and create your own.",
  openGraph: {
    title: "Watchlists",
    description:
      "Discover public movie and TV watchlists from the BingeWise community. Browse curated lists and create your own.",
    url: "https://www.bingewise.net/watchlists",
    siteName: "BingeWise",
    type: "website",
  },
  alternates: { canonical: "https://www.bingewise.net/watchlists" },
};

export default function WatchlistsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
