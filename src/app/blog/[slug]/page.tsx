import { serializeJsonLd } from "@/lib/seo/serialize-json-ld";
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
import { ReadingProgressBar, ScrollRevealBlock } from "@/components/blog/BlogScrollExperience";
import { BLOG_POSTS } from "@/data/blog-posts";
import { getBackendBaseUrl } from "@/lib/api-url";
import { COMPANY, resolvePublicAuthorProfile, type EditorialAuthorProfile } from "@/lib/company";
import { createPageMetadata, createNoIndexMetadata } from "@/lib/seo/metadata";
import { buildCanonicalUrl } from "@/lib/seo/canonical";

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

interface StructuredSection {
  heading: string;
  body?: string;
  bullets?: string[];
  note?: string | null;
}

interface BlogFaq {
  question: string;
  answer: string;
}

interface ArticleData {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  structuredSections?: StructuredSection[] | null;
  faqs?: BlogFaq[] | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
  status?: "DRAFT" | "PUBLISHED";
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
  authorProfile: EditorialAuthorProfile;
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
        const authorProfile = resolvePublicAuthorProfile(data.post.author?.name, data.post.category);
        return {
          id: data.post.id,
          title: data.post.title,
          slug: data.post.slug,
          excerpt: data.post.excerpt,
          content: data.post.content,
          structuredSections: Array.isArray(data.post.structuredSections) ? data.post.structuredSections : null,
          faqs: Array.isArray(data.post.faqs) ? data.post.faqs : null,
          ctaLabel: data.post.ctaLabel || null,
          ctaHref: data.post.ctaHref || null,
          status: data.post.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
          coverImage: data.post.coverImage || null,
          category: data.post.category,
          tags: data.post.tags || [],
          metaTitle: data.post.metaTitle,
          metaDescription: data.post.metaDescription,
          readingTimeMin: data.post.readingTimeMin || 4,
          publishedAt: data.post.publishedAt || data.post.createdAt,
          updatedAt: data.post.updatedAt || data.post.publishedAt || data.post.createdAt,
          views: data.post.views || 0,
          authorName: authorProfile.name,
          authorProfile,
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

    const normalizedCategory =
      staticPost.category === "Robotics & Embedded Systems" ? "Engineering" : staticPost.category;
    const authorProfile = resolvePublicAuthorProfile(staticPost.author.name, staticPost.category);

    return {
      id: staticPost.slug,
      title: staticPost.title,
      slug: staticPost.slug,
      excerpt: staticPost.excerpt,
      content: markdownContent,
      coverImage: staticPost.featuredImage,
      category: normalizedCategory,
      tags: staticPost.keywords || [],
      metaTitle: staticPost.metaTitle,
      metaDescription: staticPost.metaDescription,
      readingTimeMin: parseInt(staticPost.readingTime) || 5,
      publishedAt: staticPost.publishedDate,
      updatedAt: staticPost.updatedDate || staticPost.publishedDate,
      views: 120,
      authorName: authorProfile.name,
      authorProfile,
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
    return createNoIndexMetadata({
      title: "Article Not Found",
      description: "The requested engineering article could not be found.",
    });
  }

  const isDraft = article.status === "DRAFT";

  return createPageMetadata({
    title: article.metaTitle || article.title,
    description: article.metaDescription || article.excerpt,
    path: `/blog/${article.slug}`,
    keywords: article.tags,
    noindex: isDraft,
    type: "article",
    publishedTime: article.publishedAt || undefined,
    modifiedTime: article.updatedAt || article.publishedAt || undefined,
    authors: [article.authorProfile.name],
    image: article.coverImage,
    imageAlt: article.title,
  });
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

  const canonicalArticleUrl = buildCanonicalUrl(`/blog/${article.slug}`);

  // Structured Data Schema (JSON-LD)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    image: article.coverImage
      ? [new URL(article.coverImage, COMPANY.canonicalUrl).toString()]
      : [COMPANY.media.logoFullUrl],
    datePublished: article.publishedAt || new Date().toISOString(),
    dateModified: article.updatedAt || article.publishedAt || new Date().toISOString(),
    author: article.authorProfile.isPerson
      ? {
          "@type": "Person",
          name: article.authorProfile.name,
          jobTitle: article.authorProfile.role,
          url: article.authorProfile.profileUrl,
        }
      : {
          "@type": "Organization",
          name: article.authorProfile.name,
          url: article.authorProfile.profileUrl,
        },
    publisher: {
      "@type": "Organization",
      "@id": `${COMPANY.canonicalUrl}/#organization`,
      name: COMPANY.brandName,
      url: COMPANY.canonicalUrl,
      logo: {
        "@type": "ImageObject",
        url: COMPANY.media.logoFullUrl,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalArticleUrl,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: buildCanonicalUrl("/") },
      { "@type": "ListItem", position: 2, name: "Blog", item: buildCanonicalUrl("/blog") },
      { "@type": "ListItem", position: 3, name: article.title, item: canonicalArticleUrl },
    ],
  };

