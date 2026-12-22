import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Code2, Cpu, ShieldCheck } from "lucide-react";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createPageMetadata } from "@/lib/seo/metadata";
import { getAboutPageContent, DEFAULT_ABOUT_CONTENT } from "@/lib/content/content-db";
import { COMPANY } from "@/lib/company";
import { SITE_FACTS } from "@/config/siteFacts";
import StudioOperations3D from "@/components/about/StudioOperations3D";
import { InkMaskReveal, ReadingProgressHairline } from "@/components/marketing/EditorialMotion";
import { SafeEditorialImage } from "@/components/marketing/SafeEditorialImage";

export const metadata: Metadata = createPageMetadata({
  title: "About Axivon Technologies | Website & Software Development Company",
  description:
    "Learn about Axivon Technologies, founded by Vikash Kumar and P. Rokhiya Khanam. Remote-first web development, mobile apps, AI solutions, UI/UX design, and custom software.",
  path: "/about",
  absoluteTitle: true,
});

const COMPANY_LEDGER = [
  {
    num: "01",
    label: "REMOTE-FIRST DELIVERY",
    value: "Pan-India & Global",
    note: "Synchronous engineering collaboration",
  },
  {
    num: "02",
    label: "DIRECT ENGINEER ACCESS",
    value: "Zero Middlemen",
    note: "Direct WhatsApp, GitHub & call access",
  },
  {
    num: "03",
    label: "FULL SOURCE OWNERSHIP",
    value: "100% IP Transfer",
    note: "All repositories, licenses & assets",
  },
  {
    num: "04",
    label: "TRANSPARENT MILESTONES",
    value: "Scoped Pricing",
    note: "Clear deliverables, zero hidden costs",
  },
];

const STACK_COLUMNS = [
  { heading: "Frontend", items: ["Next.js", "React", "TypeScript", "Tailwind CSS"] },
  { heading: "Backend", items: ["Node.js", "Python", "Express", "REST & APIs"] },
  { heading: "Database", items: ["PostgreSQL", "Prisma ORM", "Firebase", "Redis"] },
  { heading: "Cloud & AI", items: ["Cloudflare / Vercel", "Docker", "LLM Automation", "IoT Telemetry"] },
];

