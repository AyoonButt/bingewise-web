import { Metadata } from "next";
import Link from "next/link";
import { ArticleJsonLd, BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { BLOG_POSTS, getBlogPost, getBlogSlugs } from "@/lib/blog/posts";
import { matchWatchlistTopics } from "@/lib/watchlist-topics";

const SITE_URL = "https://www.bingewise.net";

export async function generateStaticParams() {
  return getBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = getBlogPost(params.slug);
  if (!post) {
    return { title: "Article Not Found" };
  }

  const url = `${SITE_URL}/blog/${post.slug}`;
  const imageUrl = `${SITE_URL}/api/og/blog/${post.slug}`;

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      siteName: "BingeWise",
      type: "article",
      publishedTime: post.datePublished,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [imageUrl],
    },
    alternates: { canonical: url },
  };
}

export default function BlogArticlePage({
  params,
}: {
  params: { slug: string };
}) {
  const post = getBlogPost(params.slug);

  if (!post) {
    return (
      <div className="text-center py-20 space-y-4">
        <h1 className="text-2xl font-bold">Article Not Found</h1>
        <p className="text-muted-foreground">
          This article does not exist or has been removed.
        </p>
      </div>
    );
  }

  const matchedTopics = matchWatchlistTopics({
    name: post.title,
    description: post.excerpt,
  });

  const url = `${SITE_URL}/blog/${post.slug}`;
  const imageUrl = `${SITE_URL}/api/og/blog/${post.slug}`;

  return (
    <article className="max-w-3xl mx-auto px-4 py-12 space-y-8 bg-background text-foreground">
      <ArticleJsonLd
        title={post.title}
        description={post.description}
        url={url}
        image={imageUrl}
        datePublished={new Date(post.datePublished).toISOString()}
        dateModified={
          post.dateModified
            ? new Date(post.dateModified).toISOString()
            : undefined
        }
        authorName="BingeWise Team"
        authorUrl={`${SITE_URL}/legal/about`}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: SITE_URL },
          { name: "Blog", url: `${SITE_URL}/blog` },
          { name: post.title, url },
        ]}
      />

      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <li>
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/blog" className="hover:text-foreground">
              Blog
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="line-clamp-1 font-medium text-foreground">
            {post.title}
          </li>
        </ol>
      </nav>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>BingeWise Blog</span>
          <span>&middot;</span>
          <time dateTime={post.datePublished}>{post.date}</time>
          {post.updated && (
            <>
              <span>&middot;</span>
              <span>Updated {post.updated}</span>
            </>
          )}
          <span>&middot;</span>
          <span>{post.readTime}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          {post.title}
        </h1>
      </header>

      <main className="space-y-6 text-muted-foreground leading-relaxed">
        {post.content.map((paragraph, i) => {
          if (paragraph.startsWith("## ")) {
            return (
              <h2 key={i} className="text-xl font-semibold text-foreground pt-4">
                {paragraph.slice(3)}
              </h2>
            );
          }
          if (paragraph.startsWith("### ")) {
            return (
              <h3 key={i} className="text-lg font-semibold text-foreground pt-2">
                {paragraph.slice(4)}
              </h3>
            );
          }
          return <p key={i}>{paragraph}</p>;
        })}
      </main>

      {(() => {
        const related = [...BLOG_POSTS]
          .filter((p) => p.slug !== post.slug)
          .sort((a, b) => b.datePublished.localeCompare(a.datePublished))
          .slice(0, 3);
        if (related.length === 0) return null;
        return (
          <section aria-label="Related articles" className="border-t border-border pt-8 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Keep reading</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {related.map((relatedPost) => (
                <Link
                  key={relatedPost.slug}
                  href={`/blog/${relatedPost.slug}`}
                  className="card block space-y-2 p-4 transition-colors hover:border-primary/40"
                >
                  <h3 className="font-semibold leading-snug">{relatedPost.title}</h3>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {relatedPost.excerpt}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {relatedPost.readTime} · {relatedPost.date}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        );
      })()}

      <aside className="border-t border-border pt-8 space-y-3">
        <h2 className="text-lg font-semibold text-foreground">
          Keep exploring
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Ready to put this into practice?{" "}
          <Link
            href="/watchlists"
            className="underline text-primary hover:text-primary/80"
          >
            Build a movie and TV watchlist
          </Link>{" "}
          or{" "}
          <Link
            href="/"
            className="underline text-primary hover:text-primary/80"
          >
            get personalized recommendations
          </Link>{" "}
          from BingeWise.
        </p>
        {matchedTopics.length > 0 && (
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Explore related watchlists:</span>
            {matchedTopics.map((topic) => (
              <Link
                key={topic.slug}
                href={`/watchlists/${topic.slug}`}
                className="btn-outline inline-flex h-8 items-center rounded-full px-3 text-xs"
              >
                {topic.label}
              </Link>
            ))}
          </p>
        )}
        <p className="text-sm text-muted-foreground leading-relaxed">
          Rebuilding your list after TV Time shut down? See our{" "}
          <Link
            href="/alternatives/tv-time"
            className="underline text-primary hover:text-primary/80"
          >
            TV Time alternatives guide
          </Link>
          .
        </p>
      </aside>
    </article>
  );
}
