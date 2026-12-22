"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, type LucideIcon } from "lucide-react";
import { normalizeExternalUrl } from "@/lib/utils/url";
import { normalizePortfolioOriginKey } from "@/lib/portfolio/classification";

export interface DeckProject {
  id: string;
  title: string;
  category: string;
  classification?: "Client Project" | "Internal Platform" | "Academic / IoT Prototype" | string;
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

function getBadgeMeta(classification?: string): {
  label: string;
  fullLabel: string;
  className: string;
} {
  const key = normalizePortfolioOriginKey(classification);
  switch (key) {
    case "internal":
      return {
        label: "Internal",
        fullLabel: "Internal Platform",
        className: "editorial-badge editorial-badge--internal",
      };
    case "academic":
      return {
        label: "Academic/Hackathon",
        fullLabel: "Academic / IoT Prototype",
        className: "editorial-badge editorial-badge--academic",
      };
    case "hackathon":
      return {
        label: "Academic/Hackathon",
        fullLabel: "Hackathon Prototype",
        className: "editorial-badge editorial-badge--academic",
      };
    case "demo":
      return {
        label: "Demo",
        fullLabel: "Interactive Concept Demo",
        className: "editorial-badge editorial-badge--demo",
      };
    default:
      return {
        label: "Client",
        fullLabel: "Client Project",
        className: "editorial-badge editorial-badge--client",
      };
  }
}

export function StickyProjectDeck({ projects }: StickyProjectDeckProps) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => {
        const Icon = project.icon;
        const liveUrl = normalizeExternalUrl(project.liveUrl);
        const badge = getBadgeMeta(project.classification);
        const caseStudyHref = `/portfolio/${project.id}`;

        return (
          <article
            key={project.id}
            className="editorial-card group flex h-full flex-col overflow-hidden rounded-2xl"
          >
            {/* Media Preview with exact 3:2 ratio */}
            <Link
              href={caseStudyHref}
              className="relative block aspect-[3/2] w-full overflow-hidden border-b border-[var(--home-line)] bg-[var(--home-inset)]"
              tabIndex={-1}
              aria-hidden="true"
            >
              <Image
                src={project.image}
                alt={project.imageAlt}
                width={900}
                height={600}
                sizes="(max-width: 767px) 94vw, (max-width: 1023px) 46vw, 390px"
                className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              />
            </Link>

            {/* Body */}
            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className={badge.className} title={badge.fullLabel}>
                  {badge.label}
                </span>
                <span className="font-mono text-[11px] text-[var(--home-muted)]">
                  {project.status}
                </span>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--home-line)] bg-[var(--home-band)] text-[var(--home-accent)]">
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-heading text-lg font-bold tracking-[-0.02em] leading-snug text-[var(--home-ink)]">
                    <Link
                      href={caseStudyHref}
                      className="hover:text-[var(--home-accent)] transition-colors"
                    >
                      {project.title}
                    </Link>
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--home-muted)]">
                    {project.category}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[var(--home-body)] line-clamp-3">
                {project.description}
              </p>

              {/* Tech Stack */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.technologies.slice(0, 3).map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-[var(--home-line)] bg-[var(--home-band)] px-2 py-0.5 font-mono text-[10px] text-[var(--home-muted)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Footer Actions */}
              <div className="mt-auto pt-5">
                <div className="flex items-center justify-between gap-3 border-t border-[var(--home-line)] pt-4">
                  <Link
                    href={caseStudyHref}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--home-accent)] hover:text-[var(--home-accent-hover)] transition-colors"
                  >
                    <span>Case study</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  {liveUrl && (
                    <a
                      href={liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--home-muted)] hover:text-[var(--home-ink)] transition-colors"
                      aria-label={`Open live site for ${project.title}`}
                    >
                      <span>Live site</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default StickyProjectDeck;
