import type { Metadata } from "next";
import Link from "next/link";
import { BlogPostCard } from "@/components/blog/BlogPostCard";
import { BLOG_POSTS } from "@/lib/blog/posts";

export const metadata: Metadata = {
  title: "Movie & TV Blog",
  description:
    "Movie and TV recommendations, streaming tips, and watchlist ideas from the BingeWise team. Find what to watch next with editorial picks and practical guides.",
  openGraph: {
    title: "Movie & TV Blog | BingeWise",
    description:
      "Movie and TV recommendations, streaming tips, and watchlist ideas from the BingeWise team.",
    url: "https://www.bingewise.net/blog",
    siteName: "BingeWise",
    type: "website",
    images: [
      {
        url: "https://www.bingewise.net/api/og/static/blog",
        width: 1200,
        height: 630,
        alt: "BingeWise Blog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Movie & TV Blog | BingeWise",
    description:
      "Movie and TV recommendations, streaming tips, and watchlist ideas from the BingeWise team.",
    images: ["https://www.bingewise.net/api/og/static/blog"],
  },
  alternates: { canonical: "https://www.bingewise.net/blog" },
};

export default function BlogPage() {
  const posts = BLOG_POSTS.map((post) => ({
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    date: post.datePublished,
    readTime: post.readTime,
    image: `https://www.bingewise.net/api/og/blog/${post.slug}`,
  }));

  return (
    <section aria-label="BingeWise Blog" className="space-y-8">
      <header className="space-y-4">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Movie &amp; TV Blog
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl">
          Movie picks, streaming advice, and watchlist strategies from the
          team behind BingeWise. Updated regularly to help you figure out
          what to watch next.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <BlogPostCard key={post.slug} post={post} />
        ))}
      </div>

      <div className="card p-6 space-y-2">
        <h2 className="text-lg font-semibold">Looking for a TV Time replacement?</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          TV Time shut down in July 2026. If you are rebuilding your watch
          history, see our guide to{" "}
          <Link href="/alternatives/tv-time" className="underline text-primary hover:text-primary/80">
            TV Time alternatives and how BingeWise compares
          </Link>
          .
        </p>
      </div>

      <div className="text-center py-8">
        <p className="text-muted-foreground text-sm">
          New guides are published as we watch, track, and write about what
          we finish. Follow us on Instagram and TikTok for daily
          recommendations.
        </p>
      </div>
    </section>
  );
}
