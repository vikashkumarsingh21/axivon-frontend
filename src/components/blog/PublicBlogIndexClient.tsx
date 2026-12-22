"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Search } from "lucide-react";
import { SafeEditorialImage } from "@/components/marketing/SafeEditorialImage";
import { resolvePublicAuthorProfile } from "@/lib/company";

export interface PublicArticleSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags?: string[];
  readingTimeMin: number;
  publishedAt?: string | null;
  coverImage?: string | null;
  authorName?: string;
  authorRole?: string;
  views?: number;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "Recently published";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "Published";
  }
}

function formatShortDate(dateStr?: string | null): string {
  if (!dateStr) return "Recent";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "Published";
  }
}

export default function PublicBlogIndexClient({
  initialPosts,
}: {
  initialPosts: PublicArticleSummary[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const post of initialPosts) {
      if (post.category) unique.add(post.category);
    }
    return ["All", ...Array.from(unique)];
  }, [initialPosts]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialPosts.filter((post) => {
      const matchesCategory =
        selectedCategory === "All" ||
        post.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        (post.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [initialPosts, selectedCategory, search]);

  const featuredPost = filteredPosts[0] ?? null;
  const archivePosts = featuredPost ? filteredPosts.slice(1) : [];

  const featuredAuthor = featuredPost
    ? resolvePublicAuthorProfile(featuredPost.authorName, featuredPost.category)
    : null;

  return (
    <div className="mx-auto max-w-[90rem] px-5 pt-12 pb-20 sm:px-8 sm:pt-16 lg:px-10">
      {/* Masthead */}
      <header className="max-w-3xl">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
          01 · Engineering Journal &amp; Guides — Insights From Our Building Teams
        </p>

        <h1
          className="mt-4 text-[2.55rem] font-semibold leading-[1.04] tracking-[-0.025em] text-[#181715] sm:text-5xl lg:text-[3.5rem]"
          style={{
            fontFamily:
              'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
          }}
        >
          Engineering journal &amp; guides.
        </h1>

        <p className="mt-4 max-w-[60ch] text-base leading-[1.68] text-[#33302B]">
          First-hand technical insights, software architecture decisions, and practical
          engineering trade-offs from Axivon Technologies.
        </p>
      </header>

      {/* Featured Editorial Lead Card */}
      {featuredPost && featuredAuthor && (
        <article className="group mt-10 overflow-hidden rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] transition-colors hover:border-[#B8AF9F]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Framed Photo */}
            <Link
              href={`/blog/${featuredPost.slug}`}
              className="relative block aspect-[16/10] w-full overflow-hidden bg-[#EFECE4] lg:col-span-6 lg:aspect-auto lg:min-h-[340px]"
              tabIndex={-1}
              aria-hidden="true"
            >
              <SafeEditorialImage
                src={featuredPost.coverImage || "/assets/images/studio/editorial-hero-desk.jpg"}
                alt={featuredPost.title}
                width={960}
                height={600}
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="h-full w-full object-cover object-center transition-transform duration-500 motion-safe:group-hover:scale-[1.02]"
              />
              <span className="absolute top-4 left-4 rounded-md bg-[#7D4A2F] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#FFFFFF]">
                Featured // 01
              </span>
            </Link>

            {/* Right Editorial Summary */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10">
              <div>
                <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#525754]">
                  <span>{formatDate(featuredPost.publishedAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredPost.readingTimeMin} min read</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#7D4A2F]">
                    {featuredPost.category}
                  </span>
                </p>

                <h2
                  className="mt-4 text-2xl font-semibold leading-[1.15] tracking-[-0.02em] text-[#181715] sm:text-3xl lg:text-[2.15rem]"
                  style={{
                    fontFamily:
                      'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                  }}
                >
                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="transition-colors hover:text-[#2F4F46] focus-visible:outline-none focus-visible:underline"
                  >
                    {featuredPost.title}
                  </Link>
                </h2>

                <p className="mt-4 max-w-[56ch] text-sm leading-[1.7] text-[#33302B] sm:text-base">
                  {featuredPost.excerpt}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#EAE5DA] pt-5">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C3D3CD] bg-[#EBF1EE] font-mono text-[11px] font-semibold text-[#2F4F46]"
                  >
                    {getInitials(featuredAuthor.name)}
                  </span>
                  <div className="text-xs leading-snug">
                    <span className="font-semibold text-[#181715]">
                      {featuredAuthor.name}
                    </span>
                    <span className="text-[#525754]"> · {featuredAuthor.role}</span>
                  </div>
                </div>

                <Link
                  href={`/blog/${featuredPost.slug}`}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-5 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2"
                >
                  <span>Read Full Article</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </article>
      )}

      {/* Centered Section Rule + Quiet Filter Controls */}
      <div className="mt-12 flex items-center gap-4">
        <span className="h-px flex-1 bg-[#DFDDD6]" aria-hidden="true" />
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525754]">
          02 / Archive &amp; Technical Guides
        </p>
        <span className="h-px flex-1 bg-[#DFDDD6]" aria-hidden="true" />
      </div>

      {/* Discrete Filter & Search Bar */}
      {(categories.length > 2 || initialPosts.length > 3) && (
        <div className="mt-6 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          <div
            role="group"
            aria-label="Filter journal articles by category"
            className="flex flex-wrap items-center gap-2"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[34px] rounded-md border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] ${
                    active
                      ? "border-[#2F4F46] bg-[#2F4F46] text-[#F7F6F2]"
                      : "border-[#DDD6C8] bg-[#FFFFFF] text-[#33302B] hover:border-[#B8AF9F]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <label htmlFor="blog-search-input" className="sr-only">
              Search articles
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#525754]"
              aria-hidden="true"
            />
            <input
              id="blog-search-input"
              type="search"
              placeholder="Search guides..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] py-2 pr-3 pl-9 text-xs text-[#181715] placeholder:text-[#525754] transition-colors focus:border-[#2F4F46] focus:outline-none focus:ring-2 focus:ring-[#2F4F46]/20"
            />
          </div>
        </div>
      )}

      {/* 3-Column Compact Archive Grid (matches mockup) */}
      {filteredPosts.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-12 text-center">
          <BookOpen className="mx-auto mb-3 h-7 w-7 text-[#525754]" aria-hidden="true" />
          <h2 className="font-heading text-base font-semibold text-[#181715]">
            No articles match your criteria
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-xs text-[#525754]">
            Try choosing a different category or clearing your search term.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearch("");
            }}
            className="mt-4 inline-flex items-center rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-4 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {(archivePosts.length > 0 ? archivePosts : filteredPosts).map((post) => {
            const author = resolvePublicAuthorProfile(post.authorName, post.category);
            return (
              <article
                key={post.id || post.slug}
                className="group flex h-full flex-col justify-between rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-4 transition-colors duration-200 hover:border-[#B8AF9F] motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
              >
                <div className="flex items-start gap-3.5">
                  {/* Left Compact Square Thumbnail */}
                  <Link
                    href={`/blog/${post.slug}`}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E6E0D5] bg-[#EFECE4]"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <SafeEditorialImage
                      src={post.coverImage || "/assets/images/placeholder.jpg"}
                      alt={post.title}
                      width={160}
                      height={160}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center transition-transform duration-300 motion-safe:group-hover:scale-[1.04]"
                    />
                  </Link>

                  {/* Right Compact Content */}
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[10px] text-[#525754]">
                      <span>{formatShortDate(post.publishedAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.readingTimeMin}m read</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#7D4A2F]">{post.category}</span>
                    </p>

                    <h2 className="mt-1.5 font-heading text-[15px] font-semibold leading-snug tracking-[-0.015em] text-[#181715]">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="line-clamp-2 transition-colors hover:text-[#2F4F46] focus-visible:outline-none focus-visible:underline"
                      >
                        {post.title}
                      </Link>
                    </h2>

                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#525754]">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                {/* Tags + Author Footer */}
                <div className="mt-4 border-t border-[#EAE5DA] pt-3">
                  {post.tags && post.tags.length > 0 && (
                    <p className="mb-2 truncate font-mono text-[10px] text-[#525754]">
                      {post.tags.slice(0, 3).join(" · ")}
                    </p>
                  )}
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#DFDDD6] bg-[#EFECE4] font-mono text-[9px] font-semibold text-[#2F4F46]"
                      >
                        {getInitials(author.name)}
                      </span>
                      <span className="shrink-0 font-medium text-[#181715]">
                        {author.name}
                      </span>
                    </div>
                    <Link
                      href={`/blog/${post.slug}`}
                      aria-label={`Read ${post.title}`}
                      className="shrink-0 font-semibold text-[#2F4F46] transition-colors hover:text-[#181715]"
                    >
                      Read →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Quiet Bottom Insights Band */}
      <div className="mt-14 flex items-center gap-4">
        <span className="h-px flex-1 bg-[#DFDDD6]" aria-hidden="true" />
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525754]">
          03 / Get Insights &amp; Scope Directly
        </p>
        <span className="h-px flex-1 bg-[#DFDDD6]" aria-hidden="true" />
      </div>

      <section className="mt-6 flex flex-col items-start justify-between gap-6 rounded-xl border border-[#DDD6C8] bg-[#EFECE4] p-6 sm:p-8 md:flex-row md:items-center">
        <div className="max-w-xl">
          <h2
            className="text-2xl font-semibold tracking-[-0.02em] text-[#181715]"
            style={{
              fontFamily:
                'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
            }}
          >
            Planning a software, web, or automation build?
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#33302B]">
            Explore our engineering services or send your technical brief for a written
            architecture review and milestone estimate.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Link
            href="/resources"
            className="inline-flex min-h-[42px] items-center rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#181715] transition-colors hover:border-[#2F4F46]"
          >
            Browse Resources
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-5 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37]"
          >
            <span>Start a Project</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
