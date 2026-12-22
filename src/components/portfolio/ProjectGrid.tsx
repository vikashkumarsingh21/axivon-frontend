"use client";

import React, { useEffect, useState } from 'react';
import { m, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { portfolioCategories, portfolioProjects } from '@/data/portfolio';
import { PortfolioProject } from '@/data/portfolio/types';
import ImagePlaceholder from '@/components/ui/ImagePlaceholder';
import ProjectFilters from './ProjectFilters';
import { normalizeExternalUrl } from '@/lib/utils/url';
import {
  filterPortfolioProjects,
  getClassificationLabel,
  parsePortfolioFilterState,
  type PortfolioOriginKey,
} from '@/lib/portfolio/classification';

interface ProjectGridProps {
  projects?: PortfolioProject[];
}

export default function ProjectGrid({ projects }: ProjectGridProps = {}) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeOrigin, setActiveOrigin] = useState<PortfolioOriginKey>('all');
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const rafId = window.requestAnimationFrame(() => {
      const initial = parsePortfolioFilterState(window.location.search, portfolioCategories);
      if (initial.category !== 'All') setActiveCategory(initial.category);
      if (initial.originType !== 'all') setActiveOrigin(initial.originType);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const syncFilterUrl = (nextCategory: string, nextOrigin: PortfolioOriginKey) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (nextCategory && nextCategory !== 'All') params.set('category', nextCategory);
    if (nextOrigin && nextOrigin !== 'all') params.set('type', nextOrigin);
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  };

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    syncFilterUrl(category, activeOrigin);
  };

  const handleOriginChange = (origin: PortfolioOriginKey) => {
    setActiveOrigin(origin);
    syncFilterUrl(activeCategory, origin);
  };

  const source = projects && projects.length > 0 ? projects : portfolioProjects;
  const filteredProjects = filterPortfolioProjects(source, activeCategory, activeOrigin);

  return (
    <section id="all-projects" className="bg-[#F7F6F2] py-20 sm:py-14 sm:py-20 lg:py-32" aria-labelledby="all-projects-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="all-projects-heading" className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#161817] mb-4">All Projects</h2>
        <p className="text-[#525754] text-lg max-w-xl mb-10">
          Browse our documented client builds, internal platforms, and technical prototypes.
        </p>

        <ProjectFilters
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
          activeOrigin={activeOrigin}
          onOriginChange={handleOriginChange}
        />

        <p aria-live="polite" className="mb-6 text-xs text-[#9c9991]">
          Showing {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
          {activeCategory !== 'All' || activeOrigin !== 'all' ? ' (filtered view · canonical /portfolio)' : ''}
        </p>

        {filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-[#242424] bg-[#FFFFFF] p-10 text-center">
            <p className="text-sm text-[#525754]">No projects matched that filter combination.</p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setActiveOrigin('all');
                syncFilterUrl('All', 'all');
              }}
              className="mt-4 rounded-full bg-[#2F4F46] px-5 py-2 text-xs font-semibold text-white hover:bg-[#233C35]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProjects.map((project: PortfolioProject, index: number) => {
            const isFirst = index === 0;
            const cardClasses = `bg-[#FFFFFF] border border-[#1e1e1e] hover:border-[#2a2a2a] transition-colors rounded-xl overflow-hidden flex flex-col ${isFirst ? 'lg:col-span-2' : ''}`;
            
            const statusColor = project.status === 'Live' ? 'bg-[#4ade80]/10 text-[#4ade80]' : 'bg-[#D97706]/10 text-[#D97706]';
            
            const content = (
              <article role="article" className="h-full flex flex-col">
                <div className="w-full relative overflow-hidden">
                  {project.thumbnail && !project.thumbnail.includes("thumbnail.webp") ? (
                    <div className={`relative w-full ${isFirst ? "aspect-[16/9]" : "aspect-[4/3]"}`}>
                      <Image
                        src={project.thumbnail}
                        alt={`${project.title} - representative industry imagery`}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes={isFirst ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 1024px) 100vw, 33vw"}
                      />
                    </div>
                  ) : (
                    <ImagePlaceholder 
                      aspectRatio={isFirst ? '16/9' : '4/3'} 
                      label="Project Thumbnail" 
                      alt={project.title}
                    />
                  )}
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="uppercase text-[11px] tracking-widest text-[#2F4F46]">
                        {project.category}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded border border-[#DFDDD6] bg-[#1a1a1a] text-[#2E3230]">
                        {getClassificationLabel(project.classification)}
                      </span>
                    </div>
                    <span className={`text-[10px] px-2.5 py-1 rounded-full font-medium ${statusColor}`}>
                      {project.status}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-[#161817] mb-2">{project.title}</h3>
                  <p className="text-sm text-[#525754] line-clamp-2 mb-6 flex-grow">{project.shortDescription}</p>
                  
                  <div className="mt-auto">
                    <div className="flex flex-wrap gap-2 mb-6">
                      {project.technologies.slice(0, 4).map(tech => (
                        <span key={tech} className="text-[11px] text-[#525754] bg-[#1a1a1a] px-2 py-1 rounded-md border border-[#DFDDD6]">
                          {tech}
                        </span>
                      ))}
                    </div>
                    
                    <div className="flex items-center gap-5 text-sm font-medium">
                      {project.liveUrl && normalizeExternalUrl(project.liveUrl) && (
                        <a 
                          href={normalizeExternalUrl(project.liveUrl)!} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-[#2F4F46] hover:text-[#d4915c] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] rounded-sm"
                        >
                          View Live Website
                        </a>
                      )}
                      <Link 
                        href={`/portfolio/${project.slug}`} 
                        className="text-white hover:text-[#2E3230] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] rounded-sm"
                      >
                        Read Case Study
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );

            if (shouldReduceMotion) {
              return <div key={project.slug} className={cardClasses}>{content}</div>;
            }

            return (
              <m.div
                key={project.slug}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.26, delay: Math.min(index * 0.04, 0.2), ease: [0.22, 1, 0.36, 1] }}
                className={`reveal-on-scroll ${cardClasses}`}
              >
                {content}
              </m.div>
            );
          })}
        </div>
        )}
      </div>
    </section>
  );
}

