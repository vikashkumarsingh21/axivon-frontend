"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ServiceIsometricArt, type ServiceArtKind } from "./ServiceIsometricArt";

type FilterKey = "all" | ServiceArtKind;

interface FlagshipCard {
  id: ServiceArtKind;
  index: string;
  label: string;
  title: string;
  href: string;
  timeline: string;
  bullets: string[];
}

const FILTER_TABS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All Capabilities" },
  { key: "web", label: "Enterprise Web" },
  { key: "erp", label: "Custom ERP" },
  { key: "mobile", label: "Mobile Apps" },
  { key: "ai", label: "Applied AI" },
];

const FLAGSHIP_CARDS: FlagshipCard[] = [
  {
    id: "web",
    index: "01",
    label: "WEB SYSTEMS & SAAS",
    title: "Web Systems & SaaS",
    href: "/services/web-development",
    timeline: "4 to 8 Weeks Delivery",
    bullets: [
      "High-scale React & Next.js platforms",
      "Custom SaaS architecture & multi-tenant engines",
      "API integration & secure database design",
      "Performance-optimized edge deployments",
    ],
  },
  {
    id: "erp",
    index: "02",
    label: "CUSTOM SOFTWARE & ERP",
    title: "Custom Software & ERP",
    href: "/services/custom-software-development",
    timeline: "6 to 12 Weeks Delivery",
    bullets: [
      "Role-based operations & workflow automation",
      "Inventory, billing, & CRM unification",
      "Enterprise data migration & security compliance",
      "Real-time analytics dashboards & reporting",
    ],
  },
  {
    id: "mobile",
    index: "03",
    label: "MOBILE APPLICATIONS",
    title: "Mobile Applications",
    href: "/services/mobile-app-development",
    timeline: "6 to 10 Weeks Delivery",
    bullets: [
      "Native iOS & Android development",
      "Cross-platform React Native & Flutter apps",
      "Offline-first sync & local database caching",
      "Push notifications & hardware integrations",
    ],
  },
  {
    id: "ai",
    index: "04",
    label: "APPLIED AI & AUTOMATION",
    title: "Applied AI & Automation",
    href: "/services/ai-solutions",
    timeline: "4 to 8 Weeks Delivery",
    bullets: [
      "Context-grounded RAG & knowledge assistants",
      "Automated workflow ingestion & NLP pipelines",
      "Model fine-tuning & secure LLM integrations",
      "Human-in-the-loop evaluation & logging",
    ],
  },
];

const ADDITIONAL_DISCIPLINES = [
  {
    title: "UI/UX Design Systems",
    href: "/services/ui-ux-design",
    summary: "User journeys, prototypes & WCAG-aligned component libraries.",
  },
  {
    title: "Business Automation",
    href: "/services/automation",
    summary: "Connect CRM, messaging & internal spreadsheets cleanly.",
  },
  {
    title: "Cloud & DevOps",
    href: "/services/cloud-solutions",
    summary: "Automated CI/CD, edge caching & reliable deployments.",
  },
  {
    title: "Technical SEO",
    href: "/services/seo-services",
    summary: "Crawl audits, schema markup & Core Web Vitals tuning.",
  },
  {
    title: "Digital Marketing",
    href: "/services/digital-marketing",
    summary: "Measurable growth campaigns & landing funnel support.",
  },
  {
    title: "Robotics & IoT",
    href: "/services/robotics-iot",
    summary: "Embedded telemetry dashboards & connected hardware.",
  },
];

