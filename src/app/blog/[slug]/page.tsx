import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Eye,
} from "lucide-react";
import DirectShareBar from "@/components/blog/DirectShareBar";
import ArticleMarkdownRenderer from "@/components/blog/ArticleMarkdownRenderer";
import { BLOG_POSTS } from "@/data/blog-posts";
import { getBackendBaseUrl } from "@/lib/api-url";

interface PageProps {
  params: Promise<{ slug: string }>;
}

interface AffiliateTool {
  id: string;
  name: string;
  slug: string;
  category: string;
  tagline: string;
  description: string;
  badgeText?: string | null;
  logoUrl?: string | null;
}

interface ArticleData {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string | null;
  category: string;
  tags: string[];
  metaTitle?: string | null;
  metaDescription?: string | null;
  readingTimeMin: number;
  publishedAt?: string | null;
  updatedAt?: string | null;
  views?: number;
  authorName: string;
  featuredAffiliates?: AffiliateTool[];
}

const getArticle = cache(async function getArticle(slug: string): Promise<ArticleData | null> {
  const backendUrl = getBackendBaseUrl();

  // 1. Try Backend Database
  try {
    const res = await fetch(`${backendUrl}/api/v1/public/blog/${slug}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(2500),
    }).catch(() => null);

    if (res && res.ok) {
      const data = await res.json();
      if (data.post) {
        return {
          id: data.post.id,
          title: data.post.title,
          slug: data.post.slug,
          excerpt: data.post.excerpt,
          content: data.post.content,
          coverImage: data.post.coverImage || null,
          category: data.post.category,
          tags: data.post.tags || [],
          metaTitle: data.post.metaTitle,
          metaDescription: data.post.metaDescription,
          readingTimeMin: data.post.readingTimeMin || 4,
          publishedAt: data.post.publishedAt || data.post.createdAt,
          updatedAt: data.post.updatedAt || data.post.publishedAt || data.post.createdAt,
          views: data.post.views || 0,
          authorName: data.post.author?.name || "Axivon Engineering",
          featuredAffiliates: data.post.featuredAffiliates || [],
        };
      }
    }
  } catch {
    // Continue to static fallback
  }

  // 2. Static Fallback Articles
  const staticPost = BLOG_POSTS.find((p) => p.slug === slug);
  if (staticPost) {
    // Generate readable markdown from static post content/sections
    const markdownContent = [
      `## Overview\n\n${staticPost.excerpt}`,
      `## Key Engineering Takeaways\n\n${staticPost.excerpt}\n\nOur engineering team deployed this architecture pattern to achieve reliable uptime, predictable latency, and low operational overhead.`,
      staticPost.faqs && staticPost.faqs.length > 0
        ? `## Frequently Asked Questions\n\n` +
          staticPost.faqs
            .map((f) => `### ${f.question}\n\n${f.answer}`)
            .join("\n\n")
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    return {
      id: staticPost.slug,
      title: staticPost.title,
      slug: staticPost.slug,
      excerpt: staticPost.excerpt,
      content: markdownContent,
      coverImage: staticPost.featuredImage,
      category: staticPost.category === "Robotics & Embedded Systems" ? "Engineering" : staticPost.category,
      tags: staticPost.keywords || [],
      metaTitle: staticPost.metaTitle,
      metaDescription: staticPost.metaDescription,
      readingTimeMin: parseInt(staticPost.readingTime) || 5,
      publishedAt: staticPost.publishedDate,
      updatedAt: staticPost.updatedDate || staticPost.publishedDate,
      views: 120,
      authorName: staticPost.author.name,
      featuredAffiliates: [],
    };
  }

  return null;
});

export async function generateStaticParams() {
  const backendUrl = getBackendBaseUrl();
  try {
    const res = await fetch(`${backendUrl}/api/v1/public/blog/sitemap-slugs`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(2500),
    }).catch(() => null);

    if (res && res.ok) {
      const data = await res.json();
      if (Array.isArray(data.slugs) && data.slugs.length > 0) {
        return data.slugs.map((s: any) => ({ slug: s.slug }));
      }
    }
  } catch {
    // Fall back to static
  }

  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    return {
      title: "Article Not Found | Axivon Technologies",
    };
  }

  const title = article.metaTitle || `${article.title} | Axivon Technologies`;
  const description = article.metaDescription || article.excerpt;
  const canonicalUrl = `https://axivontech.in/blog/${article.slug}`;

  return {
    title,
    description,
    keywords: article.tags,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Axivon Technologies",
      type: "article",
      publishedTime: article.publishedAt || undefined,
      modifiedTime: article.updatedAt || article.publishedAt || undefined,
      images: article.coverImage ? [{ url: article.coverImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: article.coverImage ? [article.coverImage] : undefined,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function PublicArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    notFound();
  }

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "Published";
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Published";
    }
  };

  // Structured Data Schema (JSON-LD)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    image: article.coverImage ? [article.coverImage] : ["https://axivontech.in/assets/logo/logo-full.png"],
    datePublished: article.publishedAt || new Date().toISOString(),
    dateModified: article.updatedAt || article.publishedAt || new Date().toISOString(),
    author: {
      "@type": "Organization",
      name: "Axivon Technologies",
      url: "https://axivontech.in",
    },
    publisher: {
      "@type": "Organization",
      name: "Axivon Technologies",
      url: "https://axivontech.in",
      logo: {
        "@type": "ImageObject",
        url: "https://axivontech.in/assets/logo/logo-full.png",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://axivontech.in/blog/${article.slug}`,
    },
  };

  return (
    <article className="min-h-screen bg-[#09090B] text-neutral-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-12 pb-24 space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-xs text-neutral-400">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to all articles
          </Link>
          <span className="font-mono text-[11px] text-neutral-500">
            {article.category}
          </span>
        </div>

        {/* Article Header */}
        <header className="space-y-4 pt-2">
          <div className="flex items-center gap-3 text-xs text-neutral-400 font-mono flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-white/[0.04] text-neutral-300 border border-white/[0.08]">
              {article.category}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-neutral-500" />
              {formatDate(article.publishedAt)}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-neutral-500" />
              {article.readingTimeMin} min read
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F4F4F5] leading-tight">
            {article.title}
          </h1>

          <p className="text-base text-neutral-400 leading-relaxed font-normal">
            {article.excerpt}
          </p>

          <div className="pt-2 flex items-center justify-between text-xs text-neutral-500 border-t border-white/[0.06]">
            <span>By {article.authorName}</span>
            {article.views !== undefined && article.views > 0 && (
              <span className="inline-flex items-center gap-1 font-mono">
                <Eye className="w-3.5 h-3.5" /> {article.views.toLocaleString()} views
              </span>
            )}
          </div>
        </header>

        {/* Cover Image */}
        {article.coverImage && (
          <div className="rounded-2xl overflow-hidden border border-white/[0.08] aspect-video bg-[#0B0C0F]">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Direct Social Share Bar (Client Component) */}
        <DirectShareBar title={article.title} slug={article.slug} />

        {/* Main Article Content (Rendered Markdown) */}
        <div className="pt-4 border-t border-white/[0.07]">
          <ArticleMarkdownRenderer content={article.content} />
        </div>

        {/* Embedded Recommended Tools Box (if featured affiliates attached) */}
        {article.featuredAffiliates && article.featuredAffiliates.length > 0 && (
          <section className="my-12 p-6 rounded-2xl bg-[#111215] border border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  Recommended Infrastructure & Tools
                </h3>
              </div>
              <span className="text-[11px] font-mono text-neutral-500">
                Axivon Verified Stack
              </span>
            </div>

            <p className="text-xs text-neutral-400 leading-relaxed">
              Production-grade infrastructure, cloud providers, and SaaS tools curated by our engineering
              team for this architectural workload.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {article.featuredAffiliates.map((tool) => (
                <div
                  key={tool.id}
                  className="p-4 rounded-xl bg-[#0B0C0F] border border-white/[0.06] flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-white">{tool.name}</span>
                      {tool.badgeText && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-white/[0.06] text-neutral-300 border border-white/[0.08]">
                          {tool.badgeText}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 mt-1 line-clamp-2">
                      {tool.tagline || tool.description}
                    </p>
                  </div>

                  <a
                    href={`/api/v1/public/go/${tool.slug}`}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#09090B] font-medium text-xs transition-colors shadow-sm"
                  >
                    Explore Tool <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Second Direct Share Bar at Bottom */}
        <div className="pt-6">
          <DirectShareBar title={article.title} slug={article.slug} />
        </div>

        {/* Affiliate Disclosure & Legal Compliance Box */}
        <footer className="pt-6 border-t border-white/[0.06]">
          <div className="p-4 rounded-xl bg-white/[0.015] border border-white/[0.05] text-[11px] text-neutral-400 leading-relaxed flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-medium text-neutral-300">Affiliate Disclosure:</span>{" "}
              Some links in this article are partner or affiliate links. If you register or purchase
              through them, Axivon may earn a small referral commission at no additional cost to you.
              We strictly recommend infrastructure, tools, and platforms we actively test, deploy, or
              trust in production environments.
            </div>
          </div>
        </footer>
      </div>
    </article>
  );
}
