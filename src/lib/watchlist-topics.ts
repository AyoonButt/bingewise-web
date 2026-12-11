/**
 * Public-watchlist topic taxonomy for /watchlists/[topic] hub pages.
 * Client-safe (pure data + matching) — used by the hub route, the
 * /watchlists Discover chips, watchlist detail topic links, and the sitemap.
 *
 * A watchlist matches a topic when any keyword appears (as a bounded term)
 * in its name or description. Lists can match multiple topics. Topics are
 * only indexed when they aggregate enough titles (see MIN_TOPIC_TOTAL_ITEMS)
 * to avoid thin hub pages.
 */

export interface WatchlistTopic {
  slug: string;
  label: string;
  /** Lowercase terms matched against list name + description. */
  keywords: string[];
  /** Short editorial intro rendered at the top of the hub page. */
  blurb: string;
}

/** Minimum aggregate titles for a topic hub to be indexable. */
export const MIN_TOPIC_TOTAL_ITEMS = 20;

export const WATCHLIST_TOPICS: WatchlistTopic[] = [
  {
    slug: "anime",
    label: "Anime",
    keywords: ["anime", "manga"],
    blurb:
      "Japanese animation spans quiet slice-of-life series, sprawling shonen epics, and films that rank among the best animated works ever made. These public watchlists gather the anime worth your time — starter picks, all-time essentials, and the underrated series regulars swear by.",
  },
  {
    slug: "marvel",
    label: "Marvel",
    keywords: ["marvel", "mcu"],
    blurb:
      "From Iron Man to the current saga, Marvel's films and series reward watching in the right order. These curated Marvel watchlists lay out chronological orders, essential arcs, and deep cuts across the MCU's sprawling catalogue.",
  },
  {
    slug: "star-wars",
    label: "Star Wars",
    keywords: ["star wars", "start wars"],
    blurb:
      "A galaxy far, far away — in release order, chronological order, or machete order. These Star Wars watchlists collect the films and series (including the animated essentials) into viewing orders that actually make sense.",
  },
  {
    slug: "underrated",
    label: "Underrated",
    keywords: ["underrated", "hidden gem", "hidden gems", "overlooked", "lesser known", "underappreciated"],
    blurb:
      "The films and shows everyone should have seen and hardly anyone has. These lists rescue overlooked titles from algorithmic obscurity — small releases, buried catalogue gems, and side-named series that outclass the hits they sit beside.",
  },
  {
    slug: "horror",
    label: "Horror",
    keywords: ["horror", "scary", "haunted", "halloween", "spooky"],
    blurb:
      "Elevated horror, slashers, ghost stories, and the slow-burn dread that stays with you. Whether you want the scariest films ever made or just great horror for a Friday night, these curated lists have you covered.",
  },
  {
    slug: "sci-fi",
    label: "Sci-Fi",
    keywords: ["sci-fi", "science fiction", "star trek"],
    blurb:
      "Space operas, time travel, artificial intelligence, and first contact. These science-fiction watchlists collect the genre's landmarks and its best-hidden corners, from classic Star Trek to modern prestige sci-fi.",
  },
  {
    slug: "fantasy",
    label: "Fantasy",
    keywords: ["fantasy", "middle earth", "lord of the rings", "witcher", "dragon", "magic"],
    blurb:
      "Epic quests, wizarding worlds, and dragons. These fantasy watchlists gather the films and series that build entire worlds — from Middle-earth journeys to modern fantasy television.",
  },
  {
    slug: "harry-potter",
    label: "Harry Potter",
    keywords: ["harry potter", "wizarding world", "hogwarts"],
    blurb:
      "All eight films, the Fantastic Beasts prequels, and the wider Wizarding World in the right order. These Harry Potter watchlists help you plan the perfect rewatch marathon, films in story order.",
  },
  {
    slug: "comedy",
    label: "Comedy",
    keywords: ["comedy", "funny", "sitcom"],
    blurb:
      "Comfort sitcoms, sharp stand-up-adjacent series, and comedies that reliably fix a bad day. These lists collect the funny films and shows worth queuing up when you need to laugh.",
  },
  {
    slug: "animation",
    label: "Animation",
    keywords: ["animated", "animation", "cartoon", "pixar", "ghibli"],
    blurb:
      "Animation for adults and kids alike — Pixar landmarks, Studio Ghibli masterpieces, and animated series that rival live action. These watchlists gather the medium's best, whatever your age.",
  },
  {
    slug: "action",
    label: "Action",
    keywords: ["action"],
    blurb:
      "Stunt-driven blockbusters, martial-arts classics, and chase films that never let up. These action watchlists are built for evenings when momentum matters more than meditation.",
  },
  {
    slug: "thriller",
    label: "Thriller",
    keywords: ["thriller", "suspense"],
    blurb:
      "Tense, tightly-plotted films and series that keep you guessing until the final scene. These thriller watchlists gather the suspense titles worth your full attention.",
  },
  {
    slug: "crime",
    label: "Crime",
    keywords: ["crime", "detective", "noir", "heist", "mafia"],
    blurb:
      "Heists, detectives, mob epics, and true-crime series. These crime watchlists collect the genre's essentials — the cases, capers, and investigations that defined it.",
  },
  {
    slug: "romance",
    label: "Romance",
    keywords: ["romance", "romantic"],
    blurb:
      "Love stories that earn their endings — from classic romances to modern relationship dramas. These watchlists gather the romantic films and series worth staying in for.",
  },
  {
    slug: "drama",
    label: "Drama",
    keywords: ["drama"],
    blurb:
      "Prestige dramas, character studies, and the series everyone will be talking about. These drama watchlists collect the television and film worth slowing down for.",
  },
  {
    slug: "documentaries",
    label: "Documentaries",
    keywords: ["documentary", "documentaries", "docuseries", "true crime"],
    blurb:
      "True stories, investigations, and documentary series that change how you see a subject. These watchlists gather the nonfiction worth your attention, from landmark films to gripping docuseries.",
  },
  {
    slug: "disney",
    label: "Disney",
    keywords: ["disney", "pixar"],
    blurb:
      "Disney and Pixar films and series in the orders worth watching. These watchlists collect animated classics, franchise timelines, and family viewing plans across Disney+.",
  },
  {
    slug: "dc",
    label: "DC",
    keywords: ["dc", "batman", "superman", "justice league", "joker"],
    blurb:
      "Batman, Superman, and the wider DC universe in watchable order. These DC watchlists sort the films and animated series into timelines that actually flow.",
  },
  {
    slug: "superheroes",
    label: "Superheroes",
    keywords: ["superhero", "superheroes"],
    blurb:
      "Caped crusaders across Marvel, DC, and beyond. These superhero watchlists collect the essential films and series — and the animated deep cuts worth seeking out.",
  },
  {
    slug: "classics",
    label: "Classics",
    keywords: ["classic", "classics", "golden age", "old hollywood"],
    blurb:
      "The films that built cinema — golden-age Hollywood, landmark directors, and timeless stories. These classic watchlists are a guided tour through essential film history.",
  },
  {
    slug: "christmas",
    label: "Christmas",
    keywords: ["christmas", "xmas"],
    blurb:
      "Holiday movies and festive series for the December watchlist. These Christmas watchlists mix modern favorites with the classics that make the season.",
  },
  {
    slug: "family",
    label: "Family & Kids",
    keywords: ["family", "kids", "children"],
    blurb:
      "Films and shows the whole household can enjoy together. These family watchlists collect age-appropriate animated and live-action picks for kids and grown-ups alike.",
  },
  {
    slug: "k-drama",
    label: "K-Drama",
    keywords: ["k-drama", "korean drama", "korean"],
    blurb:
      "Korean television and film have never been more essential viewing. These K-drama watchlists gather the romantic, thriller, and slice-of-life series leading the Hallyu wave.",
  },
  {
    slug: "netflix",
    label: "Netflix",
    keywords: ["netflix"],
    blurb:
      "What's actually worth watching on Netflix right now — originals, licensed gems, and this month's essential additions. These Netflix watchlists cut through the catalogue to the titles that matter.",
  },
];