export default function ServicesCatalogClient() {
  const [active, setActive] = useState<FilterKey>("all");
  const visible =
    active === "all" ? FLAGSHIP_CARDS : FLAGSHIP_CARDS.filter((c) => c.id === active);

  return (
    <div className="bg-[#F6F3EC] text-[#181715]">
      {/* Masthead + Filterable Capability Tabs */}
      <section className="mx-auto max-w-[90rem] px-5 pt-12 pb-16 sm:px-8 sm:pt-16 sm:pb-20 lg:px-10">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
          01 · Core Engineering Capabilities
        </p>

        <h1
          className="mt-4 max-w-[20ch] text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.025em] text-[#181715] sm:text-5xl lg:text-[3.65rem]"
          style={{
            fontFamily:
              'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
          }}
        >
          Core engineering capabilities.
        </h1>

        <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-[56ch] text-base leading-[1.68] text-[#33302B]">
            We design and build production-grade web systems, bespoke ERP platforms, native mobile applications, and context-grounded AI solutions — engineered from first principles with direct collaboration and total source ownership.
          </p>

          {/* Filterable Tabs */}
          <nav
            aria-label="Filter engineering capabilities"
            className="flex flex-wrap items-center gap-1.5 rounded-xl sm:rounded-full border border-[#DDD6C8] bg-[#EFECE4] p-1 self-start lg:self-end shrink-0"
          >
            {FILTER_TABS.map((tab) => {
              const isSelected = active === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActive(tab.key)}
                  className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? "bg-[#2F4F46] text-[#FFFFFF]"
                      : "text-[#525754] hover:text-[#181715]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* 2x2 Matte 3D Service Cards */}
        <div
          className={`mt-10 grid grid-cols-1 gap-6 ${
            visible.length === 1 ? "lg:grid-cols-1 max-w-3xl" : "lg:grid-cols-2"
          }`}
        >
          {visible.map((card) => (
            <article
              key={card.id}
              className="group flex h-full flex-col justify-between rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6 sm:p-8 transition-colors duration-200 hover:border-[#B8AF9F]"
            >
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="flex items-center justify-center sm:w-[172px] shrink-0">
                  <ServiceIsometricArt kind={card.id} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
                    {card.index} // {card.label}
                  </p>
                  <h2 className="mt-1.5 font-heading text-2xl font-semibold tracking-[-0.025em] text-[#181715]">
                    {card.title}
                  </h2>
                  <ul className="mt-3.5 space-y-1.5 text-sm leading-relaxed text-[#33302B]">
                    {card.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#9A5B3A]"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-7 flex items-center justify-between gap-4 border-t border-[#EAE5DA] pt-4 text-sm">
                <span className="font-medium text-[#181715]">{card.timeline}</span>
                <Link
                  href={card.href}
                  className="inline-flex items-center gap-1 font-semibold text-[#2F4F46] transition-colors hover:text-[#181715]"
                >
                  <span>Explore scope</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Supporting Disciplines Directory */}
        <div className="mt-16 border-t border-[#DDD6C8] pt-12">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
            02 · Additional Disciplines
          </p>
          <div className="mt-6 grid grid-cols-1 gap-px border border-[#DDD6C8] bg-[#DDD6C8] sm:grid-cols-2 lg:grid-cols-3">
            {ADDITIONAL_DISCIPLINES.map((disc) => (
              <Link
                key={disc.href}
                href={disc.href}
                className="group flex flex-col justify-between bg-[#FFFFFF] p-6 transition-colors hover:bg-[#EFECE4]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-base font-semibold text-[#181715] group-hover:text-[#2F4F46]">
                      {disc.title}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-[#525754] group-hover:text-[#2F4F46]" aria-hidden="true" />
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#525754]">
                    {disc.summary}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Quiet Bottom Consultation Prompt Strip (matches mockup) */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#DDD6C8] bg-[#EFECE4] px-6 py-5 sm:flex-row sm:items-center sm:px-8">
          <p className="text-sm sm:text-base text-[#181715]">
            <strong className="font-semibold">Ready to build?</strong>{" "}
            <span className="text-[#525754]">
              Discuss your requirements with an engineering lead.
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/pricing"
              className="inline-flex min-h-[42px] items-center rounded-lg border border-[#CFC8BB] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#181715] transition-colors hover:border-[#2F4F46] hover:text-[#2F4F46]"
            >
              View Pricing
            </Link>
            <Link
              href="/contact#contact-form"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#2F4F46] px-5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#233C35]"
            >
              <span>Request Consultation</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
