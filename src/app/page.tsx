import type { Metadata } from "next";
import Link from "next/link";
import { FAQPageJsonLd } from "@/components/seo/JsonLd";
import { BrandLogo } from "@/components/ui/brand-logo";
import { AuthenticatedRedirect } from "@/components/AuthenticatedRedirect";
import { WatchlistCard } from "@/components/watchlist/WatchlistCard";
import {
  fetchPublicWatchlistsForRender,
  fetchWatchlistPreviewPosters,
} from "@/lib/watchlist-server";

const HOME_TITLE = "BingeWise — Personalized Movie & TV Recommendations";
const HOME_DESCRIPTION =
  "BingeWise learns what you like and recommends movies and TV shows across Netflix, Prime Video, Disney+, and more. Build watchlists, track what you watch, and decide what to watch next.";

export const metadata: Metadata = {
  title: {
    absolute: HOME_TITLE,
  },
  description: HOME_DESCRIPTION,
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: "https://www.bingewise.net",
    siteName: "BingeWise",
    images: [
      {
        url: "https://www.bingewise.net/api/og/static/home.jpg",
        width: 1200,
        height: 630,
        alt: "BingeWise – Personalized Movie & TV Recommendations",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ["https://www.bingewise.net/api/og/static/home.jpg"],
  },
  alternates: {
    canonical: "https://www.bingewise.net",
  },
};

const faqs = [
  {
    question: "What is BingeWise?",
    answer:
      "BingeWise is a free personalized movie and TV recommendation app. It picks up on your taste over time and recommends titles across all the streaming services you subscribe to, so you can decide what to watch next without endless scrolling.",
  },
  {
    question: "Is BingeWise free?",
    answer:
      "Yep, completely free. Sign up, build watchlists, follow other users, and get recommendations, no credit card, no subscriptions, no catch.",
  },
  {
    question: "How does BingeWise find shows for me?",
    answer:
      "You tell it what you like: genres, ratings, titles you have already watched. It also picks up on what you add to watchlists and what you browse. Over time it builds a profile of your taste and surfaces titles across your connected streaming services that fit.",
  },
  {
    question: "Which streaming services does BingeWise support?",
    answer:
      "It works with Netflix, Hulu, Disney+, HBO Max, Amazon Prime Video, Apple TV+, and more. You can see availability info right in the app so you know exactly where to watch.",
  },
  {
    question: "Can I share my watchlist with friends?",
    answer:
      "For sure. You can follow other users, see what they are watching, and share your own lists. You can also make public watchlists that anyone can browse and save.",
  },
];

export default async function Home() {
  // Fetch a wider pool first: the backend applies its limit before our
  // itemCount-descending sort, so limit=6 would surface arbitrary lists
  // rather than the genuinely largest public watchlists.
  const { watchlists: popularPool } = await fetchPublicWatchlistsForRender(50);
  const popularWatchlists = popularPool.slice(0, 6);
  const popularPosters = popularWatchlists.length
    ? await fetchWatchlistPreviewPosters(
        popularWatchlists.map((w) => w.id)
      )
    : {};

  return (
    <AuthenticatedRedirect>
      <FAQPageJsonLd faqs={faqs} />

      <div className="min-h-screen bg-background text-foreground">
        {/* Hero */}
        <section
          className="relative overflow-hidden"
          style={{ background: `linear-gradient(to bottom, var(--hero-from), var(--hero-via), var(--background))` }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full blur-3xl pointer-events-none" style={{ backgroundColor: "var(--hero-blob-primary)" }} />
          <div className="absolute -top-10 right-0 w-[400px] h-[400px] rounded-full blur-3xl pointer-events-none" style={{ backgroundColor: "var(--hero-blob-secondary)" }} />
          <div className="absolute -top-10 left-0 w-[300px] h-[300px] rounded-full blur-3xl pointer-events-none" style={{ backgroundColor: "var(--hero-blob-secondary)" }} />
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-20 text-center">
            <div className="flex justify-center mb-6">
              <BrandLogo size="lg" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
              Personalized Movie &amp; TV Recommendations
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              BingeWise is a personalized movie and TV recommendation app. Tell
              us what you like and we will surface hidden gems, trending picks,
              and classics across every streaming service you use, so you spend
              less time scrolling and get straight to your next binge.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/auth/register"
                className="btn-primary h-12 px-8 text-sm font-semibold"
              >
                Create Account
              </Link>
              <Link
                href="/auth/login"
                className="btn-outline h-12 px-8 text-sm font-semibold"
              >
                Sign In
              </Link>
              <Link
                href="/onboarding"
                className="btn-ghost h-12 px-8 text-sm font-semibold text-muted-foreground"
              >
                Personalize Your Feed
              </Link>
            </div>
          </div>
        </section>

        {/* Editorial content section */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              A platform built for people who love watching
            </h2>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Whether you want a prestige drama, a weekend marathon, or
              whatever your friends are watching, BingeWise builds a feed
              around your taste, not just what is popular right now.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card p-6 space-y-3">
              <h3 className="font-semibold text-lg">Personalized Feed</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Our recommendation engine learns from your ratings, watchlists,
                and browsing patterns to surface titles you will genuinely enjoy.
                The more you use BingeWise, the better it gets.
              </p>
            </div>
            <div className="card p-6 space-y-3">
              <h3 className="font-semibold text-lg">Cross-Service Watchlists</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Track shows and movies across Netflix, Hulu, Disney+, and dozens
                of other services in one place. See streaming availability
                instantly so you never have to search twice.
              </p>
            </div>
            <div className="card p-6 space-y-3">
              <h3 className="font-semibold text-lg">Community Insights</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Follow users with similar taste, discover what fans are watching,
                and share your own recommendations. BingeWise is better when
                it is shared.
              </p>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="h-px bg-border" />
        </div>

        {/* Social Proof / Trust */}
        <section style={{ backgroundColor: "var(--section-trust)" }}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
            <div className="relative card overflow-hidden p-8 sm:p-10 text-center space-y-4">
              <h2 className="relative text-2xl sm:text-3xl font-bold tracking-tight">
                Built for Binge-Watchers
              </h2>
              <p className="relative text-muted-foreground max-w-xl mx-auto leading-relaxed">
                Into edge-of-your-seat thrillers? Cozy comedies? Deep-dive
                documentaries? BingeWise picks up on what you like and keeps
                your next obsession queued up.
              </p>
              <div className="relative flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link
                  href="/auth/register"
                  className="btn-primary h-12 px-8 text-sm font-semibold"
                >
                  Get Started Free
                </Link>
                <Link
                  href="/explore"
                  className="btn-outline h-12 px-8 text-sm font-semibold"
                >
                  Explore Titles
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="h-px bg-border" />
        </div>

        {/* Popular watchlists */}
        {popularWatchlists.length > 0 && (
          <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Popular watchlists
                </h2>
                <p className="mt-2 text-muted-foreground">
                  Public lists people actually use — clone one to make it yours.
                </p>
              </div>
              <Link
                href="/watchlists"
                className="btn-outline inline-flex h-10 shrink-0 items-center px-4 text-sm"
              >
                Browse all
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
              {popularWatchlists.map((watchlist) => (
                <WatchlistCard
                  key={watchlist.id}
                  watchlist={watchlist}
                  initialPosters={popularPosters[watchlist.id]}
                />
              ))}
            </div>
          </section>
        )}

        {/* FAQ */}
        <section style={{ backgroundColor: "var(--section-faq)" }}>
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-center" style={{ color: "var(--genre-horror)" }}>
              Frequently Asked Questions
            </h2>
            <dl className="mt-10 divide-y divide-border">
              {faqs.map((faq) => (
                <div key={faq.question} className="py-6 first:pt-0 last:pb-0">
                  <dt className="text-base font-semibold">{faq.question}</dt>
                  <dd className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Final CTA */}
        <section
          className="relative overflow-hidden"
          style={{ background: `linear-gradient(to top, var(--cta-from), var(--cta-via), var(--background))` }}
        >
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full blur-3xl pointer-events-none" style={{ backgroundColor: "var(--hero-blob-secondary)" }} />
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Ready to start bingeing?
            </h2>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
              Sign up for free and let BingeWise find your next favorite show.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/auth/register"
                className="btn-primary h-12 px-8 text-sm font-semibold"
              >
                Create Account
              </Link>
              <Link
                href="/auth/login"
                className="btn-ghost h-12 px-8 text-sm font-semibold text-muted-foreground"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AuthenticatedRedirect>
  );
}
