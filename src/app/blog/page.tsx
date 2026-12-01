import type { Metadata } from "next";
import PublicBlogIndexClient, { PublicArticleSummary } from "@/components/blog/PublicBlogIndexClient";
import { BLOG_POSTS } from "@/data/blog-posts";

export const metadata: Metadata = {
  title: "Blog & Engineering Insights | Axivon Technologies",
  description:
    "Expert technical articles, cloud infrastructure evaluations, system designs, AI automation blueprints, and developer guides from Axivon Technologies.",
  keywords: [
    "Axivon Technology Blog",
    "Software Engineering Gujarat",
    "Cloud Architecture Guide",
    "DevOps Best Practices",
    "AI Business Automation",
    "Custom Software Development",
  ],
  alternates: {
    canonical: "https://axivontech.in/blog",
  },
  openGraph: {
    title: "Blog & Engineering Insights | Axivon Technologies",
    description:
      "Expert technology guides, AI automation blueprints, custom software insights, and production cloud guides from Axivon Technologies.",
    url: "https://axivontech.in/blog",
    siteName: "Axivon Technologies",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog & Engineering Insights | Axivon Technologies",
    description:
      "Expert technology guides, AI automation blueprints, and production architecture insights from Axivon Technologies.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function BlogPage() {
  let posts: PublicArticleSummary[] = [];

  try {
    const backendUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "https://api.axivontech.in";
    const res = await fetch(`${backendUrl}/api/v1/public/blog?limit=50`, {
      next: { revalidate: 60 },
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
          authorName: p.author?.name || "Axivon Engineering",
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
      authorName: bp.author.name,
      views: 0,
    }));
  }

  return (
    <main className="min-h-screen bg-[#09090B] text-white">
      <PublicBlogIndexClient initialPosts={posts} />
    </main>
  );
}
