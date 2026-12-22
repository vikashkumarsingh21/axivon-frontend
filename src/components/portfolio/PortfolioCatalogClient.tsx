"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, CheckCircle2, FlaskConical, ExternalLink } from "lucide-react";
import { SafeEditorialImage } from "@/components/marketing/SafeEditorialImage";
import { normalizeExternalUrl } from "@/lib/utils/url";
import {
  getClassificationLabel,
  normalizePortfolioOriginKey,
  type PortfolioOriginKey,
} from "@/lib/portfolio/classification";

export type PortfolioFilterTabKey = "all" | "client" | "internal" | "academic" | "demo";

export interface PortfolioCardSummary {
  id: string;
  slug: string;
  title: string;
  category: string;
  industry: string;
  classification: string;
  status: string;
  duration: string;
  shortDescription: string;
  thumbnail: string;
  liveUrl?: string;
  technologies: string[];
}

export interface DemoCardSummary {
  id: string;
  name: string;
  category: string;
  shortDescription: string;
  image: string;
  demoUrl: string;
  techStack: string[];
  targetAudience: string;
}

interface PortfolioCatalogClientProps {
  projects: PortfolioCardSummary[];
  demos: DemoCardSummary[];
  initialFilter?: PortfolioFilterTabKey;
}

const FILTER_TABS: readonly { key: PortfolioFilterTabKey; label: string }[] = [
  { key: "all", label: "All Projects" },
  { key: "client", label: "Client Projects" },
  { key: "internal", label: "Internal Labs" },
  { key: "academic", label: "Academic & Hackathons" },
  { key: "demo", label: "Demo Solutions" },
];

const CURATED_THUMBNAILS: Record<string, string> = {
  "axivon-technologies": "/assets/images/portfolio/axivon-studio.jpg",
  "purvarang-family-restaurant": "/assets/images/portfolio/purvarang-family-restaurant.jpg",
  "udaan-furniture": "/assets/images/portfolio/udaan-furniture.jpg",
  "krishi-drishti": "/assets/images/portfolio/krishi-drishti.jpg",
  jalmitra: "/assets/images/portfolio/jalmitra.jpg",
  "nani-tathagat": "/assets/images/portfolio/nani-tathagat.jpg",
};

function getBadgeStyle(origin: Exclude<PortfolioOriginKey, "all">): string {
  switch (origin) {
    case "client":
      return "border-[#DEC7B7] bg-[#F6ECE5] text-[#7D4A2F]";
    case "internal":
      return "border-[#C3D3CD] bg-[#EBF1EE] text-[#2F4F46]";
    case "academic":
    case "hackathon":
      return "border-[#D7CFC1] bg-[#EFECE4] text-[#5C5346]";
    case "demo":
    default:
      return "border-[#DFDDD6] bg-[#F6F3EC] text-[#525754]";
  }
}

function getShortStatus(status: string): string {
  const s = status.trim().toLowerCase();
  if (s === "live") return "Live";
  if (s === "completed") return "Completed";
  if (s === "in development") return "In Build";
  return status;
}

function resolveProjectImage(project: PortfolioCardSummary): string {
  return (
    CURATED_THUMBNAILS[project.slug] ||
    project.thumbnail ||
    "/assets/images/placeholder.jpg"
  );
}

