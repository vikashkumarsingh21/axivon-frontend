"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, Clock, Calendar, ArrowRight, Sparkles, BookOpen } from "lucide-react";
import { ScrollRevealBlock } from "@/components/blog/BlogScrollExperience";
import { resolvePublicAuthorProfile } from "@/lib/company";

export interface PublicArticleSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readingTimeMin: number;
  publishedAt?: string | null;
  coverImage?: string | null;
  authorName?: string;
  views?: number;
}

const CATEGORY_PILLS = [
  "All",
  "Engineering",
  "Hosting & Cloud",
  "AI & Automation",
  "DevOps & Security",
  "Architecture",
  "Web Development",
];

export default function PublicBlogIndexClient({
  initialPosts,
}: {
  initialPosts: PublicArticleSummary[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filteredPosts = useMemo(() => {
    return initialPosts.filter((post) => {
      const matchesCategory =
        selectedCategory === "All" ||
        post.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        !search ||
        post.title.toLowerCase().includes(search.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(search.toLowerCase()) ||
        post.category.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [initialPosts, selectedCategory, search]);

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "Recently Published";
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Published";
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 space-y-12">
        {/* Editorial Header */}
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.08] text-xs font-mono text-neutral-300">
            <Sparkles className="w-3.5 h-3.5 text-neutral-400" />
            <span>Engineering & Architecture Insights</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#F4F4F5] leading-[1.15]">
            Engineering Blueprints, Cloud Architecture & Tech Reviews
          </h1>

          <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
            Technical articles, system designs, cloud scaling benchmarks, and battle-tested tool
            evaluations crafted by Axivon engineers for developers, tech founders, and IT leaders.
          </p>
        </div>

        {/* Filter Bar: Category Pills + Search */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-3 rounded-2xl bg-[#111215] border border-white/[0.07]">
          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {CATEGORY_PILLS.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? "bg-[#F4F4F5] text-[#09090B] font-semibold"
                    : "bg-white/[0.02] text-neutral-400 hover:text-white hover:bg-white/[0.05] border border-transparent"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              placeholder="Search guides & articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/20 transition-colors"
            />
          </div>
        </div>

        {/* Articles Grid (Responsive 3-Column Matte Obsidian) */}
        {filteredPosts.length === 0 ? (
          <div className="py-20 text-center rounded-2xl bg-[#111215] border border-white/[0.07] p-8">
            <BookOpen className="w-8 h-8 text-neutral-600 mx-auto mb-3" />
            <h3 className="text-base font-medium text-white">No articles match your criteria</h3>
            <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
              Try selecting a different category or clearing your search term.
            </p>
            {(search || selectedCategory !== "All") && (
              <button
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                }}
                className="mt-4 px-4 py-2 text-xs font-medium rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/[0.08]"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post, idx) => (
              <ScrollRevealBlock key={post.id || post.slug} delayMs={(idx % 3) * 60} className="flex">
              <Link
                href={`/blog/${post.slug}`}
                className="group flex flex-col w-full rounded-2xl bg-[#111215] border border-white/[0.07] hover:border-white/20 transition-all duration-200 overflow-hidden"
              >
                {/* Cover Image / Fallback Graphic */}
                <div className="relative aspect-video w-full bg-[#0B0C0F] overflow-hidden border-b border-white/[0.06]">
                  {post.coverImage ? (
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-white/[0.02] to-transparent">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                        {post.category}
                      </span>
                      <span className="text-xs font-medium text-neutral-400 mt-2 line-clamp-2 px-4">
                        {post.title}
                      </span>
                    </div>
                  )}
                  {/* Category Pill Tag Overlay */}
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#09090B]/90 backdrop-blur-xs text-neutral-300 border border-white/[0.08]">
                      {post.category}
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-[11px] text-neutral-400 font-mono">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-neutral-500" />
                        {formatDate(post.publishedAt)}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-neutral-500" />
                        {post.readingTimeMin} min read
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-white group-hover:text-neutral-100 transition-colors line-clamp-2 leading-snug">
                      {post.title}
                    </h2>

                    <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-3 border-t border-white/[0.05] flex items-center justify-between text-xs">
                    <span className="text-neutral-500 truncate max-w-[160px]">
                      {resolvePublicAuthorProfile(post.authorName, post.category).name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-neutral-300 group-hover:text-white group-hover:translate-x-0.5 transition-all">
                      Read Article <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
              </ScrollRevealBlock>
            ))}
          </div>
        )}

        {/* Matte Conversion Strip */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#111215] border border-white/[0.07] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Need Production Software, AI, or Cloud Engineering?
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
              Explore our engineering capabilities or request a scoped architecture &amp; cost proposal for your team.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/services"
              className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-white transition-colors"
            >
              Explore Services
            </Link>
            <Link
              href="/contact"
              className="px-5 py-2.5 rounded-xl bg-[#e8a064] hover:bg-[#d69055] text-xs font-semibold text-[#0B0C0F] transition-colors"
            >
              Start a Project
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
