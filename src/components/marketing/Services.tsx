"use client";

import {
  Code2,
  Smartphone,
  BrainCircuit,
  PenTool,
  ArrowUpRight,
  Check,
  Search,
  Megaphone,
  Layers,
  Terminal,
  Workflow,
  Cpu,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import type { ServiceData } from "@/lib/content/content-db";
import { SITE_FACTS } from "@/config/siteFacts";
import { trackSelectService } from "@/lib/analytics";

interface FlagshipService {
  id: string;
  index: string;
  slug: string;
  title: string;
  category: string;
  outcome: string;
  href: string;
  anchorText: string;
  icon: typeof Code2;
  deliverables: string[];
  stack: string[];
  image: string;
  imageAlt: string;
  imageFit?: "cover" | "contain";
}

interface ServicesProps {
  services?: ServiceData[];
}

const FLAGSHIP_SERVICES: FlagshipService[] = [
  {
    id: "web-dev",
    index: "01",
    slug: "web-development",
    title: "Web Development",
    category: "Web Platforms",
    outcome:
      "Fast, accessible, SEO-ready websites and web applications built to convert visitors into qualified inquiries.",
    href: "/services/web-development",
    anchorText: "Explore Web Development",
    icon: Code2,
    deliverables: [
      "Server-rendered pages tuned for Core Web Vitals",
      "Clean semantic HTML, metadata, and structured data",
      "API, CMS, and PostgreSQL database integrations",
    ],
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS"],
    image: "/assets/images/services/ui-ux-design-workspace.jpg",
    imageAlt: "Hand-sketched interface wireframes and web product architecture planning",
    imageFit: "cover",
  },
  {
    id: "custom-software",
    index: "02",
    slug: "custom-software-development",
    title: "Custom Software & ERP",
    category: "Business Systems",
    outcome:
      "Internal dashboards, CRM workflows, role-based portals, and ERP tools tailored to how your team actually operates.",
    href: "/services/custom-software-development",
    anchorText: "Explore Custom Software & ERP",
    icon: Terminal,
    deliverables: [
      "Role-based access, audit trails, and secure APIs",
      "Operational dashboards, reporting, and billing flows",
      "Maintainable modular codebase with full handover",
    ],
    stack: ["Node.js", "TypeScript", "PostgreSQL", "REST APIs"],
    image: "/assets/images/services/custom-software-development.jpg",
    imageAlt: "Custom enterprise software and ERP engineering workflow",
  },
  {
    id: "mobile-dev",
    index: "03",
    slug: "mobile-app-development",
    title: "Mobile App Development",
    category: "iOS & Android",
    outcome:
      "Responsive cross-platform and native mobile apps engineered for real store approvals, offline states, and fast updates.",
    href: "/services/mobile-app-development",
    anchorText: "Explore Mobile App Development",
    icon: Smartphone,
    deliverables: [
      "Google Play and Apple App Store release readiness",
      "Offline caching, push notifications, and sync",
      "Shared API layer aligned with your web platform",
    ],
    stack: ["React Native", "Flutter", "TypeScript", "Expo"],
    image: "/assets/images/services/mobile-app-development.jpg",
    imageAlt: "Mobile app interface design and cross-platform development",
  },
  {
    id: "ai-solutions",
    index: "04",
    slug: "ai-solutions",
    title: "AI & Workflow Automation",
    category: "Practical AI",
    outcome:
      "Cost-aware LLM integrations, document processing, and support automation embedded directly inside your business processes.",
    href: "/services/ai-solutions",
    anchorText: "Explore AI & Automation",
    icon: BrainCircuit,
    deliverables: [
      "Retrieval search (RAG) over your internal knowledge",
      "Automated lead routing, summarization, and alerts",
      "Human-in-the-loop controls and usage monitoring",
    ],
    stack: ["LLM APIs", "Python", "FastAPI", "Vector Search"],
    image: "/assets/images/services/process-workflow.jpg",
    imageAlt: "Engineers designing automated workflows and AI integrations at a studio desk",
  },
];

const COMPLEMENTARY_SERVICES = [
  {
    slug: "ui-ux-design",
    title: "UI/UX Design Systems",
    href: "/services/ui-ux-design",
    icon: PenTool,
    outcome: "Clear user journeys, interactive prototypes, and WCAG-aligned component libraries.",
  },
  {
    slug: "automation",
    title: "Business Automation",
    href: "/services/automation",
    icon: Workflow,
    outcome: "Eliminate repetitive spreadsheet and messaging work across sales and operations.",
  },
  {
    slug: "cloud-solutions",
    title: "Cloud & DevOps",
    href: "/services/cloud-solutions",
    icon: Layers,
    outcome: "Automated CI/CD, edge caching, monitoring, and reliable cloud deployments.",
  },
  {
    slug: "seo-services",
    title: "Technical SEO",
    href: "/services/seo-services",
    icon: Search,
    outcome: "Crawlability audits, schema markup, internal linking, and page-speed tuning.",
  },
  {
    slug: "digital-marketing",
    title: "Digital Marketing",
    href: "/services/digital-marketing",
    icon: Megaphone,
    outcome: "Measurable acquisition funnels and conversion-rate improvements with clean attribution.",
  },
  {
    slug: "robotics-iot",
    title: "Robotics & IoT",
    href: "/services/robotics-iot",
    icon: Cpu,
    outcome: "Connected sensor telemetry, embedded prototypes, and monitoring dashboards.",
  },
];

export default function Services({ services }: ServicesProps = {}) {
  const displayedFlagship: FlagshipService[] =
    services && services.length > 0
      ? FLAGSHIP_SERVICES.map((staticSrv) => {
          const match = services.find((s) => s.slug === staticSrv.slug);
          if (!match) return staticSrv;
          return {
            ...staticSrv,
            title: match.title === "AI Solutions" ? staticSrv.title : (match.title || staticSrv.title),
            category: match.badge || staticSrv.category,
          };
        })
      : FLAGSHIP_SERVICES;

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="border-t border-[var(--home-line)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Editorial Header */}
        <div className="mb-12 flex flex-col gap-6 border-b border-[var(--home-line)] pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--home-accent)]">
              Core Services
            </p>
            <h2
              id="services-heading"
              className="mt-2 font-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.035em] leading-[1.1] text-[var(--home-ink)]"
            >
              Capabilities built around{" "}
              <em className="font-serif font-normal text-[var(--home-accent)]">measurable outcomes.</em>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--home-muted)] max-w-[60ch]">
              Focused engineering across web platforms, custom operational software, mobile apps, and applied AI — delivered by one accountable team.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex shrink-0 items-center gap-1.5 self-start md:self-end text-sm font-semibold text-[var(--home-accent)] underline underline-offset-4 decoration-[var(--home-accent-border)] hover:text-[var(--home-accent-hover)] transition-colors"
          >
            <span>View all {SITE_FACTS.services.count} services</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* 2×2 Primary Services Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {displayedFlagship.map((srv) => {
            const Icon = srv.icon;
            return (
              <article
                key={srv.id}
                className="editorial-card group flex h-full flex-col overflow-hidden rounded-2xl"
              >
                {/* Media Frame with explicit ratio to keep CLS = 0 */}
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--home-line)] bg-[var(--home-inset)]">
                  <Image
                    src={srv.image}
                    alt={srv.imageAlt}
                    width={960}
                    height={600}
                    sizes="(max-width: 767px) 94vw, (max-width: 1280px) 46vw, 590px"
                    className={`h-full w-full ${
                      srv.imageFit === "contain" ? "object-contain p-2" : "object-cover object-center"
                    } transition-transform duration-300 ease-out group-hover:scale-[1.02]`}
                  />
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-[var(--home-accent)]">
                        {srv.index}
                      </span>
                      <span className="h-3.5 w-px bg-[var(--home-line)]" aria-hidden="true" />
                      <span className="text-xs font-medium text-[var(--home-muted)]">
                        {srv.category}
                      </span>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--home-line)] bg-[var(--home-band)] text-[var(--home-accent)]">
                      <Icon className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                    </span>
                  </div>

                  <h3 className="font-heading text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[var(--home-ink)]">
                    <Link
                      href={srv.href}
                      prefetch={false}
                      onClick={() =>
                        trackSelectService({
                          service_id: srv.slug,
                          cta_location: "homepage_services_grid",
                        })
                      }
                      className="hover:text-[var(--home-accent)] transition-colors"
                    >
                      {srv.title}
                    </Link>
                  </h3>

                  <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[var(--home-body)]">
                    {srv.outcome}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-[var(--home-line)] pt-4">
                    {srv.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--home-muted)]">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--home-accent)]"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                    <Link
                      href={srv.href}
                      prefetch={false}
                      onClick={() =>
                        trackSelectService({
                          service_id: srv.slug,
                          cta_location: "homepage_services_grid",
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--home-accent)] hover:text-[var(--home-accent-hover)] transition-colors"
                    >
                      <span>{srv.anchorText}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <span className="font-mono text-[11px] text-[var(--home-muted)]">
                      {srv.stack.slice(0, 3).join(" · ")}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Complementary Services Ledger (completes all 10 verified routes) */}
        <div className="mt-12 border-t border-[var(--home-line)] pt-10">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-[var(--home-muted)]">
              Additional Engineering Capabilities
            </h3>
            <Link
              href="/solutions"
              className="text-xs font-semibold text-[var(--home-accent)] hover:text-[var(--home-accent-hover)] transition-colors"
            >
              Browse focused solution tracks →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COMPLEMENTARY_SERVICES.map((comp) => {
              const CompIcon = comp.icon;
              return (
                <Link
                  key={comp.slug}
                  href={comp.href}
                  prefetch={false}
                  onClick={() =>
                    trackSelectService({
                      service_id: comp.slug,
                      cta_location: "homepage_complementary_services",
                    })
                  }
                  className="editorial-card group flex h-full items-start gap-3.5 rounded-xl p-4 sm:p-5"
                >
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--home-line)] bg-[var(--home-band)] text-[var(--home-accent)]">
                    <CompIcon className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading text-sm sm:text-[15px] font-semibold text-[var(--home-ink)] group-hover:text-[var(--home-accent)] transition-colors">
                        {comp.title}
                      </span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-[var(--home-muted)] group-hover:text-[var(--home-accent)] transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[var(--home-muted)]">
                      {comp.outcome}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
