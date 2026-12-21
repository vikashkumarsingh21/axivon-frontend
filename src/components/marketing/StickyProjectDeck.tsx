"use client";

import Image from "next/image";
import Link from "next/link";
import { ExternalLink, MapPin, type LucideIcon } from "lucide-react";
import { normalizeExternalUrl } from "@/lib/utils/url";

export interface DeckProject {
  id: string;
  title: string;
  category: string;
  classification?: "Client Project" | "Internal Platform" | "Academic / IoT Prototype";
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
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {projects.map((project) => {
        const Icon = project.icon;
        const liveUrl = normalizeExternalUrl(project.liveUrl);

        return (
          <div
            key={project.id}
            className="reveal-on-scroll group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-studio-line bg-studio-panel shadow-sm transition-colors duration-300 hover:border-[#383838] hover:bg-[#161616]"
          >
            <div>
              {/* Media Preview */}
              <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-studio-line bg-[#1a1a1a]">
                <Image
                  src={project.image}
                  alt={project.imageAlt}
                  fill
                  sizes="(max-width: 767px) 100vw, (max-width: 1280px) 48vw, 600px"
                  className="object-cover object-center opacity-90 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:opacity-100"
                />

                {/* Ambient vignette overlay */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/30 to-transparent" />

                {/* Category & Classification Pills */}
                <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2 pr-24">
                  <span className="rounded-full border border-white/10 bg-studio-panel px-3 py-1 font-mono text-[11px] font-medium text-[#d4d4d4] shadow-sm">
                    {project.category}
                  </span>
                  {project.classification && (
                    <span className="rounded-full border border-[#e8a064]/30 bg-[#1a1815] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#e8a064]">
                      {project.classification}
                    </span>
                  )}
                </div>

                {/* Status Badge */}
                <span
                  className={`absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-studio-panel px-3 py-1 text-[11px] font-medium shadow-sm ${
                    project.status === "Live"
                      ? "border border-emerald-500/30 text-emerald-400"
                      : "border border-[#e8a064]/30 text-[#e8a064]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      project.status === "Live" ? "bg-emerald-400" : "bg-[#e8a064]"
                    }`}
                  />
                  {project.status}
                </span>
              </div>

              {/* Card Meta & Details */}
              <div className="p-6 sm:p-8">
                <div className="mb-2 flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2a1f14] text-studio-accent shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-studio-ink group-hover:text-studio-accent transition-colors">
                    {project.title}
                  </h3>
                </div>

                {/* Industry & Location */}
                {(project.industry || project.location) && (
                  <div className="flex flex-wrap items-center gap-2 mb-3 text-xs text-studio-muted">
                    {project.industry && <span>{project.industry}</span>}
                    {project.industry && project.location && <span>•</span>}
                    {project.location && (
                      <span className="text-studio-muted flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-studio-accent" />
                        {project.location}
                      </span>
                    )}
                  </div>
                )}

                <p className="text-sm sm:text-base leading-relaxed text-studio-muted mb-6 max-w-3xl">
                  {project.description}
                </p>

                {/* Tech Stack Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-studio-line bg-[#1a1a1a] px-2.5 py-1 font-mono text-[11px] text-studio-muted"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-between border-t border-[#222222] bg-[#121212] px-6 sm:px-8 py-4">
              {liveUrl && (
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-studio-accent transition-colors hover:text-[#f0b07a]"
                >
                  <span>View Live Deployment</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}

              <Link
                href={`/portfolio/${project.id}`}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-studio-muted transition-colors hover:text-studio-ink"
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

export default StickyProjectDeck;
