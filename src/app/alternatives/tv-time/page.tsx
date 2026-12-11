import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbJsonLd, FAQPageJsonLd } from "@/components/seo/JsonLd";

const SITE_URL = "https://www.bingewise.net";

export const metadata: Metadata = {
  title: {
    absolute: "TV Time Alternatives in 2026 | BingeWise",
  },
  description:
    "TV Time shut down on July 15, 2026. Compare TV Time alternatives, see what BingeWise does and does not replace, and learn how to rebuild your watch history.",
  openGraph: {
    title: "TV Time Alternatives in 2026 | BingeWise",
    description:
      "TV Time shut down on July 15, 2026. Compare alternatives and learn how to rebuild your watch history with BingeWise.",
    url: `${SITE_URL}/alternatives/tv-time`,
    siteName: "BingeWise",
    type: "article",
    images: [
      {
        url: `${SITE_URL}/api/og/static/tv-time-alternative`,
        width: 1200,
        height: 630,
        alt: "BingeWise – TV Time Alternatives in 2026",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TV Time Alternatives in 2026 | BingeWise",
    description:
      "TV Time shut down on July 15, 2026. Compare alternatives and learn how to rebuild your watch history.",
    images: [`${SITE_URL}/api/og/static/tv-time-alternative`],
  },
  alternates: { canonical: `${SITE_URL}/alternatives/tv-time` },
};

const faqs = [
  {
    question: "Is BingeWise a TV Time replacement?",
    answer:
      "It can replace some of what TV Time did, but not all of it. BingeWise offers title-level watch tracking, cross-service watchlists, and personalized movie and TV recommendations. It does not offer episode-by-episode checklists, a nightly release calendar, or TV Time data import.",
  },
  {
    question: "Can I import my TV Time data into BingeWise?",
    answer:
      "No. BingeWise does not currently support importing a TV Time export or account history. If you still have access to your TV Time data, export or screenshot it before rebuilding your lists manually.",
  },
  {
    question: "Does BingeWise track episodes?",
    answer:
      "BingeWise tracks titles at the movie and show level: want to watch, watching, and watched. It does not track individual episodes or seasons the way TV Time did.",
  },
  {
    question: "Is BingeWise free?",
    answer:
      "Yes. BingeWise is free to use. You can create an account, build watchlists, track what you watch, and get personalized recommendations without a subscription.",
  },
  {
    question: "Does BingeWise work across streaming services?",
    answer:
      "Yes. BingeWise shows availability across the streaming services you select, and streaming data is region-specific. The exact services and titles available depend on your country.",
  },
  {
    question: "What if I mainly want a release calendar?",
    answer:
      "BingeWise is not built around a nightly release calendar. If a calendar is the main thing you need, it is worth checking dedicated tracking services such as Trakt or Simkl alongside BingeWise.",
  },
];

export default function TvTimeAlternativePage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 space-y-10 bg-background text-foreground text-base leading-relaxed">
      <FAQPageJsonLd faqs={faqs} />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: SITE_URL },
          {
            name: "TV Time Alternatives",
            url: `${SITE_URL}/alternatives/tv-time`,
          },
        ]}
      />

      <header className="space-y-4">
        <p className="text-sm text-muted-foreground">
          <Link href="/" className="underline hover:text-foreground">
            BingeWise
          </Link>{" "}
          &middot; Alternatives
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          TV Time Is Gone: The Best TV Time Alternatives in 2026
        </h1>
        <p className="text-lg text-muted-foreground">
          TV Time shut down on July 15, 2026. If you are trying to rebuild your
          watch history and figure out what to use next, here is an honest look
          at the options, including what BingeWise does and does not replace.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">What happened to TV Time</h2>
        <p>
          TV Time was one of the most popular ways to track TV shows. It combined
          episode checklists, a release calendar, watchlists, and a community of
          fans into a single app. When it shut down in July 2026, users lost the
          place where years of viewing history lived.
        </p>
        <p>
          There is no single replacement that reproduces every part of TV Time.
          The right alternative depends on whether you care most about tracking
          episodes, following a release calendar, keeping lists across services,
          or getting recommendations for what to watch next.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">
          What to look for in a TV Time replacement
        </h2>
        <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
          <li>
            <strong className="text-foreground">Tracking depth.</strong> Do you
            need episode-by-episode checklists, or is title-level watching and
            watched enough?
          </li>
          <li>
            <strong className="text-foreground">Import support.</strong> Can you
            bring your TV Time history with you, or will you rebuild it by hand?
          </li>
          <li>
            <strong className="text-foreground">Calendar.</strong> Do you want a
            nightly list of new episodes, or are you comfortable checking a show
            when you remember it?
          </li>
          <li>
            <strong className="text-foreground">Discovery.</strong> Is the point
            of the app to record what you have seen, or to help you choose what
            to watch next?
          </li>
          <li>
            <strong className="text-foreground">Community.</strong> Do you want
            comments, reviews, and a social feed, or just a clean personal
            library?
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">
          BingeWise as a TV Time alternative
        </h2>
        <p>
          BingeWise is a personalized movie and TV recommendation app with
          watchlists and title-level tracking built in. It is a good fit if what
          you miss most is having one place to keep track of what you want to
          watch and getting better suggestions over time.
        </p>
        <p>What BingeWise does:</p>
        <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
          <li>
            Track titles as want to watch, watching, or watched, so your history
            and your queue live together.
          </li>
          <li>
            Build cross-service watchlists and see where a title is available
            across the services you use.
          </li>
          <li>
            Recommend movies and TV shows based on what you rate, save, and
            watch, rather than only what is trending.
          </li>
          <li>
            Browse public lists, follow other viewers, and share or clone lists
            with friends.
          </li>
        </ul>
        <p>What BingeWise does not do:</p>
        <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
          <li>
            It does not import your TV Time account or export history. You will
            need to rebuild your list manually.
          </li>
          <li>
            It does not track individual episodes or seasons the way TV Time
            did. Tracking is at the title level.
          </li>
          <li>
            It is not built around a nightly release calendar. If that is your
            main need, keep a dedicated tracker for it.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">How BingeWise compares</h2>
        <p>
          Instead of claiming a feature-by-feature win, here is the honest
          version: match the tool to the job you need done.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-2 pr-4 font-semibold">If you need...</th>
                <th className="py-2 pr-4 font-semibold">BingeWise</th>
                <th className="py-2 font-semibold">Where else to look</th>
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              <tr className="border-b border-border/60">
                <td className="py-3 pr-4">Title-level watch tracking</td>
                <td className="py-3 pr-4">Yes</td>
                <td className="py-3">Most trackers offer this</td>
              </tr>
              <tr className="border-b border-border/60">
                <td className="py-3 pr-4">Episode-by-episode tracking</td>
                <td className="py-3 pr-4">Not supported</td>
                <td className="py-3">Trakt, Serializd, Simkl</td>
              </tr>
              <tr className="border-b border-border/60">
                <td className="py-3 pr-4">Release calendar</td>
                <td className="py-3 pr-4">Not a focus</td>
                <td className="py-3">Trakt, Simkl</td>
              </tr>
              <tr className="border-b border-border/60">
                <td className="py-3 pr-4">Import TV Time history</td>
                <td className="py-3 pr-4">Not supported</td>
                <td className="py-3">Check Trakt and Simkl import tools</td>
              </tr>
              <tr className="border-b border-border/60">
                <td className="py-3 pr-4">Cross-service watchlists</td>
                <td className="py-3 pr-4">Yes</td>
                <td className="py-3">Some trackers, with less discovery</td>
              </tr>
              <tr className="border-b border-border/60">
                <td className="py-3 pr-4">Personalized recommendations</td>
                <td className="py-3 pr-4">Core focus</td>
                <td className="py-3">Streaming services, other apps</td>
              </tr>
              <tr>
                <td className="py-3 pr-4">Community and public lists</td>
                <td className="py-3 pr-4">Yes</td>
                <td className="py-3">Serializd, Letterboxd for films</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground">
          Features change. Check each service directly before committing your
          history to it.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">
          How to switch without losing your place
        </h2>
        <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
          <li>
            If you still have access to your TV Time data, export it or take
            screenshots of your lists and watch history now.
          </li>
          <li>
            Rebuild the short list first: the shows you are actively watching
            and the movies you meant to see next. You do not need to recreate
            every title on day one.
          </li>
          <li>
            Mark the titles you have already finished as watched, so future
            recommendations start from an accurate picture.
          </li>
          <li>
            Add new discoveries to one cross-service watchlist instead of
            scattering them across apps.
          </li>
          <li>
            If a release calendar matters to you, keep a dedicated tracker for
            that and use BingeWise for discovery and lists.
          </li>
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">
          Other TV Time alternatives worth checking
        </h2>
        <p>
          <strong className="text-foreground">Trakt</strong> is a strong choice
          if automatic tracking, watch history, and calendars matter most to
          you. It is tracking-first, and it integrates with a wide range of
          apps.
        </p>
        <p>
          <strong className="text-foreground">Serializd</strong> is aimed at TV
          viewers who want episode tracking and a social layer around the shows
          they watch.
        </p>
        <p>
          <strong className="text-foreground">Simkl</strong> covers movies, TV,
          and anime with tracking, lists, and calendar features. It is a good
          option if you want one tracker across several media types.
        </p>
        <p>
          <strong className="text-foreground">BingeWise</strong> is the
          recommendation-first option. It is best if you want help deciding what
          to watch next, with tracking and cross-service lists built into that
          experience.
        </p>
        <p>
          None of these is a perfect one-to-one replacement for TV Time. The
          practical answer is often to pair a tracker with a discovery tool
          rather than expecting one app to do everything.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Frequently asked questions</h2>
        <dl className="space-y-5">
          {faqs.map((faq) => (
            <div key={faq.question}>
              <dt className="font-semibold">{faq.question}</dt>
              <dd className="mt-1 text-muted-foreground">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card p-6 space-y-4">
        <h2 className="text-xl font-semibold">Start with a clean watchlist</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Rebuild the short list first, then let BingeWise suggest what to watch
          next. It is free, and you can keep your lists private or make them
          public.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/auth/register"
            className="btn-primary h-11 px-6 inline-flex items-center justify-center text-sm font-semibold"
          >
            Create a free account
          </Link>
          <Link
            href="/watchlists"
            className="btn-outline h-11 px-6 inline-flex items-center justify-center text-sm font-semibold"
          >
            Browse public watchlists
          </Link>
        </div>
        <p className="text-xs text-muted-foreground">
          BingeWise is available on the web,{" "}
          <a
            href="https://apps.apple.com/app/bingewise/id6785883525"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            iOS
          </a>
          , and{" "}
          <a
            href="https://play.google.com/store/apps/details?id=com.bingewise.app"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            Android
          </a>
          .
        </p>
      </section>
    </article>
  );
}
