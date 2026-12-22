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
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] ${
                  isActive
                    ? 'border-[#2F4F46] bg-[#2F4F46] text-white'
                    : 'border-[#DFDDD6] bg-[#FFFFFF] text-[#525754] hover:border-[#2F4F46] hover:text-[#2F4F46]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
          <Link
            href="/demo-projects"
            className="rounded-full border border-[#DFDDD6] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#161817] transition-colors hover:border-[#2F4F46] hover:text-[#2F4F46]"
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
                className={`rounded-full border px-4 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F6F2] ${
                  isActive
                    ? 'border-[#2F4F46] bg-[#2F4F46] text-white font-semibold'
                    : 'border-[#DFDDD6] bg-[#FFFFFF] text-[#525754] hover:border-[#2F4F46] hover:text-[#2F4F46]'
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
