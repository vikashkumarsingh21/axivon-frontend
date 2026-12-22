"use client";

import React, { useState, useMemo } from "react";
import {
  ExternalLink,
  ShieldCheck,
  Search,
  Sparkles,
  Layers,
  ArrowRight,
  Server,
  Globe,
  Database,
  Cpu,
  CheckCircle2,
} from "lucide-react";

export interface AffiliateToolItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  tagline: string;
  description: string;
  affiliateUrl?: string;
  badgeText?: string | null;
  logoUrl?: string | null;
  displayOrder?: number;
}

const CATEGORY_TABS = [
  "All",
  "Hosting & VPS",
  "Cloud & DevOps",
  "Domains & DNS",
  "AI & Automation",
  "Developer Tools",
  "SaaS & Productivity",
];

export default function ResourcesClientView({
  initialAffiliates,
  embedded = false,
}: {
  initialAffiliates: AffiliateToolItem[];
  embedded?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filteredTools = useMemo(() => {
    return initialAffiliates.filter((tool) => {
      const matchesCategory =
        selectedCategory === "All" ||
        tool.category.toLowerCase().includes(selectedCategory.toLowerCase()) ||
        (selectedCategory === "Hosting & VPS" &&
          (tool.category.toLowerCase().includes("hosting") ||
            tool.category.toLowerCase().includes("vps") ||
            tool.category.toLowerCase().includes("cloud")));

      const matchesSearch =
        !search ||
        tool.name.toLowerCase().includes(search.toLowerCase()) ||
        tool.tagline.toLowerCase().includes(search.toLowerCase()) ||
        tool.description.toLowerCase().includes(search.toLowerCase()) ||
        tool.category.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [initialAffiliates, selectedCategory, search]);

  // Group by Category
  const groupedTools = useMemo(() => {
    const groups: Record<string, AffiliateToolItem[]> = {};
    filteredTools.forEach((tool) => {
      const cat = tool.category || "General Tools";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(tool);
    });
    return groups;
  }, [filteredTools]);

  return (
    <div
      id="infrastructure-stack"
      className={embedded ? "border-t border-[#DFDDD6] bg-[#EFECE4] text-[#181715]" : "min-h-screen bg-[#F6F3EC] text-[#181715]"}
    >
      <div className={embedded ? "mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10 py-16 space-y-10" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 space-y-12"}>
        {/* Editorial Header */}
        <div className="max-w-3xl space-y-3">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
            {embedded ? "03 // Production Tech Stack" : "Production Tech Stack"}
          </div>

          {embedded ? (
            <h2
              className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#181715] leading-[1.15]"
              style={{
                fontFamily:
                  'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
              }}
            >
              Tools &amp; infrastructure we use at Axivon
            </h2>
          ) : (
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#161817] leading-[1.15]">
              Tools &amp; Infrastructure We Use at Axivon
            </h1>
          )}

          <p className="text-sm sm:text-base text-[#525754] leading-relaxed">
            The verified cloud hosting providers, developer platforms, VPS infrastructure, and SaaS
            solutions powering our production applications and client architectures.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-3 rounded-2xl bg-[#FFFFFF] border border-[#DFDDD6]">
          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {CATEGORY_TABS.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? "bg-[#F4F4F5] text-[#09090B] font-semibold"
                    : "bg-[#EFECE6] text-[#525754] hover:text-[#2F4F46] hover:bg-[#EFECE6] border border-transparent"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#525754]" />
            <input
              type="text"
              placeholder="Search tools & stacks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#0B0C0F] border border-[#DFDDD6] rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#C5C1B7] transition-colors"
            />
          </div>
        </div>

        {/* Grouped Cards Display */}
        {filteredTools.length === 0 ? (
          <div className="py-20 text-center rounded-2xl bg-[#FFFFFF] border border-[#DFDDD6] p-8">
            <Layers className="w-8 h-8 text-neutral-600 mx-auto mb-3" />
            <h3 className="text-base font-medium text-[#161817]">No tools found</h3>
            <p className="text-xs text-[#525754] mt-1 max-w-sm mx-auto">
              Try selecting a different category or resetting your search term.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {Object.entries(groupedTools).map(([categoryName, tools]) => (
              <div key={categoryName} className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-[#DFDDD6]">
                  <h2 className="text-sm font-semibold tracking-wider uppercase text-[#2E3230]">
                    {categoryName}
                  </h2>
                  <span className="text-xs font-mono text-[#525754]">
                    ({tools.length})
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {tools.map((tool) => (
                    <div
                      key={tool.id}
                      className="group flex flex-col justify-between rounded-2xl bg-[#FFFFFF] border border-[#DFDDD6] hover:border-[#C5C1B7] transition-all duration-200 p-5 sm:p-6 space-y-4"
                    >
                      <div className="space-y-3">
                        {/* Header: Name + Badge */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#0B0C0F] border border-[#DFDDD6] flex items-center justify-center shrink-0 overflow-hidden">
                              {tool.logoUrl ? (
                                <img
                                  src={tool.logoUrl}
                                  alt={tool.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLElement).style.display = "none";
                                  }}
                                />
                              ) : (
                                <Server className="w-4 h-4 text-[#525754]" />
                              )}
                            </div>
                            <div>
                              <h3 className="font-bold text-base text-[#161817] group-hover:text-neutral-100 transition-colors">
                                {tool.name}
                              </h3>
                              <span className="text-[11px] font-mono text-[#525754]">
                                {tool.category}
                              </span>
                            </div>
                          </div>

                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#EFECE6] text-[#2E3230] border border-[#DFDDD6] whitespace-nowrap">
                            {tool.badgeText || "We Use This"}
                          </span>
                        </div>

                        {/* 1-line why-we-use-it note */}
                        <p className="text-xs font-medium text-[#2E3230] leading-snug">
                          {tool.tagline}
                        </p>

                        {/* Description */}
                        {tool.description && (
                          <p className="text-xs text-[#525754] leading-relaxed line-clamp-3">
                            {tool.description}
                          </p>
                        )}
                      </div>

                      {/* Card Action Link */}
                      <div className="pt-3 border-t border-[#DFDDD6]">
                        <a
                          href={`/api/v1/public/go/${tool.slug}`}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F4F4F5] hover:bg-[#EFECE6] text-[#09090B] font-medium text-xs transition-colors shadow-sm"
                        >
                          Explore Tool <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Subtle Bottom Affiliate Disclosure Note */}
        <div className="pt-8 border-t border-[#DFDDD6]">
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] border border-[#DFDDD6] flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-[#525754] shrink-0 mt-0.5" />
            <div className="text-xs text-[#525754] leading-relaxed">
              <span className="font-semibold text-[#161817]">Affiliate Disclosure:</span>{" "}
              Transparency is our core standard. Some links above are tracked partner links. When you
              register or purchase infrastructure via these links, Axivon Technologies may receive an
              affiliate referral commission at zero additional expense to you. We strictly recommend
              developer tools, VPS providers, and cloud services that survive our rigorous production
              workloads.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
