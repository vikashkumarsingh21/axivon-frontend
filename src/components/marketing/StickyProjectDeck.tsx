"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, MapPin, type LucideIcon } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { normalizeExternalUrl } from "@/lib/utils/url";

// Register GSAP plugins safely at module scope
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export interface DeckProject {
  id: string;
  title: string;
  category: string;
  industry?: string;
  location?: string;
  description: string;
  status: "Completed" | "Live" | "In Development";
  technologies: string[];
  liveUrl: string;
  githubUrl: string;
  icon: LucideIcon;
  image: string;
  imageAlt: string;
}

export interface StickyProjectDeckProps {
  projects: DeckProject[];
}

export function StickyProjectDeck({ projects }: StickyProjectDeckProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Gate strictly to Desktop (>=1024px) & No Reduced Motion
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".sticky-deck-card");

        cards.forEach((card, index) => {
          // All cards except the last one scale down and dim as next card stacks over
          if (index < cards.length - 1) {
            const nextCard = cards[index + 1];
            card.style.willChange = "transform, filter";

            gsap.to(card, {
              scale: 0.94,
              filter: "brightness(0.92)",
              ease: "none",
              scrollTrigger: {
                trigger: nextCard,
                start: "top 85%",
                end: `top ${96 + (index + 1) * 16}px`,
                scrub: 0.5,
                onLeave: () => {
                  card.style.willChange = "auto";
                },
                onLeaveBack: () => {
                  card.style.willChange = "auto";
                },
              },
            });
          }
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col gap-6 sm:gap-8 lg:gap-10 pb-8"
    >
      {projects.map((project, index) => {
        const Icon = project.icon;
        const stickyTop = 96 + index * 16;

        return (
          <div
            key={project.id}
            data-index={index}
            style={{
              // On desktop: CSS sticky stacking with staggered top offsets
              top: `${stickyTop}px`,
            }}
            className="sticky-deck-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#262626] bg-[#141414] shadow-[0_16px_36px_rgba(0,0,0,0.5)] transition-colors duration-300 hover:border-[#383838] hover:bg-[#161616] lg:sticky"
          >
            <div>
              {/* Media Preview */}
              <div className="relative aspect-[16/9] sm:aspect-[21/9] lg:aspect-[2.4/1] w-full overflow-hidden border-b border-[#262626] bg-[#1a1a1a]">
                <Image
                  src={project.image}
                  alt={project.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 1200px"
                  className="object-cover object-center opacity-90 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:opacity-100"
                />

                {/* Ambient vignette overlay */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/30 to-transparent" />

                {/* Category Pill */}
                <div className="absolute left-4 top-4 flex items-center gap-2">
                  <span className="rounded-full border border-white/10 bg-[#0f0f0f]/85 px-3 py-1 font-mono text-[11px] font-medium text-[#d4d4d4] backdrop-blur-md shadow-sm">
                    {project.category}
                  </span>
                </div>

                {/* Status Badge */}
                <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-[#0f0f0f]/85 px-3 py-1 text-[11px] font-medium text-emerald-400 backdrop-blur-md shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {project.status}
                </span>
              </div>

              {/* Card Meta & Details */}
              <div className="p-6 sm:p-8">
                <div className="mb-2 flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2a1f14] text-[#e8a064] shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#f4f4f5] group-hover:text-[#e8a064] transition-colors">
                    {project.title}
                  </h3>
                </div>

                {/* Industry & Location */}
                {(project.industry || project.location) && (
                  <div className="flex flex-wrap items-center gap-2 mb-3 text-xs text-[#8e8e93]">
                    {project.industry && <span>{project.industry}</span>}
                    {project.industry && project.location && <span>•</span>}
                    {project.location && (
                      <span className="text-[#a1a1aa] flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#e8a064]" />
                        {project.location}
                      </span>
                    )}
                  </div>
                )}

                <p className="text-sm sm:text-base leading-relaxed text-[#a1a1aa] mb-6 max-w-3xl">
                  {project.description}
                </p>

                {/* Tech Stack Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#262626] bg-[#1a1a1a] px-2.5 py-1 font-mono text-[11px] text-[#8e8e93]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-between border-t border-[#222222] bg-[#121212] px-6 sm:px-8 py-4">
              <a
                href={normalizeExternalUrl(project.liveUrl) || project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#e8a064] transition-colors hover:text-[#f0b07a]"
              >
                <span>View Live Deployment</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <Link
                href={`/portfolio/${project.id}`}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#a1a1aa] transition-colors hover:text-[#f4f4f5]"
              >
                <span>Case Study</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Static SSR Fallback Skeleton for Portfolio Deck (Zero CLS Guarantee)
 */
export function PortfolioStaticFallback({ projects }: { projects: DeckProject[] }) {
  return (
    <div className="flex flex-col gap-6 sm:gap-8 lg:gap-10 pb-8">
      {projects.map((project, index) => {
        const Icon = project.icon;
        return (
          <div
            key={project.id}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#262626] bg-[#141414] shadow-[0_16px_36px_rgba(0,0,0,0.5)]"
          >
            <div>
              <div className="relative aspect-[16/9] sm:aspect-[21/9] lg:aspect-[2.4/1] w-full overflow-hidden border-b border-[#262626] bg-[#1a1a1a]">
                <Image
                  src={project.image}
                  alt={project.imageAlt}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 1024px) 100vw, 1200px"
                  className="object-cover object-center opacity-90"
                />
              </div>
              <div className="p-6 sm:p-8">
                <div className="mb-2 flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2a1f14] text-[#e8a064] shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#f4f4f5]">
                    {project.title}
                  </h3>
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-[#a1a1aa] mb-6">
                  {project.description}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#262626] bg-[#1a1a1a] px-2.5 py-1 font-mono text-[11px] text-[#8e8e93]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default StickyProjectDeck;