export function PortfolioCatalogClient({
  projects,
  demos,
  initialFilter = "all",
}: PortfolioCatalogClientProps) {
  const [activeFilter, setActiveFilter] = useState<PortfolioFilterTabKey>(initialFilter);

  const handleFilterSelect = (key: PortfolioFilterTabKey) => {
    setActiveFilter(key);
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      params.delete("category");
      if (key === "all") {
        params.delete("type");
      } else {
        params.set("type", key);
      }
      const qs = params.toString();
      const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
      window.history.replaceState(null, "", nextUrl);
    }
  };

  const filteredProjects = useMemo(() => {
    if (activeFilter === "demo") return [];
    if (activeFilter === "all") return projects;
    return projects.filter((project) => {
      const origin = normalizePortfolioOriginKey(project.classification);
      if (activeFilter === "academic") {
        return origin === "academic" || origin === "hackathon";
      }
      return origin === activeFilter;
    });
  }, [projects, activeFilter]);

  const counts = useMemo(() => {
    let client = 0;
    let internal = 0;
    let academic = 0;
    for (const p of projects) {
      const origin = normalizePortfolioOriginKey(p.classification);
      if (origin === "client") client += 1;
      else if (origin === "internal") internal += 1;
      else if (origin === "academic" || origin === "hackathon") academic += 1;
    }
    return {
      all: projects.length,
      client,
      internal,
      academic,
      demo: demos.length,
    };
  }, [projects, demos]);

  const showingDemos = activeFilter === "demo";
  const visibleCount = showingDemos ? demos.length : filteredProjects.length;
  const activeTabLabel =
    FILTER_TABS.find((t) => t.key === activeFilter)?.label || "All Projects";

  return (
    <section className="mx-auto max-w-[90rem] px-5 pt-12 pb-16 sm:px-8 sm:pt-16 sm:pb-20 lg:px-10">
      {/* Masthead */}
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
        02 · Portfolio &amp; Case Studies — Verified Engineering &amp; Deliveries
      </p>

      <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <h1
            className="text-[2.45rem] font-semibold leading-[1.06] tracking-[-0.025em] text-[#181715] sm:text-5xl lg:text-[3.35rem]"
            style={{
              fontFamily:
                'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
            }}
          >
            Selected work &amp; case studies.
          </h1>
          <p className="mt-4 max-w-[60ch] text-base leading-[1.68] text-[#33302B]">
            A transparent record of custom web systems, business automation, internal
            platforms, and academic IoT prototypes — labeled honestly by origin with
            documented scope and real deliverables.
          </p>
        </div>

        {/* Right-aligned verified summary badge (factual counts only) */}
        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-md border border-[#DDD6C8] bg-[#FFFFFF] px-3.5 py-2 font-mono text-[11px] font-medium text-[#525754] lg:self-end">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#2F4F46]" aria-hidden="true" />
          <span>
            {projects.length} Case Studies <span aria-hidden="true">{"//"}</span> {demos.length}{" "}
            Live Demos
          </span>
        </div>
      </div>

      {/* Accessible Filter Bar */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#DFDDD6] pb-6">
        <div
          role="group"
          aria-label="Filter portfolio by project type"
          className="flex flex-wrap items-center gap-2"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleFilterSelect(tab.key)}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F3EC] ${
                  isActive
                    ? "border-[#2F4F46] bg-[#2F4F46] text-[#F7F6F2]"
                    : "border-[#DDD6C8] bg-[#FFFFFF] text-[#33302B] hover:border-[#B8AF9F] hover:bg-[#EFECE4]/70"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[10px] ${
                    isActive ? "text-[#DCE6E2]" : "text-[#525754]"
                  }`}
                >
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>

        <p
          aria-live="polite"
          className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#525754]"
        >
          Showing {visibleCount} · {activeTabLabel}
        </p>
      </div>

      {/* 3-Column Matte Framed Grid */}
      {!showingDemos ? (
        filteredProjects.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, index) => {
              const origin = normalizePortfolioOriginKey(project.classification);
              const label = getClassificationLabel(project.classification);
              const safeLiveUrl = project.liveUrl
                ? normalizeExternalUrl(project.liveUrl)
                : null;
              const imgSrc = resolveProjectImage(project);

              return (
                <article
                  key={project.slug}
                  className="group flex h-full flex-col justify-between rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-3.5 transition-colors duration-200 hover:border-[#B8AF9F] motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
                >
                  <div>
                    {/* Framed Editorial Visual */}
                    <Link
                      href={`/portfolio/${project.slug}`}
                      className="block overflow-hidden rounded-lg border border-[#E6E0D5] bg-[#EFECE4] p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46]"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <div className="relative aspect-[3/2] w-full overflow-hidden rounded-md bg-[#E8E2D7]">
                        <SafeEditorialImage
                          src={imgSrc}
                          alt={`${project.title} — ${label}`}
                          width={900}
                          height={600}
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          loading={index < 3 ? "eager" : "lazy"}
                          decoding="async"
                          className="h-full w-full object-cover object-top transition-transform duration-300 motion-safe:group-hover:scale-[1.02]"
                        />
                      </div>
                    </Link>

                    {/* Honest Origin + Status Badge */}
                    <div className="mt-4 px-1">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] ${getBadgeStyle(
                          origin
                        )}`}
                      >
                        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>
                          {label} · {getShortStatus(project.status)}
                        </span>
                      </span>

                      <h2 className="mt-3 font-heading text-lg font-semibold leading-snug tracking-[-0.015em] text-[#181715]">
                        <Link
                          href={`/portfolio/${project.slug}`}
                          className="transition-colors hover:text-[#2F4F46] focus-visible:outline-none focus-visible:underline"
                        >
                          {project.title}
                        </Link>
                      </h2>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#33302B]">
                        {project.shortDescription}
                      </p>

                      {/* Factual Metadata Ledger Line */}
                      <p className="mt-3 font-mono text-[10px] font-medium text-[#525754]">
                        01 // {project.duration || "Scoped"} · 02 //{" "}
                        {project.category}
                      </p>

                      {/* Tech Stack Chips */}
                      <ul
                        className="mt-3 flex flex-wrap gap-1.5"
                        aria-label={`${project.title} technologies`}
                      >
                        {project.technologies.slice(0, 4).map((tech) => (
                          <li
                            key={tech}
                            className="rounded-md border border-[#DFDDD6] bg-[#EFECE4] px-2 py-0.5 font-mono text-[10px] font-medium text-[#525754]"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EAE5DA] px-1 pt-3.5 text-xs">
                    <Link
                      href={`/portfolio/${project.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#2F4F46] transition-colors hover:text-[#181715] focus-visible:outline-none focus-visible:underline"
                    >
                      <span>View Case Study</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    {safeLiveUrl && (
                      <a
                        href={safeLiveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#525754] transition-colors hover:text-[#181715] focus-visible:outline-none focus-visible:underline"
                      >
                        <span>Live site</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-10 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#525754]">
              No matching case studies
            </p>
            <button
              type="button"
              onClick={() => handleFilterSelect("all")}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-4 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37]"
            >
              Show All Projects
            </button>
          </div>
        )
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {demos.map((demo, index) => {
            const isExternal = /^https?:\/\//i.test(demo.demoUrl);
            const safeUrl = isExternal
              ? normalizeExternalUrl(demo.demoUrl)
              : demo.demoUrl;

            return (
              <article
                key={demo.id}
                className="group flex h-full flex-col justify-between rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-3.5 transition-colors duration-200 hover:border-[#B8AF9F] motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
              >
                <div>
                  <div className="overflow-hidden rounded-lg border border-[#E6E0D5] bg-[#EFECE4] p-2">
                    <div className="relative aspect-[3/2] w-full overflow-hidden rounded-md bg-[#E8E2D7]">
                      <SafeEditorialImage
                        src={demo.image}
                        alt={`${demo.name} — Interactive Concept Demo`}
                        width={900}
                        height={600}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        loading={index < 3 ? "eager" : "lazy"}
                        decoding="async"
                        className="h-full w-full object-cover object-center transition-transform duration-300 motion-safe:group-hover:scale-[1.02]"
                      />
                    </div>
                  </div>

                  <div className="mt-4 px-1">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#DFDDD6] bg-[#F6F3EC] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#525754]">
                      <FlaskConical className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Demo Solution · Interactive</span>
                    </span>

                    <h2 className="mt-3 font-heading text-lg font-semibold leading-snug tracking-[-0.015em] text-[#181715]">
                      {safeUrl ? (
                        isExternal ? (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="transition-colors hover:text-[#2F4F46]"
                          >
                            {demo.name}
                          </a>
                        ) : (
                          <Link
                            href={safeUrl}
                            className="transition-colors hover:text-[#2F4F46]"
                          >
                            {demo.name}
                          </Link>
                        )
                      ) : (
                        demo.name
                      )}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#33302B]">
                      {demo.shortDescription}
                    </p>

                    <p className="mt-3 font-mono text-[10px] font-medium text-[#525754]">
                      01 // Sector: {demo.category}
                    </p>

                    <ul
                      className="mt-3 flex flex-wrap gap-1.5"
                      aria-label={`${demo.name} stack`}
                    >
                      {demo.techStack.slice(0, 4).map((tech) => (
                        <li
                          key={tech}
                          className="rounded-md border border-[#DFDDD6] bg-[#EFECE4] px-2 py-0.5 font-mono text-[10px] font-medium text-[#525754]"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EAE5DA] px-1 pt-3.5 text-xs">
                  {safeUrl &&
                    (isExternal ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#2F4F46] transition-colors hover:text-[#181715]"
                      >
                        <span>Open Live Demo</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        href={safeUrl}
                        className="inline-flex items-center gap-1 font-semibold text-[#2F4F46] transition-colors hover:text-[#181715]"
                      >
                        <span>Open Live Demo</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ))}

                  <Link
                    href="/contact"
                    className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#525754] transition-colors hover:text-[#181715]"
                  >
                    Request similar
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Subtle cross-link when viewing case studies */}
      {!showingDemos && activeFilter === "all" && demos.length > 0 && (
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#DDD6C8] bg-[#EFECE4] px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
              Interactive Sandboxes
            </p>
            <p className="mt-1 text-sm text-[#33302B]">
              Want to click through sector prototypes before scoping? Browse{" "}
              <strong className="font-semibold text-[#181715]">
                {demos.length} live interactive demos
              </strong>{" "}
              built for Healthcare, Education, Hospitality, Real Estate, and Retail.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleFilterSelect("demo")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-4 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EFECE4]"
            >
              <span>Filter Demo Solutions</span>
            </button>
            <Link
              href="/demo-projects"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F4F46] transition-colors hover:text-[#181715]"
            >
              <span>Full Catalog</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {/* Bottom editorial cue */}
      <div className="mt-12 flex justify-center border-t border-[#DFDDD6] pt-8">
        <Link
          href="/#process"
          className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#525754] transition-colors hover:text-[#181715] focus-visible:outline-none focus-visible:underline"
        >
          <span>03 / Explore Process — How We Deliver</span>
          <ArrowDown className="h-3.5 w-3.5 text-[#7D4A2F]" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
