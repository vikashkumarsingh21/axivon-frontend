"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  ExternalLink,
  Mail,
  MessageCircle,
  Minus,
  Phone,
  Plus,
} from "lucide-react";
import { COMPANY } from "@/lib/company";
import { SITE_FACTS } from "@/config/siteFacts";
import { DEMO_PROJECTS } from "@/data/demo-projects";
import { getEmailMailtoLink, getPhoneTelLink, getWhatsAppUrl } from "@/config/contact";
import { normalizeExternalUrl } from "@/lib/utils/url";
import { normalizePortfolioOriginKey } from "@/lib/portfolio/classification";
import {
  DEFAULT_FAQS,
  DEFAULT_INDUSTRIES,
  type HomepageContent,
  type IndustryItem,
  type ServiceData,
} from "@/lib/content/content-db";
import type { PortfolioSummaryItem } from "./Portfolio";
import {
  trackConsultationClick,
  trackSelectService,
  trackWhatsAppClick,
} from "@/lib/analytics";
import { InkMaskReveal } from "./EditorialMotion";
import { SafeEditorialImage } from "./SafeEditorialImage";

/* ─── Section 01: Services Data ─────────────────────────────────────────── */

interface FlagshipServiceRow {
  num: string;
  slug: string;
  title: string;
  category: string;
  outcome: string;
  deliverables: string[];
  stack: string;
  href: string;
}

const FLAGSHIP_SERVICES: FlagshipServiceRow[] = [
  {
    num: "01.1",
    slug: "web-development",
    title: "Web Development",
    category: "Web Platforms",
    outcome:
      "Server-rendered marketing sites, storefronts, and web applications engineered for speed, accessibility, and search visibility.",
    deliverables: ["Core Web Vitals tuning", "Semantic SEO & schema", "CMS & API integrations"],
    stack: "Next.js · React · TypeScript",
    href: "/services/web-development",
  },
  {
    num: "01.2",
    slug: "custom-software-development",
    title: "Custom Software & ERP",
    category: "Business Systems",
    outcome:
      "Tailored internal tools, CRMs, role-based portals, and ERP workflows built around how your team actually runs day to day.",
    deliverables: ["Role-based access & audits", "Billing & operations workflows", "Documented source handover"],
    stack: "Node.js · PostgreSQL · REST",
    href: "/services/custom-software-development",
  },
  {
    num: "01.3",
    slug: "mobile-app-development",
    title: "Mobile App Development",
    category: "iOS & Android",
    outcome:
      "Cross-platform and native mobile apps engineered for reliable offline states, store review approval, and fast iteration.",
    deliverables: ["Play Store & App Store readiness", "Offline caching & push alerts", "Shared API architecture"],
    stack: "React Native · Flutter · Expo",
    href: "/services/mobile-app-development",
  },
  {
    num: "01.4",
    slug: "ai-solutions",
    title: "AI & Workflow Automation",
    category: "Practical AI",
    outcome:
      "Cost-aware LLM features, internal document search, and automated routing embedded directly into existing operations.",
    deliverables: ["RAG knowledge retrieval", "Lead routing & summarization", "Human-in-the-loop guardrails"],
    stack: "Python · FastAPI · LLM APIs",
    href: "/services/ai-solutions",
  },
];

const SUPPORTING_DISCIPLINES = [
  { title: "UI/UX Design Systems", href: "/services/ui-ux-design", slug: "ui-ux-design" },
  { title: "Business Automation", href: "/services/automation", slug: "automation" },
  { title: "Cloud & DevOps", href: "/services/cloud-solutions", slug: "cloud-solutions" },
  { title: "Technical SEO", href: "/services/seo-services", slug: "seo-services" },
  { title: "Digital Marketing", href: "/services/digital-marketing", slug: "digital-marketing" },
  { title: "Robotics & IoT", href: "/services/robotics-iot", slug: "robotics-iot" },
];

/* ─── Section 02: Fallback Selected Work ────────────────────────────────── */

