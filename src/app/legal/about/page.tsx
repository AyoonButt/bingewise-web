import type { Metadata } from "next";
import { PersonJsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: {
    absolute: "About BingeWise | Movie & TV Recommendation App",
  },
  description:
    "BingeWise is a free movie and TV recommendation app with personalized picks, cross-service watchlists, and watch tracking. Learn how it works and what it offers.",
  openGraph: {
    title: "About BingeWise | Movie & TV Recommendation App",
    description:
      "Free personalized movie and TV recommendations with cross-service watchlists and watch tracking.",
    url: "https://www.bingewise.net/legal/about",
    siteName: "BingeWise",
    type: "website",
    images: [
      {
        url: "https://www.bingewise.net/api/og/static/about.jpg",
        width: 1200,
        height: 630,
        alt: "BingeWise – About",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About BingeWise | Movie & TV Recommendation App",
    description:
      "Free personalized movie and TV recommendations with cross-service watchlists and watch tracking.",
    images: ["https://www.bingewise.net/api/og/static/about.jpg"],
  },
  alternates: { canonical: "https://www.bingewise.net/legal/about" },
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 space-y-8 bg-background text-foreground text-base leading-relaxed">
      <h1 className="text-3xl font-bold">About BingeWise</h1>

      <PersonJsonLd
        name="BingeWise Team"
        url="https://www.bingewise.net"
        description="The team behind BingeWise, a free personalized TV and movie recommendation platform."
      />

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Our Mission</h2>
        <p>
          BingeWise was built to solve a simple but pervasive problem: with thousands of
          shows and movies spread across a dozen streaming services, finding something
          worth watching has become a chore instead of a pleasure. We believe your free
          time is too valuable to spend scrolling past titles you&apos;ll never enjoy.
        </p>
        <p>
          BingeWise is a free movie and TV recommendation app that learns what you
          actually like: not just what&apos;s trending or what the mainstream audience
          rates highly. It serves a curated feed of content tailored to your unique
          taste. Whether you love hidden indie gems, prestige dramas, niche anime, or
          blockbuster action, BingeWise finds the titles that match your preferences
          and surfaces them before you even know to search for them.
        </p>
        <p>
          We combine AI-powered taste profiling with insights from a community of viewers
          who share your sensibilities, so recommendations improve the more you use the
          platform. BingeWise is free, ad-supported, and available on web, Android, and
          iOS.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">How It Works</h2>
        <ol className="list-decimal pl-6 space-y-2">
          <li>
            <strong>Sign up</strong>: Create a free account in seconds. Tell us your
            region and which streaming services you subscribe to.
          </li>
          <li>
            <strong>Rate content</strong>: Mark shows and movies you love, like, or
            dislike. The more you interact, the smarter BingeWise becomes.
          </li>
          <li>
            <strong>Get recommendations</strong>: Your personalized feed surfaces titles
            you&apos;re genuinely going to enjoy, ranked by predicted fit.
          </li>
          <li>
            <strong>Build watchlists</strong>: Save interesting titles to watchlists. Keep
            them private or publish them for others to discover.
          </li>
          <li>
            <strong>Share with friends</strong>: Follow other users, share watchlists via
            secret links, and see what people with similar taste are watching.
          </li>
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Why BingeWise Is Different</h2>
        <p>
          Most streaming services recommend titles based on what other people are watching.
          BingeWise is different: we build a taste profile around what <em>you</em> have
          explicitly rated, saved, and watched to completion, not just what you
          accidentally clicked on. This means our recommendations get more accurate the
          longer you use the platform, and they surface titles the mainstream algorithms
          often bury.
        </p>
        <p>
          We also pull from every streaming service you subscribe to, so you are not
          limited to the catalog of a single platform. Netflix users see Hulu recommendations.
          Disney+ subscribers discover Prime Video originals. The entire streaming
          landscape becomes available from one place.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Our Data Sources</h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <a
              className="underline"
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noopener noreferrer"
            >
              TMDB
            </a>{" "}
            . Movie and TV show metadata, ratings, and images provided by The Movie
            Database (TMDB). This product uses the TMDB API but is not endorsed or
            certified by TMDB.
          </li>
          <li>
            <a
              className="underline"
              href="https://www.justwatch.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              JustWatch
            </a>{" "}
            . Streaming availability data provided by JustWatch.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">What to Read Next</h2>
        <p>
          Visit the <a href="/blog" className="underline text-primary hover:text-primary/80">BingeWise Blog</a> for
          movie recommendations, watchlist strategies, and streaming tips from the team
          behind the platform.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Contact</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            Email:{" "}
            <a className="underline" href="mailto:support@api-bingewise.com">
              support@api-bingewise.com
            </a>
          </li>
          <li>
            Instagram:{" "}
            <a
              className="underline"
              href="https://www.instagram.com/bingewise_official"
              target="_blank"
              rel="noopener noreferrer"
            >
              @bingewise_official
            </a>
          </li>
          <li>
            TikTok:{" "}
            <a
              className="underline"
              href="https://www.tiktok.com/@bingewise_official"
              target="_blank"
              rel="noopener noreferrer"
            >
              @bingewise_official
            </a>
          </li>
          <li>
            Facebook:{" "}
            <a
              className="underline"
              href="https://www.facebook.com/bingewise_official"
              target="_blank"
              rel="noopener noreferrer"
            >
              @bingewise_official
            </a>
          </li>
        </ul>
      </section>
    </article>
  );
}
