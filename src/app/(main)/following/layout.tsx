import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Following",
  description:
    "See what the community is watching. Follow fans with similar taste and discover new recommendations.",
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: "Following",
    description:
      "See what the community is watching. Follow fans with similar taste and discover new recommendations.",
    url: "https://www.bingewise.net/following",
    siteName: "BingeWise",
    type: "website",
  },
  alternates: { canonical: "https://www.bingewise.net/following" },
};

export default function FollowingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