const TOPIC_BY_SLUG = new Map(WATCHLIST_TOPICS.map((t) => [t.slug, t]));

export function getWatchlistTopic(slug: string): WatchlistTopic | null {
  return TOPIC_BY_SLUG.get(slug) ?? null;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** True when any topic keyword appears as a bounded term in name/description. */
export function matchWatchlistTopic(
  watchlist: { name: string; description?: string | null },
  topic: WatchlistTopic
): boolean {
  const haystack = `${watchlist.name} ${watchlist.description ?? ""}`.toLowerCase();
  return topic.keywords.some((keyword) => {
    const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(keyword)}([^a-z0-9]|$)`);
    return pattern.test(haystack);
  });
}

/** All topics a watchlist matches (name/description keyword based). */
export function matchWatchlistTopics(watchlist: {
  name: string;
  description?: string | null;
}): WatchlistTopic[] {
  return WATCHLIST_TOPICS.filter((topic) => matchWatchlistTopic(watchlist, topic));
}

/** Topic → matching-list count over a set of (public) watchlists. */
export function countWatchlistsByTopic(
  watchlists: Array<{ name: string; description?: string | null }>
): Array<{ topic: WatchlistTopic; listCount: number }> {
  return WATCHLIST_TOPICS.map((topic) => ({
    topic,
    listCount: watchlists.filter((w) => matchWatchlistTopic(w, topic)).length,
  })).filter((entry) => entry.listCount > 0);
}