export default async function AboutPage() {
  const content = (await getAboutPageContent()) || DEFAULT_ABOUT_CONTENT;
  const founder = content.founder || DEFAULT_ABOUT_CONTENT.founder;
  const values =
    content.values && content.values.length > 0 ? content.values : DEFAULT_ABOUT_CONTENT.values;
  const milestones =
    content.milestones && content.milestones.length > 0
      ? content.milestones
      : DEFAULT_ABOUT_CONTENT.milestones;

  return (
    <div className="bg-[#F6F3EC] text-[#181715] selection:bg-[#2F4F46] selection:text-white min-h-screen">
      <ReadingProgressHairline />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "About", url: "/about" },
        ]}
      />

      {/* 01 — EDITORIAL HERO + MATTE 3D STUDIO OPERATIONS DIAGRAM */}
      <section className="border-b border-[#DDD6C8] bg-[#F6F3EC]">
        <div className="mx-auto max-w-[90rem] px-5 pt-10 pb-12 sm:px-8 sm:pt-14 sm:pb-16 lg:px-10 lg:pt-16 lg:pb-18">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
            {/* Left Copy Column */}
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                01 · About Axivon — Our Mission &amp; Operating Model
              </p>

              <h1
                className="mt-4 max-w-[14ch] text-[2.6rem] font-semibold leading-[1.03] tracking-[-0.025em] text-[#181715] sm:text-5xl lg:text-[3.75rem]"
                style={{
                  fontFamily:
                    'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                }}
              >
                Engineering with clarity and ownership.
              </h1>

              <p className="mt-5 max-w-[52ch] text-base leading-[1.68] text-[#33302B]">
                We founded {COMPANY.brandName} to replace agency guesswork with direct technical partnership. We build production-ready systems with full intellectual property transfer, zero middleman friction, and auditable engineering craft.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/contact#contact-form"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#2F4F46] px-6 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#233C35]"
                >
                  <span>Talk to the Team</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/portfolio"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[#CFC8BB] bg-[#EFECE4] px-5 py-2.5 text-sm font-semibold text-[#181715] transition-colors hover:border-[#2F4F46] hover:text-[#2F4F46]"
                >
                  View Case Studies
                </Link>
                <a
                  href="#manifesto"
                  className="px-2 py-2 text-sm font-medium text-[#181715] underline decoration-[#C5BEB1] underline-offset-4 transition-colors hover:text-[#2F4F46] hover:decoration-[#2F4F46]"
                >
                  Read Our Manifesto
                </a>
              </div>
            </div>

            {/* Right Interactive Matte 3D Studio Operations Diagram */}
            <div className="lg:col-span-7">
              <StudioOperations3D />
            </div>
          </div>
        </div>

        {/* 4-Column Company Facts Ledger */}
        <div className="border-t border-[#DDD6C8] bg-[#EFECE4]">
          <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
            <dl
              aria-label="Company operating facts"
              className="grid grid-cols-2 divide-y divide-[#DDD6C8] sm:grid-cols-4 sm:divide-y-0 sm:divide-x"
            >
              {COMPANY_LEDGER.map((item, idx) => (
                <div
                  key={item.num}
                  className={`py-6 ${idx > 0 ? "sm:pl-7" : ""} sm:pr-6`}
                >
                  <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
                    {item.num} / {item.label}
                  </dt>
                  <dd className="mt-1.5 font-heading text-xl font-semibold tracking-[-0.025em] text-[#181715] sm:text-2xl">
                    {item.value}
                  </dd>
                  <dd className="mt-0.5 text-xs text-[#57534E]">{item.note}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Scroll Cue */}
        <div className="flex items-center justify-center border-t border-[#DDD6C8] bg-[#F6F3EC] py-3">
          <a
            href="#story"
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#57534E] transition-colors hover:text-[#2F4F46]"
          >
            02 / Studio Story &amp; Timeline ↓
          </a>
        </div>
      </section>

      {/* 02 — STUDIO STORY & TIMELINE */}
      <section
        id="story"
        aria-labelledby="story-heading"
        className="border-b border-[#DDD6C8] bg-[#F6F3EC] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <div className="mb-10 flex flex-col gap-4 border-b border-[#DDD6C8] pb-7 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                02 · Studio Story &amp; Timeline
              </p>
              <InkMaskReveal>
                <h2
                  id="story-heading"
                  className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#181715] sm:text-4xl"
                >
                  Built step by step, with real deployments.
                </h2>
              </InkMaskReveal>
            </div>
            <p className="max-w-[46ch] text-sm leading-relaxed text-[#57534E]">
              {SITE_FACTS.projects.display} verified portfolio entries ({SITE_FACTS.projects.clientCount} client, 1 internal platform, 2 IoT prototypes) across {SITE_FACTS.services.display} core service areas.
            </p>
          </div>

          <ol className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {milestones.map((m, idx) => (
              <li key={`${m.year}-${idx}`}>
                <InkMaskReveal delay={Math.min(idx * 0.06, 0.18)} yOffset={14} className="h-full">
                  <article className="flex h-full flex-col justify-between rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6 sm:p-7">
                    <div>
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F] tabular-nums">
                        {String(idx + 1).padStart(2, "0")} / {m.year} — {m.title}
                      </p>
                      <h3 className="mt-3 font-heading text-lg font-semibold tracking-[-0.02em] text-[#181715]">
                        {m.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#33302B]">
                        {m.description}
                      </p>
                    </div>
                  </article>
                </InkMaskReveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 03 — MANIFESTO, MISSION & OPERATING MODEL */}
      <section
        id="manifesto"
        className="border-b border-[#DDD6C8] bg-[#EFECE4] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                03 · Our Manifesto
              </p>
              <h2 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#181715]">
                Clarity beats agency theater.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                {COMPANY.operatingModel.serviceAreaHeadline} · Consultations and delivery are online with no public walk-in storefront.
              </p>
            </div>

            <div className="lg:col-span-8 space-y-8">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2F4F46]">
                    Our Mission
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#33302B]">
                    {content.mission ||
                      "Help startups and growing businesses ship dependable web, software, mobile, and AI systems with transparent scope and direct engineering accountability."}
                  </p>
                </div>
                <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2F4F46]">
                    Our Vision
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#33302B]">
                    {content.vision ||
                      "Make clean, maintainable, well-architected digital infrastructure accessible without bloated agency layers or opaque lock-in contracts."}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 border-t border-[#DDD6C8] pt-8 sm:grid-cols-2">
                {values.map((val, idx) => (
                  <InkMaskReveal key={val.title || idx} delay={Math.min(idx * 0.04, 0.16)} yOffset={12}>
                    <div className="flex gap-4">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#CFC8BB] bg-[#FFFFFF] font-mono text-xs font-semibold text-[#2F4F46]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3 className="font-heading text-base font-semibold text-[#181715]">
                          {val.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                          {val.description}
                        </p>
                      </div>
                    </div>
                  </InkMaskReveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 — CAPABILITIES & STACK */}
      <section className="border-b border-[#DDD6C8] bg-[#F6F3EC] py-16 sm:py-24">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <div className="mb-12 max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
              04 · Capabilities &amp; Stack
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#181715] sm:text-4xl">
              Modern engineering fundamentals, chosen for longevity.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 border-b border-[#DDD6C8] pb-14 md:grid-cols-3">
            {[
              {
                icon: Code2,
                title: "Digital Products & Apps",
                text: "Full-cycle web applications, SaaS platforms, and cross-platform mobile apps engineered for speed and clarity.",
              },
              {
                icon: Cpu,
                title: "AI & Workflow Automation",
                text: "Practical LLM integrations, retrieval pipelines, and lead/operations automation wired into real tools.",
              },
              {
                icon: ShieldCheck,
                title: "Custom Software & ERP",
                text: "Role-based portals, CRMs, billing flows, and structured databases tailored to your actual operating model.",
              },
            ].map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.title} className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6">
                  <Icon className="h-5 w-5 text-[#2F4F46]" strokeWidth={1.85} aria-hidden="true" />
                  <h3 className="mt-4 font-heading text-lg font-semibold text-[#181715]">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#57534E]">{cap.text}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 grid grid-cols-2 gap-8 md:grid-cols-4">
            {STACK_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className="border-b border-[#DDD6C8] pb-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#181715]">
                  {col.heading}
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-[#57534E]">
                  {col.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05 — LEADERSHIP */}
      <section id="leadership" className="border-b border-[#DDD6C8] bg-[#EFECE4] py-16 sm:py-24">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <div className="mb-12 max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
              05 · Leadership
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#181715] sm:text-4xl">
              The people behind {COMPANY.brandName}.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <article className="flex flex-col gap-6 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6 sm:flex-row sm:items-start">
              <div className="relative h-44 w-36 shrink-0 overflow-hidden rounded-lg border border-[#DDD6C8] bg-[#EFECE4]">
                <SafeEditorialImage
                  src={founder.image || COMPANY.founders[0].image}
                  alt={`${founder.name || COMPANY.founders[0].name}, ${founder.role || COMPANY.founders[0].role}`}
                  width={288}
                  height={352}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div>
                <h3 className="font-heading text-xl font-semibold text-[#181715]">
                  {founder.name || COMPANY.founders[0].name}
                </h3>
                <p className="mt-0.5 font-mono text-xs font-medium text-[#2F4F46]">
                  {founder.role || COMPANY.founders[0].role}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#33302B]">
                  {founder.bio || "Strategic direction, software architecture, and applied AI systems."}
                </p>
                {founder.quote && (
                  <p className="mt-3 border-l-2 border-[#9A5B3A] pl-3 text-xs italic leading-relaxed text-[#57534E]">
                    &ldquo;{founder.quote}&rdquo;
                  </p>
                )}
              </div>
            </article>

            <article className="flex flex-col gap-6 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6 sm:flex-row sm:items-start">
              <div className="relative h-44 w-36 shrink-0 overflow-hidden rounded-lg border border-[#DDD6C8] bg-[#EFECE4]">
                <SafeEditorialImage
                  src="/assets/images/team/rokhiya-khanam-cofounder.jpg"
                  alt="P. Rokhiya Khanam, Co-Founder of Axivon Technologies"
                  width={288}
                  height={352}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div>
                <h3 className="font-heading text-xl font-semibold text-[#181715]">
                  P. Rokhiya Khanam
                </h3>
                <p className="mt-0.5 font-mono text-xs font-medium text-[#2F4F46]">
                  Co-Founder
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#33302B]">
                  Operational excellence, client experience, and sustainable business growth.
                </p>
                <p className="mt-3 border-l-2 border-[#9A5B3A] pl-3 text-xs italic leading-relaxed text-[#57534E]">
                  &ldquo;Ensuring every client engagement achieves real business results and clear execution.&rdquo;
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 06 — FAQ */}
      <section className="border-b border-[#DDD6C8] bg-[#F6F3EC] py-16 sm:py-24">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                06 · Questions
              </p>
              <h2 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#181715]">
                Frequently asked.
              </h2>
            </div>

            <div className="divide-y divide-[#DDD6C8] border-y border-[#DDD6C8] lg:col-span-8">
              {[
                {
                  q: "What types of businesses do you work with?",
                  a: "We partner with startups, SMEs, and institutions across education, healthcare, retail, hospitality, real estate, and SaaS that need dependable, maintainable software.",
                },
                {
                  q: "Do we get full source code ownership?",
                  a: "Yes. Every completed engagement includes full repository handover, documentation, and IP transfer under our written scope agreement.",
                },
                {
                  q: "How does a typical project start?",
                  a: "Share your goals via our contact form or WhatsApp. Within 1 business day, we reply with a written scope, architecture notes, exclusions, and realistic timeline.",
                },
              ].map((item) => (
                <details
                  key={item.q}
                  className="group [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer items-center justify-between py-5 text-base font-semibold text-[#181715] transition-colors hover:text-[#2F4F46] sm:text-lg">
                    <span>{item.q}</span>
                    <ChevronDown
                      className="h-5 w-5 shrink-0 text-[#57534E] transition-transform duration-200 group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="max-w-[65ch] pb-5 pr-8 text-sm leading-relaxed text-[#33302B]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 07 — QUIET CLOSING CTA */}
      <section className="bg-[#2F4F46] py-16 text-[#F6F3EC] sm:py-24">
        <div className="mx-auto max-w-[90rem] px-5 text-center sm:px-8 lg:px-10">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D7E3DE]">
            Direct Contact · {COMPANY.contact.email} · {COMPANY.contact.phoneDisplay}
          </p>
          <h2
            className="mx-auto mt-3 max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.02em] sm:text-5xl"
            style={{
              fontFamily:
                'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
            }}
          >
            Have a problem worth solving? Let&apos;s talk about what you&apos;re building.
          </h2>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/contact#contact-form"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#FFFFFF] px-7 py-3 text-sm font-semibold text-[#181715] transition-colors hover:bg-[#EFECE4]"
            >
              <span>Start a Conversation</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex min-h-[48px] items-center rounded-lg border border-[#6E8F84] px-6 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#233C35]"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
