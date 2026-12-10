import { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog/posts";

const STATIC_LAST_MODIFIED = new Date("2026-12-10");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticUrls: Array<{
    path: string;
    priority: number;
    changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
    lastModified: Date;
  }> = [
    { path: "/", priority: 1.0, changeFrequency: "daily", lastModified: STATIC_LAST_MODIFIED },
    { path: "/explore", priority: 0.8, changeFrequency: "daily", lastModified: STATIC_LAST_MODIFIED },
    { path: "/watchlists", priority: 0.8, changeFrequency: "daily", lastModified: STATIC_LAST_MODIFIED },
    { path: "/blog", priority: 0.8, changeFrequency: "weekly", lastModified: STATIC_LAST_MODIFIED },
    ...BLOG_POSTS.map((post) => ({
      path: `/blog/${post.slug}`,
      priority: 0.7,
      changeFrequency: "monthly" as const,
      lastModified: new Date(post.datePublished),
    })),
    { path: "/legal/about", priority: 0.4, changeFrequency: "monthly", lastModified: STATIC_LAST_MODIFIED },
    { path: "/legal/faq", priority: 0.4, changeFrequency: "monthly", lastModified: STATIC_LAST_MODIFIED },
    { path: "/legal/support", priority: 0.3, changeFrequency: "monthly", lastModified: STATIC_LAST_MODIFIED },
    { path: "/legal/terms", priority: 0.2, changeFrequency: "yearly", lastModified: STATIC_LAST_MODIFIED },
    { path: "/legal/privacy", priority: 0.2, changeFrequency: "yearly", lastModified: STATIC_LAST_MODIFIED },
    { path: "/legal/account-deletion", priority: 0.2, changeFrequency: "yearly", lastModified: STATIC_LAST_MODIFIED },
  ];

  return staticUrls.map((page) => ({
    url: `https://www.bingewise.net${page.path}`,
    lastModified: page.lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
