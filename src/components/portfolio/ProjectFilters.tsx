import React from 'react';
import Link from 'next/link';
import { portfolioCategories } from '@/data/portfolio';
import {
  PORTFOLIO_ORIGIN_FILTERS,
  type PortfolioOriginKey,
} from '@/lib/portfolio/classification';

interface ProjectFiltersProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  activeOrigin?: PortfolioOriginKey;
  onOriginChange?: (origin: PortfolioOriginKey) => void;
}

export default function ProjectFilters({
  activeCategory,
  onCategoryChange,
  activeOrigin = 'all',
  onOriginChange,
}: ProjectFiltersProps) {
  return (
    <div className="mb-8 space-y-4">
      {onOriginChange && (
        <nav aria-label="Filter projects by work origin" className="flex flex-wrap items-center gap-2">
          {PORTFOLIO_ORIGIN_FILTERS.map((opt) => {
            const isActive = activeOrigin === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => onOriginChange(opt.key)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064] ${
                  isActive
                    ? 'border-[#e8a064] bg-[#241e18] text-[#e8a064]'
                    : 'border-[#292929] bg-[#141414] text-[#a1a1aa] hover:border-[#3d3d3d] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
          <Link
            href="/demo-projects"
            className="rounded-full border border-[#292929] bg-[#141414] px-3.5 py-1.5 text-xs font-medium text-[#d4d4d8] transition-colors hover:border-[#e8a064]/50 hover:text-[#e8a064]"
          >
            Interactive Concept Demos →
          </Link>
        </nav>
      )}

      <nav aria-label="Filter projects by category">
        <div className="flex flex-wrap gap-3">
          {portfolioCategories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => onCategoryChange(category)}
                className={`rounded-full px-4 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f0f] ${
                  isActive
                    ? 'bg-[#e8a064] text-[#0f0f0f] font-semibold'
                    : 'bg-[#1a1a1a] text-[#a1a1aa] hover:bg-[#222] hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
