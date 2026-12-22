import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Lock, ShieldCheck, Layers } from "lucide-react";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createPageMetadata } from "@/lib/seo/metadata";
import { INDUSTRIES_CATALOG } from "@/data/industries-catalog";
import { IndustryIsometricEmblem } from "@/components/industries/IndustryIsometricEmblem";
import { ReadingProgressHairline } from "@/components/marketing/EditorialMotion";

export const metadata: Metadata = createPageMetadata({
  title: "Industries We Serve",
  description:
    "Discover how Axivon Technologies builds custom software, ERP, e-commerce, and AI workflows for Education, Healthcare, Retail, Hospitality, Real Estate, and B2B SaaS.",
  path: "/industries",
  keywords: [
    "Industries We Serve",
    "Education Software Development",
    "Healthcare Portal Development",
    "Retail E-commerce Solutions",
    "Hospitality Website Development",
    "B2B SaaS Engineering",
  ],
});

const CROSS_INDUSTRY_STANDARDS = [
  {
    icon: Lock,
    title: "Security & Access Control",
    description:
      "Role-based permissions, server-side authorization, encrypted sensitive data, and clean audit logs across every sector build.",
  },
  {
    icon: ShieldCheck,
    title: "Accessibility & Compliance",
    description:
      "WCAG 2.2 AA contrast, keyboard navigation, DPDP Act 2023 privacy-first lead flows, and honest legal documentation.",
  },
  {
    icon: Layers,
    title: "Modular Scalability",
    description:
      "Clean PostgreSQL schemas, typed TypeScript APIs, and documented repository handover so your team can grow without lock-in.",
  },
];

export default function IndustriesPage() {
  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#181715]">
      <ReadingProgressHairline />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Industries", url: "/industries" },
        ]}
      />

      {/* Sector Solutions Masthead + 3x2 Matte Grid */}
      <section className="mx-auto max-w-[90rem] px-5 pt-12 pb-16 sm:px-8 sm:pt-16 sm:pb-20 lg:px-10">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
          02 · Sector Solutions — Field-Tested Workflows
        </p>

        <h1
          className="mt-4 max-w-[22ch] text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.025em] text-[#181715] sm:text-5xl lg:text-[3.75rem]"
          style={{
            fontFamily:
              'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
          }}
        >
          Software <em className="italic font-normal">built around</em> real operations.
        </h1>

        <p className="mt-4 max-w-[60ch] text-base leading-[1.68] text-[#33302B]">
          Custom platforms, role-based permissions, and unified databases engineered specifically for specialized business verticals. We solve the operational bottlenecks unique to your industry.
        </p>

        {/* 3x2 Matte Sector Grid (immediately visible, zero opacity-0 stall) */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIES_CATALOG.map((sector) => (
            <article
              key={sector.slug}
              className="group flex h-full flex-col justify-between rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6 transition-colors duration-200 hover:border-[#B8AF9F] motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
            >
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
                  {sector.index} // {sector.eyebrow}
                </p>

                <div className="mt-4 flex items-center gap-4">
                  <IndustryIsometricEmblem kind={sector.emblem} />
                  <h2 className="font-heading text-xl font-semibold leading-snug tracking-[-0.02em] text-[#181715]">
                    <Link
                      href={`/industries/${sector.slug}`}
                      className="transition-colors hover:text-[#2F4F46]"
                    >
                      {sector.title}
                    </Link>
                  </h2>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#33302B]">
                  {sector.summary}
                </p>

                <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${sector.title} capabilities`}>
                  {sector.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-md border border-[#DFDDD6] bg-[#EFECE4] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#525754]"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE5DA] pt-4 text-xs">
                <Link
                  href={`/industries/${sector.slug}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#2F4F46] transition-colors hover:text-[#181715]"
                >
                  <span>Explore Solutions</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={sector.relatedLink.href}
                  className="font-medium text-[#5C5346] underline decoration-[#D4CEC4] underline-offset-4 transition-colors hover:text-[#2F4F46]"
                >
                  {sector.relatedLink.kind === "Client Case Study" ? "Case Study" : "Live Demo"}
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Scroll Cue */}
        <div className="mt-12 flex items-center justify-center border-t border-[#DDD6C8] pt-5">
          <a
            href="#standards"
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#57534E] transition-colors hover:text-[#2F4F46]"
          >
            03 / Cross-Industry Standards — Security, Auditing &amp; Scalability ↓
          </a>
        </div>
      </section>

      {/* Cross-Industry Standards */}
      <section
        id="standards"
        aria-labelledby="standards-heading"
        className="border-t border-[#DDD6C8] bg-[#EFECE4] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <div className="mb-10 max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
              03 · Cross-Industry Standards
            </p>
            <h2
              id="standards-heading"
              className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#181715]"
            >
              Built to hold up under real operational load.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {CROSS_INDUSTRY_STANDARDS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6"
                >
                  <Icon className="h-5 w-5 text-[#2F4F46]" strokeWidth={1.85} aria-hidden="true" />
                  <h3 className="mt-4 font-heading text-lg font-semibold text-[#181715]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525754]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] px-6 py-5 sm:flex-row sm:items-center sm:px-8">
            <p className="text-sm sm:text-base text-[#181715]">
              <strong className="font-semibold">Operating in a specialized vertical?</strong>{" "}
              <span className="text-[#525754]">
                Share your workflow and get a written technical scope within 1 business day.
              </span>
            </p>
            <Link
              href="/contact#contact-form"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-[#2F4F46] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#233C35]"
            >
              <span>Discuss Your Workflow</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
