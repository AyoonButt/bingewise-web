import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Public Movie & TV Watchlists",
  description:
    "Discover public movie and TV watchlists from the BingeWise community. Find what to watch next, share your own lists, and track movies and shows across streaming services.",
  openGraph: {
    title: "Public Movie & TV Watchlists | BingeWise",
    description:
      "Discover public movie and TV watchlists from the BingeWise community. Find what to watch next, share your own lists, and track movies and shows across streaming services.",
    url: "https://www.bingewise.net/watchlists",
    siteName: "BingeWise",
    type: "website",
    images: [
      {
        url: "https://www.bingewise.net/api/og/static/watchlists",
        width: 1200,
        height: 630,
        alt: "BingeWise – Public Movie & TV Watchlists",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Public Movie & TV Watchlists | BingeWise",
    description:
      "Browse public movie and TV watchlists, share your own, and track movies and shows across streaming services.",
    images: ["https://www.bingewise.net/api/og/static/watchlists"],
  },
  alternates: { canonical: "https://www.bingewise.net/watchlists" },
};

export default function WatchlistsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
