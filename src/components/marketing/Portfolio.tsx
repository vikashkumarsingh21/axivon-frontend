"use client";

import {
  Globe,
  Sprout,
  Waves,
  Building2,
  UtensilsCrossed,
  Armchair,
  ArrowUpRight,
  Layers,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { PortfolioProject } from "@/data/portfolio/types";
import { normalizeExternalUrl } from "@/lib/utils/url";
import { SITE_FACTS } from "@/config/siteFacts";
import { DEMO_PROJECTS } from "@/data/demo-projects";
import StickyProjectDeck, { type DeckProject } from "./StickyProjectDeck";

export type PortfolioSummaryItem = Pick<
  PortfolioProject,
  | "id"
  | "slug"
  | "title"
  | "category"
  | "classification"
  | "industry"
  | "shortDescription"
  | "status"
  | "technologies"
  | "liveUrl"
  | "githubUrl"
  | "thumbnail"
>;

interface PortfolioProps {
  projects?: PortfolioSummaryItem[];
}

const ICON_BY_SLUG: Record<string, LucideIcon> = {
  "axivon-technologies": Building2,
  "purvarang-family-restaurant": UtensilsCrossed,
  "udaan-furniture": Armchair,
  "krishi-drishti": Sprout,
  jalmitra: Waves,
  "nani-tathagat": Globe,
};

const FALLBACK_PROJECTS: DeckProject[] = [
  {
    id: "axivon-technologies",
    title: "Axivon Technologies Platform",
    category: "Agency Digital Platform",
    classification: "Internal Platform",
    industry: "Digital Engineering",
    description:
      "Public web platform with structured service catalogs, SEO architecture, and consultation intake built with Next.js and TypeScript.",
    status: "Live",
    technologies: ["Next.js 16", "React 19", "TypeScript"],
    liveUrl: "https://axivontech.in/",
    githubUrl: "https://github.com/vikashkumarsingh21/Axivontech",
    icon: Building2,
    image: "/assets/images/portfolio/axivon-studio.jpg",
    imageAlt: "Axivon Technologies web platform",
  },
  {
    id: "purvarang-family-restaurant",
    title: "Purvarang Family Restaurant",
    category: "Website Development",
    classification: "Client Project",
    industry: "Hospitality & Dining",
    description:
      "Dedicated hospitality website with a structured digital menu, ambiance gallery, and direct inquiry actions.",
    status: "Live",
    technologies: ["React", "TypeScript", "Tailwind CSS"],
    liveUrl: "https://purvarang-family-restaurant.onrender.com/",
    githubUrl: "https://github.com/vikashkumarsingh21/Axivontech",
    icon: UtensilsCrossed,
    image: "/assets/images/portfolio/purvarang-family-restaurant.jpg",
    imageAlt: "Purvarang Family Restaurant digital menu and website",
  },
  {
    id: "udaan-furniture",
    title: "Udaan Furniture",
    category: "Website Development",
    classification: "Client Project",
    industry: "Furniture & Retail",
    description:
      "Showroom catalog website organizing living, bedroom, dining, and workspace furniture collections for fast mobile browsing.",
    status: "Live",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS"],
    liveUrl: "https://udaan-furniture.onrender.com/",
    githubUrl: "https://github.com/vikashkumarsingh21/Axivontech",
    icon: Armchair,
    image: "/assets/images/portfolio/udaan-furniture.jpg",
    imageAlt: "Udaan Furniture showroom website and catalog",
  },
  {
    id: "krishi-drishti",
    title: "Krishi Drishti",
    category: "Smart Agriculture & IoT",
    classification: "Academic / IoT Prototype",
    industry: "AgriTech",
    description:
      "Sensor telemetry and smart irrigation prototype combining soil moisture monitoring, weather context, and automated scheduling.",
    status: "Completed",
    technologies: ["IoT Telemetry", "Node.js", "Firebase"],
    liveUrl: "https://krishi-drishti.onrender.com/",
    githubUrl: "https://github.com/vikashkumarsingh21/KRISHI-DRISHTI",
    icon: Sprout,
    image: "/assets/images/portfolio/krishi-drishti.jpg",
    imageAlt: "Krishi Drishti smart agriculture IoT prototype",
  },
  {
    id: "jalmitra",
    title: "JalMitra",
    category: "Environmental Technology",
    classification: "Academic / IoT Prototype",
    industry: "Environmental IoT",
    description:
      "Solar-powered water quality monitoring and surface debris harvesting prototype built with embedded IoT sensors.",
    status: "Completed",
    technologies: ["Embedded IoT", "Node.js", "Firebase"],
    liveUrl: "https://jal-mitraafrontend.onrender.com/",
    githubUrl: "https://github.com/vikashkumarsingh21/jalmitra",
    icon: Waves,
    image: "/assets/images/portfolio/jalmitra.jpg",
    imageAlt: "JalMitra solar water quality monitoring prototype",
  },
  {
    id: "nani-tathagat",
    title: "Nani Tathagat",
    category: "Business Automation & CRM",
    classification: "Client Project",
    industry: "Business Consulting",
    description:
      "Workflow automation and lead capture setup streamlining client communication, reporting, and pipeline tracking.",
    status: "Completed",
    technologies: ["Automation", "Node.js", "SQL"],
    liveUrl: "https://nanitathagat.in/",
    githubUrl: "https://github.com/vikashkumarsingh21/nanitathagat",
    icon: Globe,
    image: "/assets/images/portfolio/nani-tathagat.jpg",
    imageAlt: "Nani Tathagat workflow automation project",
  },
];

const liveDemoCount = DEMO_PROJECTS.filter((d) => d.status === "Live Demo").length;

export default function Portfolio({ projects }: PortfolioProps = {}) {
  const displayedProjects: DeckProject[] =
    projects && projects.length > 0
      ? projects.slice(0, 6).map((p) => {
          const slug = p.slug || p.id;
          const fallback = FALLBACK_PROJECTS.find((fp) => fp.id === slug);
          return {
            id: slug,
            title: p.title,
            category: p.category,
            classification: p.classification || fallback?.classification,
            industry: p.industry || fallback?.industry,
            description: p.shortDescription || fallback?.description || "",
            status:
              p.status === "Live"
                ? "Live"
                : p.status === "In Development"
                ? "In Development"
                : "Completed",
            technologies:
              p.technologies && p.technologies.length > 0
                ? p.technologies
                : fallback?.technologies || [],
            liveUrl: normalizeExternalUrl(p.liveUrl) || fallback?.liveUrl || "",
            githubUrl:
              normalizeExternalUrl(p.githubUrl) ||
              fallback?.githubUrl ||
              "https://github.com/vikashkumarsingh21/Axivontech",
            icon: ICON_BY_SLUG[slug] || Building2,
            image:
              p.thumbnail && !p.thumbnail.includes("placeholder")
                ? p.thumbnail
                : fallback?.image || "/assets/images/portfolio/axivon-studio.jpg",
            imageAlt: `${p.title} — ${p.category}`,
          };
        })
      : FALLBACK_PROJECTS;

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-heading"
      className="border-t border-[var(--home-line)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Editorial Header */}
        <div className="mb-10 flex flex-col gap-6 border-b border-[var(--home-line)] pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--home-accent)]">
              Selected Case Studies &amp; Proof
            </p>
            <h2
              id="portfolio-heading"
              className="mt-2 font-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.035em] leading-[1.1] text-[var(--home-ink)]"
            >
              Verified work,{" "}
              <em className="font-serif font-normal text-[var(--home-accent)]">honestly labeled.</em>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--home-muted)] max-w-[62ch]">
              Every entry below carries its true origin label — commissioned{" "}
              <strong className="font-semibold text-[var(--home-body)]">Client</strong> builds,{" "}
              <strong className="font-semibold text-[var(--home-body)]">Internal</strong> platforms,{" "}
              <strong className="font-semibold text-[var(--home-body)]">Academic/Hackathon</strong> prototypes, and{" "}
              <strong className="font-semibold text-[var(--home-body)]">Demo</strong> concepts. No fabricated metrics or logos.
            </p>
          </div>
          <Link
            href="/portfolio"
            className="inline-flex shrink-0 items-center gap-1.5 self-start md:self-end text-sm font-semibold text-[var(--home-accent)] underline underline-offset-4 decoration-[var(--home-accent-border)] hover:text-[var(--home-accent-hover)] transition-colors"
          >
            <span>Explore full archive ({SITE_FACTS.projects.count})</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Badge Legend */}
        <div
          className="mb-8 flex flex-wrap items-center gap-2.5 text-xs text-[var(--home-muted)]"
          aria-label="Project origin classification legend"
        >
          <span className="font-medium mr-1">Origin labels:</span>
          <span className="editorial-badge editorial-badge--client">Client ({SITE_FACTS.projects.clientCount})</span>
          <span className="editorial-badge editorial-badge--internal">Internal (1)</span>
          <span className="editorial-badge editorial-badge--academic">Academic/Hackathon (2)</span>
          <span className="editorial-badge editorial-badge--demo">Demo ({liveDemoCount} live concepts)</span>
        </div>

        {/* Verified Case Study Grid */}
        <StickyProjectDeck projects={displayedProjects} />

        {/* Honest Interactive Concept Demos Strip */}
        <div className="mt-8 rounded-2xl border border-[var(--home-line)] bg-[var(--home-surface)] p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--home-accent-border)] bg-[var(--home-accent-soft)] text-[var(--home-accent)]">
              <Layers className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="editorial-badge editorial-badge--demo">Demo</span>
                <h3 className="font-heading text-base font-bold text-[var(--home-ink)]">
                  Interactive Concept Demos ({liveDemoCount} live previews)
                </h3>
              </div>
              <p className="mt-1 text-sm text-[var(--home-muted)] max-w-[62ch]">
                Walk through clickable interface concepts across education, healthcare, retail, real estate, dining, and SaaS — clearly separated from client deliverables.
              </p>
            </div>
          </div>
          <Link
            href="/demo-projects"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-[var(--home-line-strong)] bg-[var(--home-band)] px-5 py-2.5 text-sm font-semibold text-[var(--home-ink)] hover:border-[var(--home-accent)] hover:text-[var(--home-accent)] transition-colors"
          >
            <span>Open Demo Lab</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