const FALLBACK_WORK: PortfolioSummaryItem[] = [
  {
    id: "axivon-technologies",
    slug: "axivon-technologies",
    title: "Axivon Technologies Platform",
    category: "Agency Digital Platform",
    classification: "Internal Platform",
    industry: "Digital Engineering",
    shortDescription:
      "Public web platform with structured service catalogs, SEO architecture, and consultation intake built in Next.js and TypeScript.",
    status: "Live",
    technologies: ["Next.js 16", "React 19", "TypeScript"],
    liveUrl: "https://axivontech.in/",
    githubUrl: "https://github.com/vikashkumarsingh21/Axivontech",
    thumbnail: "/assets/images/portfolio/axivon-studio.jpg",
  },
  {
    id: "purvarang-family-restaurant",
    slug: "purvarang-family-restaurant",
    title: "Purvarang Family Restaurant",
    category: "Website Development",
    classification: "Client Project",
    industry: "Hospitality & Dining",
    shortDescription:
      "Dedicated hospitality website with a structured digital menu, ambiance gallery, and direct inquiry actions.",
    status: "Live",
    technologies: ["React", "TypeScript", "Tailwind CSS"],
    liveUrl: "https://purvarang-family-restaurant.onrender.com/",
    githubUrl: "https://github.com/vikashkumarsingh21/Axivontech",
    thumbnail: "/assets/images/portfolio/purvarang-family-restaurant.jpg",
  },
  {
    id: "udaan-furniture",
    slug: "udaan-furniture",
    title: "Udaan Furniture",
    category: "Website Development",
    classification: "Client Project",
    industry: "Furniture & Retail",
    shortDescription:
      "Showroom catalog website organizing living, bedroom, dining, and workspace furniture collections for fast mobile browsing.",
    status: "Live",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS"],
    liveUrl: "https://udaan-furniture.onrender.com/",
    githubUrl: "https://github.com/vikashkumarsingh21/Axivontech",
    thumbnail: "/assets/images/portfolio/udaan-furniture.jpg",
  },
  {
    id: "krishi-drishti",
    slug: "krishi-drishti",
    title: "Krishi Drishti",
    category: "Smart Agriculture & IoT",
    classification: "Academic / IoT Prototype",
    industry: "AgriTech",
    shortDescription:
      "Sensor telemetry and smart irrigation prototype combining soil moisture monitoring, weather context, and automated scheduling.",
    status: "Completed",
    technologies: ["IoT Telemetry", "Node.js", "Firebase"],
    liveUrl: "https://krishi-drishti.onrender.com/",
    githubUrl: "https://github.com/vikashkumarsingh21/KRISHI-DRISHTI",
    thumbnail: "/assets/images/portfolio/krishi-drishti.jpg",
  },
  {
    id: "jalmitra",
    slug: "jalmitra",
    title: "JalMitra",
    category: "Environmental Technology",
    classification: "Academic / IoT Prototype",
    industry: "Environmental IoT",
    shortDescription:
      "Solar-powered water quality monitoring and surface debris harvesting prototype built with embedded IoT sensors.",
    status: "Completed",
    technologies: ["Embedded IoT", "Node.js", "Firebase"],
    liveUrl: "https://jal-mitraafrontend.onrender.com/",
    githubUrl: "https://github.com/vikashkumarsingh21/jalmitra",
    thumbnail: "/assets/images/portfolio/jalmitra.jpg",
  },
  {
    id: "nani-tathagat",
    slug: "nani-tathagat",
    title: "Nani Tathagat",
    category: "Business Automation & CRM",
    classification: "Client Project",
    industry: "Business Consulting",
    shortDescription:
      "Workflow automation and lead capture setup streamlining client communication, reporting, and pipeline tracking.",
    status: "Completed",
    technologies: ["Automation", "Node.js", "SQL"],
    liveUrl: "https://nanitathagat.in/",
    githubUrl: "https://github.com/vikashkumarsingh21/nanitathagat",
    thumbnail: "/assets/images/portfolio/nani-tathagat.jpg",
  },
];