  return (
    <article className="min-h-screen bg-[#09090B] text-neutral-200">
      <ReadingProgressBar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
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

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400 border-t border-white/[0.06]">
            <span>
              By <strong className="font-medium text-neutral-200">{article.authorProfile.name}</strong>
              <span className="text-neutral-500"> · {article.authorProfile.role}</span>
            </span>
            {article.views !== undefined && article.views > 0 && (
              <span className="inline-flex items-center gap-1 font-mono text-neutral-500">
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

        {/* Main Article Content (Structured Sections or Markdown) */}
        <div className="pt-4 border-t border-white/[0.07]">
          {article.structuredSections && article.structuredSections.length > 0 ? (
            <div className="space-y-8">
              {article.structuredSections.length >= 2 && (
                <nav
                  aria-label="Article sections"
                  className="p-4 rounded-xl bg-[#111215] border border-white/[0.07] space-y-2"
                >
                  <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                    In This Article
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {article.structuredSections.map((sec, idx) => (
                      <a
                        key={idx}
                        href={`#section-${idx}`}
                        className="px-2.5 py-1 rounded-lg bg-[#0B0C0F] border border-white/[0.06] hover:border-white/20 text-xs text-neutral-300 hover:text-white transition-colors"
                      >
                        {sec.heading}
                      </a>
                    ))}
                  </div>
                </nav>
              )}

              {article.structuredSections.map((sec, idx) => (
                <ScrollRevealBlock key={idx} delayMs={40}>
                  <section id={`section-${idx}`} className="space-y-3 scroll-mt-20">
                    <h2 className="text-xl sm:text-2xl font-bold text-[#F4F4F5] tracking-tight">
                      {sec.heading}
                    </h2>
                    {sec.body && (
                      <p className="text-sm sm:text-base text-neutral-300 leading-relaxed whitespace-pre-line">
                        {sec.body}
                      </p>
                    )}
                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="space-y-1.5 pl-5 list-disc text-sm sm:text-base text-neutral-300">
                        {sec.bullets.map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}
                    {sec.note && (
                      <div className="p-4 rounded-xl bg-[#111215] border-l-2 border-[#e8a064] text-xs sm:text-sm text-neutral-300">
                        {sec.note}
                      </div>
                    )}
                  </section>
                </ScrollRevealBlock>
              ))}
            </div>
          ) : (
            <ArticleMarkdownRenderer content={article.content} />
          )}
        </div>

        {/* Structured FAQs (AEO) */}
        {article.faqs && article.faqs.length > 0 && (
          <section className="pt-8 border-t border-white/[0.07] space-y-4">
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: serializeJsonLd({
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: article.faqs.map((f) => ({
                    "@type": "Question",
                    name: f.question,
                    acceptedAnswer: { "@type": "Answer", text: f.answer },
                  })),
                }),
              }}
            />
            <h2 className="text-xl font-bold text-[#F4F4F5]">Frequently Asked Questions</h2>
            <div className="space-y-3">
              {article.faqs.map((f, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-[#111215] border border-white/[0.07] space-y-1.5">
                  <h3 className="text-sm font-semibold text-white">{f.question}</h3>
                  <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">{f.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Contextual Services & Marketing / Inquiry CTA */}
        <section className="p-6 rounded-2xl bg-[#111215] border border-white/[0.08] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white">Ready to build with Axivon Technologies?</h3>
              <p className="text-xs text-neutral-400 mt-1">
                Discuss your architecture, timeline, and custom software requirements with our engineering team.
              </p>
            </div>
            <Link
              href={article.ctaHref || "/contact"}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#e8a064] hover:bg-[#d69055] text-[#0B0C0F] font-semibold text-xs whitespace-nowrap transition-colors"
            >
              {article.ctaLabel || "Request a Project Proposal"}
            </Link>
          </div>

          <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center gap-2 text-xs">
            <span className="text-neutral-500 mr-1">Explore Services:</span>
            <Link href="/services/web-development" className="px-2.5 py-1 rounded-lg bg-[#0B0C0F] border border-white/[0.06] text-neutral-300 hover:text-white hover:border-white/20 transition-colors">
              Website Development
            </Link>
            <Link href="/services/mobile-app-development" className="px-2.5 py-1 rounded-lg bg-[#0B0C0F] border border-white/[0.06] text-neutral-300 hover:text-white hover:border-white/20 transition-colors">
              Mobile Apps
            </Link>
            <Link href="/services/ai-solutions" className="px-2.5 py-1 rounded-lg bg-[#0B0C0F] border border-white/[0.06] text-neutral-300 hover:text-white hover:border-white/20 transition-colors">
              AI &amp; ML Solutions
            </Link>
            <Link href="/services/custom-software-development" className="px-2.5 py-1 rounded-lg bg-[#0B0C0F] border border-white/[0.06] text-neutral-300 hover:text-white hover:border-white/20 transition-colors">
              Custom Software
            </Link>
            <Link href="/services/cloud-solutions" className="px-2.5 py-1 rounded-lg bg-[#0B0C0F] border border-white/[0.06] text-neutral-300 hover:text-white hover:border-white/20 transition-colors">
              Cloud &amp; Automation
            </Link>
          </div>
        </section>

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
