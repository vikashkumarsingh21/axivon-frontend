import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { ReadingProgressHairline } from "@/components/marketing/EditorialMotion";
import PublicBlogIndexClient, {
  type PublicArticleSummary,
} from "@/components/blog/PublicBlogIndexClient";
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

interface RawBackendPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags?: string[];
  readingTimeMin?: number;
  publishedAt?: string | null;
  createdAt?: string | null;
  coverImage?: string | null;
  author?: { name?: string | null } | null;
  views?: number;
}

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
        posts = (data.posts as RawBackendPost[]).map((p) => {
          const author = resolvePublicAuthorProfile(p.author?.name, p.category);
          return {
            id: p.id,
            slug: p.slug,
            title: p.title,
            excerpt: p.excerpt,
            category: p.category,
            tags: Array.isArray(p.tags) ? p.tags : [],
            readingTimeMin: p.readingTimeMin || 4,
            publishedAt: p.publishedAt || p.createdAt,
            coverImage: p.coverImage || null,
            authorName: author.name,
            authorRole: author.role,
            views: p.views || 0,
          };
        });
      }
    }
  } catch {
    // Graceful fallback to static editorial seed posts
  }

  if (posts.length === 0) {
    posts = BLOG_POSTS.map((bp, idx) => {
      const normalizedCategory =
        bp.category === "Robotics & Embedded Systems" ? "Engineering" : bp.category;
      const author = resolvePublicAuthorProfile(bp.author.name, bp.category);
      return {
        id: `seed-${idx}`,
        slug: bp.slug,
        title: bp.title,
        excerpt: bp.excerpt,
        category: normalizedCategory,
        tags: bp.keywords || [],
        readingTimeMin: parseInt(bp.readingTime, 10) || 5,
        publishedAt: bp.publishedDate,
        coverImage: bp.featuredImage,
        authorName: author.name,
        authorRole: author.role,
        views: 0,
      };
    });
  }

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#181715]">
      <ReadingProgressHairline />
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