function getHonestBadge(classification?: string) {
  const key = normalizePortfolioOriginKey(classification);
  switch (key) {
    case "internal":
      return { label: "Internal", cls: "editorial-badge editorial-badge--internal" };
    case "academic":
    case "hackathon":
      return { label: "Academic/Hackathon", cls: "editorial-badge editorial-badge--academic" };
    case "demo":
      return { label: "Demo", cls: "editorial-badge editorial-badge--demo" };
    default:
      return { label: "Client", cls: "editorial-badge editorial-badge--client" };
  }
}

/* ─── Section 03: Delivery Process Data ─────────────────────────────────── */

const DELIVERY_STEPS = [
  {
    num: "01",
    title: "Discovery",
    outcome: "Shared clarity on goals and constraints",
    body: "We map your business goals, user journeys, existing tools, and real timelines before recommending any architecture or price.",
  },
  {
    num: "02",
    title: "Scope & Architecture",
    outcome: "Signed roadmap with transparent exclusions",
    body: "You receive a written technical brief covering data model, stack choices, milestone dates, deliverables, and fixed or starting-from pricing.",
  },
  {
    num: "03",
    title: "Build",
    outcome: "Working staging previews every sprint",
    body: "Focused engineering sprints in Next.js, TypeScript, Node.js, or mobile frameworks with direct engineer updates and review links.",
  },
  {
    num: "04",
    title: "QA & Performance",
    outcome: "Verified accessibility and speed",
    body: "Functional checks, mobile responsiveness, WCAG 2.2 AA accessibility review, and Core Web Vitals tuning prior to release.",
  },
  {
    num: "05",
    title: "Launch & Support",
    outcome: "100% source ownership at handover",
    body: "Clean production deployment, documentation, repository transfer, and optional ongoing maintenance windows.",
  },
];

const liveDemoCount = DEMO_PROJECTS.filter((d) => d.status === "Live Demo").length;
const leadFounder = COMPANY.founders[0];

/* ─── Reusable Editorial Section Header ─────────────────────────────────── */

