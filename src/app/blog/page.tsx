import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import PublicBlogIndexClient, { PublicArticleSummary } from "@/components/blog/PublicBlogIndexClient";
import { BLOG_POSTS } from "@/data/blog-posts";
import { getBackendBaseUrl } from "@/lib/api-url";
import { resolvePublicAuthorProfile } from "@/lib/company";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Blog & Engineering Insights",
  description:
    "Technical articles, cloud infrastructure evaluations, system designs, AI automation blueprints, and developer guides from Axivon Technologies.",
  path: "/blog",
  keywords: [
    "Axivon Technology Blog",
    "Software Engineering India",
    "Cloud Architecture Guide",
    "DevOps Best Practices",
    "AI Business Automation",
    "Custom Software Development",
  ],
});

export default async function BlogPage() {
  let posts: PublicArticleSummary[] = [];

  try {
    const backendUrl = getBackendBaseUrl();
    const res = await fetch(`${backendUrl}/api/v1/public/blog?limit=50`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(2500),
    }).catch(() => null);

    if (res && res.ok) {
      const data = await res.json();
      if (Array.isArray(data.posts) && data.posts.length > 0) {
        posts = data.posts.map((p: any) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt,
          category: p.category,
          readingTimeMin: p.readingTimeMin || 4,
          publishedAt: p.publishedAt || p.createdAt,
          coverImage: p.coverImage || null,
          authorName: resolvePublicAuthorProfile(p.author?.name, p.category).name,
          views: p.views || 0,
        }));
      }
    }
  } catch {
    // Graceful fallback
  }

  // If no DB posts exist yet, use static seed posts
  if (posts.length === 0) {
    posts = BLOG_POSTS.map((bp, idx) => ({
      id: `seed-${idx}`,
      slug: bp.slug,
      title: bp.title,
      excerpt: bp.excerpt,
      category: bp.category === "Robotics & Embedded Systems" ? "Engineering" : bp.category,
      readingTimeMin: parseInt(bp.readingTime) || 5,
      publishedAt: bp.publishedDate,
      coverImage: bp.featuredImage,
      authorName: resolvePublicAuthorProfile(bp.author.name, bp.category).name,
      views: 0,
    }));
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
        ]}
      />
      <PublicBlogIndexClient initialPosts={posts} />
    </div>
  );
}
