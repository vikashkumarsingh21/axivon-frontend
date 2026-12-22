import { serializeJsonLd } from "@/lib/seo/serialize-json-ld";
import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Clock,
  ExternalLink,
  Eye,
  ShieldCheck,
} from "lucide-react";
import DirectShareBar from "@/components/blog/DirectShareBar";
import ArticleMarkdownRenderer from "@/components/blog/ArticleMarkdownRenderer";
import { ReadingProgressHairline } from "@/components/marketing/EditorialMotion";
import { SafeEditorialImage } from "@/components/marketing/SafeEditorialImage";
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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const getArticle = cache(async function getArticle(slug: string): Promise<ArticleData | null> {
  const backendUrl = getBackendBaseUrl();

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
          structuredSections: Array.isArray(data.post.structuredSections)
            ? data.post.structuredSections
            : null,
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
    // Fall back to static seed post
  }

  const staticPost = BLOG_POSTS.find((p) => p.slug === slug);
  if (staticPost) {
    const markdownContent = [
      `## Overview\n\n${staticPost.excerpt}`,
      `## Key Engineering Takeaways\n\nOur engineering team applies these architecture principles to maintain reliable uptime, predictable latency, and clear operational ownership.`,
      staticPost.faqs && staticPost.faqs.length > 0
        ? `## Frequently Asked Questions\n\n` +
          staticPost.faqs.map((f) => `### ${f.question}\n\n${f.answer}`).join("\n\n")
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
      faqs: staticPost.faqs || null,
      coverImage: staticPost.featuredImage,
      category: normalizedCategory,
      tags: staticPost.keywords || [],
      metaTitle: staticPost.metaTitle,
      metaDescription: staticPost.metaDescription,
      readingTimeMin: parseInt(staticPost.readingTime, 10) || 5,
      publishedAt: staticPost.publishedDate,
      updatedAt: staticPost.updatedDate || staticPost.publishedDate,
      views: 0,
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
        return data.slugs.map((s: { slug: string }) => ({ slug: s.slug }));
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

  return createPageMetadata({
    title: article.metaTitle || article.title,
    description: article.metaDescription || article.excerpt,
    path: `/blog/${article.slug}`,
    keywords: article.tags,
    noindex: article.status === "DRAFT",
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

  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== article.slug).slice(0, 2);

  return (
    <article className="min-h-screen bg-[#F6F3EC] text-[#181715]">
      <ReadingProgressHairline />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />

      {/* Top Return Bar */}
      <div className="border-b border-[#DFDDD6] bg-[#F6F3EC]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-3.5 text-xs sm:px-8">
          <Link
            href="/blog"
            className="group inline-flex items-center gap-2 font-medium text-[#525754] transition-colors hover:text-[#181715]"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 text-[#7D4A2F] transition-transform motion-safe:group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            <span>Back to Engineering Journal</span>
          </Link>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D4A2F]">
            {article.category}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-3xl space-y-8 px-5 pt-10 pb-20 sm:px-8 sm:pt-14">
        {/* Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] text-[#525754]">
            <span className="rounded-md border border-[#DEC7B7] bg-[#F6ECE5] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7D4A2F]">
              {article.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#7D4A2F]" aria-hidden="true" />
              <span>{formatDate(article.publishedAt)}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#7D4A2F]" aria-hidden="true" />
              <span>{article.readingTimeMin} min read</span>
            </span>
          </div>

          <h1
            className="text-3xl font-semibold leading-[1.1] tracking-[-0.025em] text-[#181715] sm:text-4xl lg:text-[2.75rem]"
            style={{
              fontFamily:
                'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
            }}
          >
            {article.title}
          </h1>

          <p className="max-w-[66ch] text-base leading-[1.7] text-[#33302B] sm:text-lg">
            {article.excerpt}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFDDD6] pt-4 text-xs">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C3D3CD] bg-[#EBF1EE] font-mono text-[11px] font-semibold text-[#2F4F46]"
              >
                {getInitials(article.authorProfile.name)}
              </span>
              <div>
                <p className="font-semibold text-[#181715]">{article.authorProfile.name}</p>
                <p className="text-[#525754]">{article.authorProfile.role}</p>
              </div>
            </div>

            {article.views !== undefined && article.views > 0 && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#525754]">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{article.views.toLocaleString()} views</span>
              </span>
            )}
          </div>
        </header>

        {/* Framed Hero Cover */}
        {article.coverImage && (
          <figure className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-2.5">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-[#EFECE4]">
              <SafeEditorialImage
                src={article.coverImage}
                alt={article.title}
                width={960}
                height={540}
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </figure>
        )}

        <DirectShareBar title={article.title} slug={article.slug} />

        {/* Body Content */}
        <div className="border-t border-[#DFDDD6] pt-6">
          {article.structuredSections && article.structuredSections.length > 0 ? (
            <div className="space-y-8">
              {article.structuredSections.length >= 2 && (
                <nav
                  aria-label="Article sections"
                  className="rounded-xl border border-[#DDD6C8] bg-[#EFECE4] p-4"
                >
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
                    In This Article
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {article.structuredSections.map((sec, idx) => (
                      <a
                        key={idx}
                        href={`#section-${idx}`}
                        className="rounded-md border border-[#DDD6C8] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#33302B] transition-colors hover:border-[#2F4F46] hover:text-[#181715]"
                      >
                        {sec.heading}
                      </a>
                    ))}
                  </div>
                </nav>
              )}

              {article.structuredSections.map((sec, idx) => (
                <section key={idx} id={`section-${idx}`} className="scroll-mt-24 space-y-3">
                  <h2
                    className="text-2xl font-semibold tracking-[-0.02em] text-[#181715]"
                    style={{
                      fontFamily:
                        'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                    }}
                  >
                    {sec.heading}
                  </h2>
                  {sec.body && (
                    <p className="max-w-[68ch] whitespace-pre-line text-sm leading-[1.78] text-[#33302B] sm:text-base">
                      {sec.body}
                    </p>
                  )}
                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#33302B] sm:text-base">
                      {sec.bullets.map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  )}
                  {sec.note && (
                    <div className="rounded-r-lg border-l-2 border-[#7D4A2F] bg-[#EFECE4] p-4 text-xs leading-relaxed text-[#33302B] sm:text-sm">
                      {sec.note}
                    </div>
                  )}
                </section>
              ))}
            </div>
          ) : (
            <ArticleMarkdownRenderer content={article.content} />
          )}
        </div>

        {/* Structured FAQs */}
        {article.faqs && article.faqs.length > 0 && (
          <section className="space-y-4 border-t border-[#DFDDD6] pt-8">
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
            <h2
              className="text-2xl font-semibold text-[#181715]"
              style={{
                fontFamily:
                  'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
              }}
            >
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {article.faqs.map((f, idx) => (
                <div
                  key={idx}
                  className="space-y-1.5 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-5"
                >
                  <h3 className="font-heading text-sm font-semibold text-[#181715]">
                    {f.question}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#33302B] sm:text-sm">
                    {f.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Contextual CTA */}
        <section className="space-y-5 rounded-xl border border-[#DDD6C8] bg-[#EFECE4] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#181715]">
                Ready to build with Axivon Technologies?
              </h2>
              <p className="mt-1 text-xs text-[#33302B] sm:text-sm">
                Discuss your architecture, timeline, and custom software requirements with our team.
              </p>
            </div>
            <Link
              href={article.ctaHref || "/contact"}
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-5 py-2.5 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37]"
            >
              <span>{article.ctaLabel || "Request a Proposal"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[#DDD6C8] pt-4 text-xs">
            <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#525754]">
              Explore Services:
            </span>
            {[
              { href: "/services/web-development", label: "Web Development" },
              { href: "/services/mobile-app-development", label: "Mobile Apps" },
              { href: "/services/ai-solutions", label: "AI Solutions" },
              { href: "/services/custom-software-development", label: "Custom Software" },
              { href: "/services/cloud-solutions", label: "Cloud" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md border border-[#DDD6C8] bg-[#FFFFFF] px-2.5 py-1 text-[#33302B] transition-colors hover:border-[#2F4F46] hover:text-[#181715]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Affiliates (if present) */}
        {article.featuredAffiliates && article.featuredAffiliates.length > 0 && (
          <section className="space-y-4 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.08em] text-[#181715]">
                Recommended Infrastructure &amp; Tools
              </h2>
              <span className="font-mono text-[10px] text-[#525754]">Verified Stack</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {article.featuredAffiliates.map((tool) => (
                <div
                  key={tool.id}
                  className="flex flex-col justify-between space-y-3 rounded-lg border border-[#EAE5DA] bg-[#FAF8F4] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#181715]">{tool.name}</span>
                      {tool.badgeText && (
                        <span className="rounded border border-[#DDD6C8] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] text-[#525754]">
                          {tool.badgeText}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[#525754]">
                      {tool.tagline || tool.description}
                    </p>
                  </div>
                  <a
                    href={`/api/v1/public/go/${tool.slug}`}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-3 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37]"
                  >
                    <span>Explore Tool</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Articles */}
        {relatedPosts.length > 0 && (
          <section className="border-t border-[#DFDDD6] pt-8">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
              Continue Reading
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.slug}
                  href={`/blog/${rp.slug}`}
                  className="group rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-4 transition-colors hover:border-[#B8AF9F]"
                >
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7D4A2F]">
                    {rp.category}
                  </p>
                  <h3 className="mt-1.5 font-heading text-sm font-semibold leading-snug text-[#181715] transition-colors group-hover:text-[#2F4F46]">
                    {rp.title}
                  </h3>
                  <p className="mt-2 font-mono text-[10px] text-[#525754]">
                    {resolvePublicAuthorProfile(rp.author.name, rp.category).name} · {rp.readingTime}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <DirectShareBar title={article.title} slug={article.slug} />

        {/* Affiliate Disclosure */}
        <footer className="border-t border-[#DFDDD6] pt-6">
          <div className="flex items-start gap-2.5 rounded-lg border border-[#DDD6C8] bg-[#EFECE4] p-4 text-[11px] leading-relaxed text-[#525754]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2F4F46]" aria-hidden="true" />
            <p>
              <strong className="font-semibold text-[#181715]">Affiliate Disclosure:</strong>{" "}
              Some links in this article may be partner or affiliate links. If you register
              through them, Axivon may earn a referral commission at no additional cost to you.
              We only recommend tools we actively evaluate or trust in production.
            </p>
          </div>
        </footer>
      </div>
    </article>
  );
}