function EditorialSectionHead({
  headingId,
  index,
  label,
  title,
  emphasis,
  description,
  action,
}: {
  headingId: string;
  index: string;
  label: string;
  title: string;
  emphasis: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-10 flex flex-col gap-5 border-b border-[#DFDDD6] pb-7 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="editorial-index-num flex items-center gap-2.5">
          <span>{index}</span>
          <span aria-hidden="true" className="inline-block h-px w-5 bg-[#C5C1B7]" />
          <span className="uppercase">{label}</span>
        </p>
        <InkMaskReveal>
          <h2
            id={headingId}
            className="mt-2.5 font-heading text-3xl font-semibold leading-[1.1] tracking-[-0.035em] text-[#161817] sm:text-4xl lg:text-[2.65rem]"
          >
            {title} <em className="editorial-serif text-[#2F4F46]">{emphasis}</em>
          </h2>
        </InkMaskReveal>
        {description && (
          <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-[#525754]">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0 self-start md:self-end">{action}</div>}
    </div>
  );
}

/* ─── Section 01: Services ──────────────────────────────────────────────── */

export function EditorialServicesSection({ services: _services }: { services?: ServiceData[] }) {
  return (
    <section
      id="services"
      data-paper-surface="true"
      aria-labelledby="services-index-heading"
      className="border-b border-[#DFDDD6] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <EditorialSectionHead
          headingId="services-index-heading"
          index="01"
          label="Services"
          title="Engineering built around"
          emphasis="business outcomes."
          description="Four core disciplines delivered directly by senior engineers, supported by design systems, cloud operations, and technical SEO."
          action={
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F4F46] underline decoration-[#B7C5BE] underline-offset-4 transition-colors hover:text-[#161817]"
            >
              <span>All {SITE_FACTS.services.count} services</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        {/* Hairline Numbered Directory Rows */}
        <ol className="divide-y divide-[#DFDDD6] border-b border-[#DFDDD6]">
          {FLAGSHIP_SERVICES.map((item) => (
            <li key={item.slug}>
              <Link
                href={item.href}
                onClick={() =>
                  trackSelectService({
                    service_id: item.slug,
                    cta_location: "homepage_services_index",
                  })
                }
                className="group grid grid-cols-1 gap-4 py-7 transition-colors hover:bg-[#F7F6F2]/70 sm:px-3 md:grid-cols-12 md:items-baseline md:gap-8"
              >
                <div className="flex items-baseline gap-4 md:col-span-4">
                  <span className="font-mono text-xs font-medium text-[#2F4F46] tabular-nums">
                    {item.num}
                  </span>
                  <div>
                    <h3 className="font-heading text-xl font-semibold tracking-[-0.025em] text-[#161817] transition-colors group-hover:text-[#2F4F46] sm:text-2xl">
                      {item.title}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[#525754]">
                      {item.category}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-5">
                  <p className="max-w-[54ch] text-sm leading-relaxed text-[#2E3230] sm:text-[0.95rem]">
                    {item.outcome}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#525754]">
                    {item.deliverables.map((d) => (
                      <li key={d} className="inline-flex items-center gap-1.5">
                        <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#2F4F46]" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between gap-3 md:col-span-3 md:flex-col md:items-end md:justify-start">
                  <span className="font-mono text-[11px] text-[#525754]">{item.stack}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F4F46] transition-transform group-hover:translate-x-0.5">
                    <span>Explore</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>

        {/* Supporting Disciplines Strip */}
        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
          {SUPPORTING_DISCIPLINES.map((disc) => (
            <Link
              key={disc.slug}
              href={disc.href}
              onClick={() =>
                trackSelectService({
                  service_id: disc.slug,
                  cta_location: "homepage_services_strip",
                })
              }
              className="group flex items-center justify-between border-b border-[#DFDDD6] py-2.5 text-xs font-medium text-[#2E3230] transition-colors hover:border-[#2F4F46] hover:text-[#2F4F46]"
            >
              <span>{disc.title}</span>
              <ArrowUpRight
                className="h-3 w-3 shrink-0 text-[#525754] transition-colors group-hover:text-[#2F4F46]"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Section 02: Selected Work ─────────────────────────────────────────── */

export function EditorialWorkSection({ projects }: { projects?: PortfolioSummaryItem[] }) {
  const items =
    projects && projects.length > 0
      ? projects.slice(0, 6).map((p) => {
          const slug = p.slug || p.id;
          const fallback = FALLBACK_WORK.find((f) => f.slug === slug);
          return {
            ...p,
            slug,
            thumbnail: p.thumbnail || fallback?.thumbnail || "/assets/images/placeholder.jpg",
          };
        })
      : FALLBACK_WORK;

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-index-heading"
      className="border-b border-[#DFDDD6] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <EditorialSectionHead
          headingId="portfolio-index-heading"
          index="02"
          label="Selected Work"
          title="Verified launches &"
          emphasis="honest labels."
          description="Every entry is tagged clearly by origin — Client, Internal, Academic/Hackathon, or Demo — so you always know what shipped for a paying business versus R&D."
          action={
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F4F46] underline decoration-[#B7C5BE] underline-offset-4 transition-colors hover:text-[#161817]"
            >
              <span>Full portfolio</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((project, idx) => {
            const badge = getHonestBadge(project.classification);
            const caseStudyHref = `/portfolio/${project.slug}`;
            const liveUrl = normalizeExternalUrl(project.liveUrl);

            return (
              <InkMaskReveal
                key={project.slug}
                delay={Math.min(idx * 0.04, 0.16)}
                yOffset={12}
                className="h-full pt-1 -mt-1"
              >
                <article className="editorial-card group flex h-full flex-col overflow-hidden">
                  <Link
                    href={caseStudyHref}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="relative block aspect-[3/2] w-full overflow-hidden border-b border-[#DFDDD6] bg-[#E8E5DD]"
                  >
                    <SafeEditorialImage
                      src={project.thumbnail}
                      alt={`${project.title} preview frame`}
                      width={900}
                      height={600}
                      sizes="(max-width: 767px) 94vw, (max-width: 1023px) 46vw, 390px"
                      className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className={badge.cls}>{badge.label}</span>
                      <span className="font-mono text-[11px] text-[#525754]">
                        {project.status}
                      </span>
                    </div>

                    <h3 className="font-heading text-lg font-semibold leading-snug tracking-[-0.02em] text-[#161817]">
                      <Link
                        href={caseStudyHref}
                        className="transition-colors hover:text-[#2F4F46]"
                      >
                        {project.title}
                      </Link>
                    </h3>
                    <p className="mt-0.5 font-mono text-[11px] text-[#525754]">
                      {project.industry || project.category}
                    </p>

                    <p className="mt-3 mb-5 line-clamp-3 text-sm leading-relaxed text-[#2E3230]">
                      {project.shortDescription}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#DFDDD6] pt-4">
                      <Link
                        href={caseStudyHref}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F4F46] transition-colors hover:text-[#161817]"
                      >
                        <span>Read case study</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      {liveUrl && (
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#525754] transition-colors hover:text-[#161817]"
                        >
                          <span>Live site</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </InkMaskReveal>
            );
          })}
        </div>

        {/* Quiet Demo Archive Note */}
        <div className="mt-10 flex flex-col gap-3 border-t border-[#DFDDD6] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#525754]">
            Want to inspect interactive architecture sandboxes before scoping? Browse{" "}
            <strong className="font-semibold text-[#161817]">{liveDemoCount} live concept demos</strong>{" "}
            across retail, hospitality, education, and SaaS.
          </p>
          <Link
            href="/demo-projects"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#2F4F46] underline decoration-[#B7C5BE] underline-offset-4 transition-colors hover:text-[#161817]"
          >
            <span>Open demo catalog</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ─── Section 03: How We Ship ───────────────────────────────────────────── */

export function EditorialProcessSection() {
  return (
    <section
      id="process"
      data-paper-surface="true"
      aria-labelledby="process-index-heading"
      className="border-b border-[#DFDDD6] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <EditorialSectionHead
          headingId="process-index-heading"
          index="03"
          label="How We Ship"
          title="Five calm steps from"
          emphasis="brief to handover."
          description="No opaque sprints or surprise handoffs. Every project moves through the same written sequence with direct founder and engineer oversight."
          action={
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F4F46] underline decoration-[#B7C5BE] underline-offset-4 transition-colors hover:text-[#161817]"
            >
              <span>See package pricing</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        <ol className="grid grid-cols-1 gap-px border border-[#DFDDD6] bg-[#DFDDD6] md:grid-cols-5">
          {DELIVERY_STEPS.map((step) => (
            <li key={step.num} className="flex flex-col justify-between bg-[#FFFFFF] p-6">
              <div>
                <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#2F4F46] tabular-nums">
                  {step.num}
                </p>
                <h3 className="mt-4 font-heading text-lg font-semibold tracking-[-0.02em] text-[#161817]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#2E3230]">
                  {step.body}
                </p>
              </div>
              <p className="mt-6 border-t border-[#DFDDD6] pt-3 font-mono text-[11px] leading-snug text-[#525754]">
                {step.outcome}
              </p>
            </li>
          ))}
        </ol>

        {/* Quiet Studio Standards Strip (Facts from COMPANY Registry) */}
        <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-[#DFDDD6] pt-7 sm:grid-cols-3">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#525754]">
              Direct Oversight
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-[#2E3230]">
              Scoped and reviewed by{" "}
              <strong className="font-semibold text-[#161817]">{leadFounder.name}</strong> ({leadFounder.role}) — no sales-to-junior handoff.
            </dd>
          </div>
          <div className="sm:border-l sm:border-[#DFDDD6] sm:pl-6">
            <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#525754]">
              Response Standard
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-[#2E3230]">
              Written scope and timeline evaluation within{" "}
              <strong className="font-semibold text-[#161817]">{COMPANY.contact.responseSla.toLowerCase()}</strong>.
            </dd>
          </div>
          <div className="sm:border-l sm:border-[#DFDDD6] sm:pl-6">
            <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#525754]">
              Ownership
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-[#2E3230]">
              100% repository ownership in {COMPANY.frameworkStack.frontend.join(", ")} with zero vendor lock-in.
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

/* ─── Section 04: Industries & FAQ ──────────────────────────────────────── */

interface FAQItem {
  question: string;
  answer: string;
}

export function EditorialIndustriesAndFaqSection({
  industries,
  faqs,
}: {
  industries?: IndustryItem[];
  faqs?: FAQItem[];
}) {
  const verticals =
    industries && industries.length > 0 ? industries : DEFAULT_INDUSTRIES;
  const faqItems = (() => {
    const valid = faqs?.filter((f) => f?.question?.trim() && f?.answer?.trim());
    return valid && valid.length > 0 ? valid : DEFAULT_FAQS;
  })();

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="industries"
      aria-labelledby="industries-faq-heading"
      className="border-b border-[#DFDDD6] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <EditorialSectionHead
          headingId="industries-faq-heading"
          index="04"
          label="Industries & FAQ"
          title="Verticals we serve &"
          emphasis="direct answers."
          description="We link only to industries where our engineering workflows are actively supported, followed by straight answers on timelines, ownership, and pricing."
          action={
            <Link
              href="/industries"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F4F46] underline decoration-[#B7C5BE] underline-offset-4 transition-colors hover:text-[#161817]"
            >
              <span>All {SITE_FACTS.industries.count} industries</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        {/* Supported Verticals Hairline Grid */}
        <div className="grid grid-cols-1 gap-px border border-[#DFDDD6] bg-[#DFDDD6] sm:grid-cols-2 lg:grid-cols-4">
          {verticals.slice(0, 8).map((v) => (
            <Link
              key={v.id || v.slug}
              href={`/contact?industry=${encodeURIComponent(v.title)}#contact-form`}
              className="group flex flex-col justify-between bg-[#FFFFFF] p-5 transition-colors hover:bg-[#EFECE6]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-heading text-base font-semibold tracking-tight text-[#161817] transition-colors group-hover:text-[#2F4F46]">
                    {v.title}
                  </h3>
                  <ArrowUpRight
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#525754] transition-colors group-hover:text-[#2F4F46]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#525754]">
                  {v.description}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Answer-First FAQ Accordion */}
        <div id="faq" className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <h3 className="font-heading text-2xl font-semibold tracking-[-0.025em] text-[#161817]">
              Frequently asked{" "}
              <em className="editorial-serif text-[#2F4F46]">questions.</em>
            </h3>
            <p className="mt-2.5 max-w-[36ch] text-sm leading-relaxed text-[#525754]">
              Clear expectations on fixed vs scoped quotes, timelines, maintenance, and source-code ownership.
            </p>
          </div>

          <div className="divide-y divide-[#DFDDD6] border-y border-[#DFDDD6] lg:col-span-8">
            {faqItems.map((item, idx) => {
              const isOpen = openIndex === idx;
              const qId = `home-faq-q-${idx}`;
              const pId = `home-faq-p-${idx}`;
              return (
                <div key={item.question}>
                  <h4>
                    <button
                      type="button"
                      id={qId}
                      aria-expanded={isOpen}
                      aria-controls={pId}
                      onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[#2F4F46]"
                    >
                      <span
                        className={`font-heading text-base font-semibold tracking-[-0.015em] sm:text-lg ${
                          isOpen ? "text-[#2F4F46]" : "text-[#161817]"
                        }`}
                      >
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                          isOpen
                            ? "border-[#B7C5BE] bg-[#E7ECE9] text-[#2F4F46]"
                            : "border-[#DFDDD6] bg-[#FFFFFF] text-[#525754]"
                        }`}
                      >
                        {isOpen ? (
                          <Minus className="h-3.5 w-3.5" strokeWidth={1.85} />
                        ) : (
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.85} />
                        )}
                      </span>
                    </button>
                  </h4>
                  <div
                    id={pId}
                    role="region"
                    aria-labelledby={qId}
                    hidden={!isOpen}
                    className="pb-5 pr-8"
                  >
                    <p className="max-w-[66ch] text-sm leading-relaxed text-[#2E3230] sm:text-[0.95rem]">
                      {item.answer}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Section 05: Quiet Closing CTA ─────────────────────────────────────── */

export function EditorialClosingCta({
  content,
}: {
  content?: HomepageContent["closingCta"];
}) {
  const consultationHref = content?.primaryButtonLink || "/contact#contact-form";
  const whatsappHref =
    content?.secondaryButtonLink && content.secondaryButtonLink.startsWith("http")
      ? content.secondaryButtonLink
      : getWhatsAppUrl(COMPANY.contact.whatsappMessage);

  return (
    <section
      id="contact-cta"
      data-paper-surface="true"
      aria-labelledby="closing-cta-heading"
      className="py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-10 border border-[#DFDDD6] bg-[#FFFFFF] p-7 sm:p-12 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <p className="editorial-index-num flex items-center gap-2.5">
              <span>05</span>
              <span aria-hidden="true" className="inline-block h-px w-5 bg-[#C5C1B7]" />
              <span className="uppercase">Start a Conversation</span>
            </p>
            <h2
              id="closing-cta-heading"
              className="mt-3 max-w-[18ch] font-heading text-3xl font-semibold leading-[1.08] tracking-[-0.035em] text-[#161817] sm:text-4xl lg:text-[2.75rem]"
            >
              {content?.heading || (
                <>
                  Ready to scope your next{" "}
                  <em className="editorial-serif text-[#2F4F46]">digital product?</em>
                </>
              )}
            </h2>
            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#2E3230]">
              {content?.subheading ||
                `Send a brief to ${COMPANY.brandName}. We respond within ${COMPANY.contact.responseSla.toLowerCase()} with honest scope, timeline, and pricing notes.`}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#525754] sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#2F4F46]" aria-hidden="true" />
                <span>{COMPANY.contact.businessHours}</span>
              </span>
              <a
                href={getEmailMailtoLink()}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#2F4F46]"
              >
                <Mail className="h-3.5 w-3.5 text-[#2F4F46]" aria-hidden="true" />
                <span>{COMPANY.contact.email}</span>
              </a>
              <a
                href={getPhoneTelLink()}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#2F4F46]"
              >
                <Phone className="h-3.5 w-3.5 text-[#2F4F46]" aria-hidden="true" />
                <span>{COMPANY.contact.phoneDisplay}</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5">
            <Link
              href={consultationHref}
              onClick={() => trackConsultationClick("homepage_closing_cta")}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#2F4F46] px-7 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#233C35]"
            >
              <span>{content?.primaryButtonText || "Start a Project"}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick("homepage_closing_cta")}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#C5C1B7] bg-[#EFECE6] px-7 py-3 text-sm font-semibold text-[#161817] transition-colors hover:border-[#2F4F46] hover:text-[#2F4F46]"
            >
              <MessageCircle className="h-4 w-4 text-[#2F4F46]" strokeWidth={1.85} aria-hidden="true" />
              <span>{content?.secondaryButtonText || "Chat on WhatsApp"}</span>
            </a>

            <p className="mt-1 text-center text-xs text-[#525754]">
              {COMPANY.operatingModel.serviceAreaHeadline} ·{" "}
              <Link
                href="/pricing"
                className="font-medium text-[#2F4F46] underline decoration-[#B7C5BE] underline-offset-4 hover:text-[#161817]"
              >
                Transparent pricing
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
