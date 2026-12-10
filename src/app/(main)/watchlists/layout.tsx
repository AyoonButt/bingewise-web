import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lists",
  description:
    "Manage your lists. Track shows and movies across all your streaming services in one place.",
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: "Lists",
    description:
      "Manage your lists. Track shows and movies across all your streaming services in one place.",
    url: "https://www.bingewise.net/watchlists",
    siteName: "BingeWise",
    type: "website",
  },
  alternates: { canonical: "https://www.bingewise.net/watchlists" },
};

export default function WatchlistsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
