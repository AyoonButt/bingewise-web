import { Metadata } from "next";
import { ArticleJsonLd } from "@/components/seo/JsonLd";
import { getBlogPost, getBlogSlugs } from "@/lib/blog/posts";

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
        authorName="BingeWise Team"
        authorUrl={`${SITE_URL}/legal/about`}
      />

      <header className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>BingeWise Blog</span>
          <span>&middot;</span>
          <time dateTime={post.datePublished}>{post.date}</time>
          <span>&middot;</span>
          <span>{post.readTime}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          {post.title}
        </h1>
      </header>

      <main className="space-y-6 text-muted-foreground leading-relaxed">
        {post.content.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </main>
    </article>
  );
}
