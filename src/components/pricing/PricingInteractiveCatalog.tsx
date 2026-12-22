"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { PRICING_PACKAGES, type PricingPackage } from "@/config/pricing";
import styles from "./PricingInteractiveCatalog.module.css";

type EngagementMode = "single" | "retainer";

interface RetainerCard {
  index: string;
  eyebrow: string;
  title: string;
  priceDisplay: string;
  priceCaption: string;
  cadence: string;
  bullets: string[];
  note: string;
  ctaLabel: string;
  href: string;
  highlighted?: boolean;
}

const RETAINER_PLANS: readonly RetainerCard[] = [
  {
    index: "01",
    eyebrow: "Website Care",
    title: "Maintenance & Hosting Care",
    priceDisplay: "Custom quote",
    priceCaption: "monthly or annual",
    cadence: "Post-launch continuity",
    bullets: [
      "Uptime monitoring & health checks",
      "Dependency & security patch updates",
      "Periodic database & asset backups",
      "Minor copy & layout adjustments",
      "Direct engineer ticket support",
    ],
    note: "Third-party hosting/domain billed directly",
    ctaLabel: "Request Care Quote",
    href: "/contact?service=web-development&package=maintenance#contact-form",
  },
  {
    index: "02",
    eyebrow: "Most Requested",
    title: "Growth & SEO+AEO+GEO",
    priceDisplay: "Custom quote",
    priceCaption: "monthly retainer",
    cadence: "Search & conversion iteration",
    bullets: [
      "Ongoing technical SEO & Core Web Vitals",
      "Structured Schema.org & AEO/GEO updates",
      "New landing pages & funnel testing",
      "Analytics review & monthly reporting",
      "Direct WhatsApp & call collaboration",
    ],
    note: "Ad spend & paid tools billed directly",
    ctaLabel: "Select Growth Scope",
    href: "/contact?service=seo-services&package=growth-retainer#contact-form",
    highlighted: true,
  },
  {
    index: "03",
    eyebrow: "Commerce Ops",
    title: "Storefront Operations Support",
    priceDisplay: "Custom quote",
    priceCaption: "monthly retainer",
    cadence: "Ongoing e-commerce management",
    bullets: [
      "Catalog expansion beyond base 50 items",
      "Payment gateway & webhook monitoring",
      "Checkout & invoice template updates",
      "Inventory & CRM workflow refinements",
      "Priority bug fixes & QA regression checks",
    ],
    note: "Gateway & cloud fees billed by provider",
    ctaLabel: "Discuss Storefront Care",
    href: "/contact?service=web-development&package=ecommerce-care#contact-form",
  },
  {
    index: "04",
    eyebrow: "Dedicated Squad",
    title: "Iterative Engineering Sprints",
    priceDisplay: "Custom quote",
    priceCaption: "sprint or monthly",
    cadence: "Minimum 1-month commitment",
    bullets: [
      "Feature roadmap delivery in weekly builds",
      "ERP, SaaS & API workflow expansion",
      "Applied AI & automation integrations",
      "Staging previews & code review handover",
      "100% repository & IP ownership",
    ],
    note: "Cloud, LLM & API usage billed directly",
    ctaLabel: "Discuss Sprint Scope",
    href: "/contact?service=custom-software-development&package=retainer-sprint#contact-form",
  },
];

const TIER_META: Record<
  string,
  { index: string; eyebrow: string; rateSuffix: string; ctaLabel: string }
> = {
  starter: {
    index: "01",
    eyebrow: "Basic",
    rateSuffix: "flat base",
    ctaLabel: "Get a Scoped Quote",
  },
  business: {
    index: "02",
    eyebrow: "Popular",
    rateSuffix: "starting from",
    ctaLabel: "Select Package",
  },
  growth: {
    index: "03",
    eyebrow: "Scale",
    rateSuffix: "starting from",
    ctaLabel: "Get a Scoped Quote",
  },
  custom: {
    index: "04",
    eyebrow: "Enterprise",
    rateSuffix: "by specification",
    ctaLabel: "Discuss Custom Scope",
  },
};

const TRANSPARENCY_LEDGER = [
  {
    asset: "Domain Registration",
    tiers12: "Client-owned or direct bill (Excluded)",
    tiers34: "Client-owned or direct bill (Excluded)",
    terms: "0% markup · registered in your name",
  },
  {
    asset: "Production Hosting",
    tiers12: "Included in package",
    tiers34: "Client-owned or direct bill (Excluded)",
    terms: "No vendor lock-in",
  },
  {
    asset: "Third-Party APIs / SMS / Maps",
    tiers12: "Excluded (optional add-on)",
    tiers34: "Direct client subscription",
    terms: "Pass-through provider costs",
  },
  {
    asset: "Payment Gateway & COD / Invoice",
    tiers12: "Optional add-on",
    tiers34: "Included in Tier 3 & Tier 4",
    terms: "Transaction fees billed by gateway",
  },
  {
    asset: "Revisions & Support Window",
    tiers12: "15d / 3 changes (T1) · 30d / 3 UI/UX (T2)",
    tiers34: "30d / 5 UI/UX (T3) · 45d custom (T4)",
    terms: "Begins upon live handover",
  },
  {
    asset: "Source Code & IP Ownership",
    tiers12: "100% transferred to client",
    tiers34: "100% transferred to client",
    terms: "Handover at final milestone",
  },
  {
    asset: "Applicable Taxes",
    tiers12: "Excluded from listed rates",
    tiers34: "Excluded from listed rates",
    terms: "Itemized on final invoice",
  },
] as const;

function getExclusionFooterNote(pkg: PricingPackage): string {
  if (pkg.id === "starter" || pkg.id === "business") {
    return "Domain Excluded";
  }
  return "Hosting & Domain Excluded";
}

function getTierBullets(pkg: PricingPackage): string[] {
  return pkg.features.filter(
    (item) => !/^(domain excluded|hosting & domain excluded)$/i.test(item.trim())
  );
}

export function PricingInteractiveCatalog() {
  const [mode, setMode] = useState<EngagementMode>("single");

  return (
    <>
      <section className="mx-auto max-w-[90rem] overflow-x-clip px-5 pt-12 pb-12 sm:px-8 sm:pt-16 sm:pb-16 lg:px-10">
        {/* Masthead */}
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
          01 · Transparent Rate Sheet — No Hidden Fees, Full Source Ownership
        </p>

        <h1
          className="mt-4 max-w-3xl text-[2.45rem] font-semibold leading-[1.06] tracking-[-0.025em] text-[#181715] sm:text-5xl lg:text-[3.5rem]"
          style={{
            fontFamily:
              'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
          }}
        >
          Transparent engineering pricing.
        </h1>

        <p className="mt-4 max-w-[60ch] text-base leading-[1.68] text-[#33302B]">
          Clear tiers, guaranteed deliverables, and full IP ownership. We price by scope,
          not guesswork — with direct engineer collaboration and honest milestone terms.
        </p>

        {/* Engagement Mode Toggle */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Choose pricing engagement model"
            className="inline-flex rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] p-1"
          >
            <button
              type="button"
              aria-pressed={mode === "single"}
              onClick={() => setMode("single")}
              className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-1 ${
                mode === "single"
                  ? "bg-[#2F4F46] text-[#F7F6F2]"
                  : "text-[#33302B] hover:bg-[#EFECE4]"
              }`}
            >
              Single Engagement
            </button>
            <button
              type="button"
              aria-pressed={mode === "retainer"}
              onClick={() => setMode("retainer")}
              className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-1 ${
                mode === "retainer"
                  ? "bg-[#2F4F46] text-[#F7F6F2]"
                  : "text-[#33302B] hover:bg-[#EFECE4]"
              }`}
            >
              Retainer &amp; Support
            </button>
          </div>

          <p aria-live="polite" className="font-mono text-[11px] text-[#525754]">
            {mode === "single"
              ? "4 approved project tiers · Fixed, starting-from & quote-based"
              : "Ongoing support & sprint scopes · Quoted to fit your team"}
          </p>
        </div>

        {/* 4-Column Pricing Cards Grid */}
        {mode === "single" ? (
          <div
            key="single"
            id="packages"
            className={`${styles.gridEnter} mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4`}
          >
            {PRICING_PACKAGES.map((pkg) => {
              const meta = TIER_META[pkg.id] ?? {
                index: "00",
                eyebrow: pkg.tierLabel || "Tier",
                rateSuffix: "starting from",
                ctaLabel: "Get a Scoped Quote",
              };
              const isHighlighted = Boolean(pkg.popular);
              const bullets = getTierBullets(pkg);
              const footerExclusion = getExclusionFooterNote(pkg);

              return (
                <article
                  key={pkg.id}
                  className={`relative flex h-full flex-col justify-between rounded-xl bg-[#FFFFFF] p-6 transition-colors duration-200 motion-safe:transition-transform motion-safe:hover:-translate-y-0.5 ${
                    isHighlighted
                      ? "border-2 border-[#2F4F46]"
                      : "border border-[#DDD6C8] hover:border-[#B8AF9F]"
                  }`}
                >
                  {/* Subtle top highlight badge on Tier 2 (matte copper, zero glow) */}
                  {isHighlighted && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#7D4A2F] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.09em] text-[#FFFFFF]">
                      Most Selected // Recommended
                    </span>
                  )}

                  <div>
                    <p
                      className={`font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
                        isHighlighted ? "text-[#2F4F46]" : "text-[#7D4A2F]"
                      }`}
                    >
                      {meta.index} / {meta.eyebrow}
                    </p>

                    <h2 className="mt-2 font-heading text-xl font-semibold tracking-[-0.02em] text-[#181715]">
                      {pkg.name}
                    </h2>

                    <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="font-heading text-3xl font-bold tracking-[-0.03em] text-[#181715]">
                        {pkg.priceDisplay}
                      </span>
                      <span className="text-xs font-medium text-[#525754]">
                        {meta.rateSuffix}
                      </span>
                    </div>

                    <p className="mt-1.5 font-mono text-[11px] font-medium text-[#2F4F46]">
                      {pkg.inclusions.deliveryTime} Delivery
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-[#EAE5DA] pt-4 text-xs leading-relaxed text-[#33302B]">
                      {bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-2">
                          <CheckCircle2
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                              isHighlighted ? "text-[#2F4F46]" : "text-[#7D4A2F]"
                            }`}
                            aria-hidden="true"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4">
                    <p className="mb-3 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#525754]">
                      {footerExclusion}
                    </p>
                    <Link
                      href={`/contact?service=${pkg.serviceSlug}&package=${pkg.packageSlug}#contact-form`}
                      className={`inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF] ${
                        isHighlighted
                          ? "border-[#2F4F46] bg-[#2F4F46] text-[#F7F6F2] hover:bg-[#243E37]"
                          : "border-[#DDD6C8] bg-[#EFECE4] text-[#181715] hover:border-[#2F4F46] hover:bg-[#E7E2D6]"
                      }`}
                    >
                      <span>{meta.ctaLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div
            key="retainer"
            id="packages"
            className={`${styles.gridEnter} mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4`}
          >
            {RETAINER_PLANS.map((plan) => (
              <article
                key={plan.index}
                className={`relative flex h-full flex-col justify-between rounded-xl bg-[#FFFFFF] p-6 transition-colors duration-200 motion-safe:transition-transform motion-safe:hover:-translate-y-0.5 ${
                  plan.highlighted
                    ? "border-2 border-[#2F4F46]"
                    : "border border-[#DDD6C8] hover:border-[#B8AF9F]"
                }`}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#7D4A2F] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.09em] text-[#FFFFFF]">
                    Most Selected // Ongoing
                  </span>
                )}

                <div>
                  <p
                    className={`font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
                      plan.highlighted ? "text-[#2F4F46]" : "text-[#7D4A2F]"
                    }`}
                  >
                    {plan.index} / {plan.eyebrow}
                  </p>

                  <h2 className="mt-2 font-heading text-xl font-semibold tracking-[-0.02em] text-[#181715]">
                    {plan.title}
                  </h2>

                  <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="font-heading text-2xl font-bold tracking-[-0.025em] text-[#181715]">
                      {plan.priceDisplay}
                    </span>
                    <span className="text-xs font-medium text-[#525754]">
                      {plan.priceCaption}
                    </span>
                  </div>

                  <p className="mt-1.5 font-mono text-[11px] font-medium text-[#2F4F46]">
                    {plan.cadence}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-[#EAE5DA] pt-4 text-xs leading-relaxed text-[#33302B]">
                    {plan.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2">
                        <CheckCircle2
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            plan.highlighted ? "text-[#2F4F46]" : "text-[#7D4A2F]"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4">
                  <p className="mb-3 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#525754]">
                    {plan.note}
                  </p>
                  <Link
                    href={plan.href}
                    className={`inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF] ${
                      plan.highlighted
                        ? "border-[#2F4F46] bg-[#2F4F46] text-[#F7F6F2] hover:bg-[#243E37]"
                        : "border-[#DDD6C8] bg-[#EFECE4] text-[#181715] hover:border-[#2F4F46] hover:bg-[#E7E2D6]"
                    }`}
                  >
                    <span>{plan.ctaLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Centered Section Cue matching mockup */}
        <div className="mt-12 flex justify-center">
          <a
            href="#ledger"
            className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#525754] transition-colors hover:text-[#181715] focus-visible:outline-none focus-visible:underline"
          >
            <span>02 / Exclusions &amp; Transparency Ledger</span>
            <ArrowDown className="h-3.5 w-3.5 text-[#7D4A2F]" aria-hidden="true" />
          </a>
        </div>

        {/* Clean Exclusions & Milestone Ledger (stacked cards on mobile, table on sm+) */}
        <div
          id="ledger"
          className="mt-5 w-full min-w-0 max-w-full rounded-xl border border-[#DDD6C8] bg-[#FFFFFF]"
          role="region"
          aria-label="Exclusions and milestone transparency ledger"
        >
          {/* Mobile stacked view (zero horizontal scroll) */}
          <dl className="divide-y divide-[#EAE5DA] sm:hidden">
            {TRANSPARENCY_LEDGER.map((row) => (
              <div key={row.asset} className="space-y-1.5 p-4 text-xs">
                <dt className="font-semibold text-[#181715]">{row.asset}</dt>
                <dd className="flex justify-between gap-3 text-[#33302B]">
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#525754]">
                    T1–T2
                  </span>
                  <span className="text-right">{row.tiers12}</span>
                </dd>
                <dd className="flex justify-between gap-3 text-[#33302B]">
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#525754]">
                    T3–T4
                  </span>
                  <span className="text-right">{row.tiers34}</span>
                </dd>
                <dd className="flex justify-between gap-3 text-[#525754]">
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em]">
                    Terms
                  </span>
                  <span className="text-right">{row.terms}</span>
                </dd>
              </div>
            ))}
          </dl>

          {/* Desktop/Tablet ledger table */}
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-[13px]">
              <caption className="sr-only">
                Axivon Technologies exclusions, direct pass-through costs, and milestone ownership terms across all four tiers.
              </caption>
              <thead>
                <tr className="border-b border-[#DDD6C8] bg-[#EFECE4]">
                  <th
                    scope="col"
                    className="px-5 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#181715]"
                  >
                    Service / Asset
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#181715]"
                  >
                    Starter &amp; Business
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#181715]"
                  >
                    E-Commerce &amp; SaaS
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#181715]"
                  >
                    Milestone Terms
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE5DA]">
                {TRANSPARENCY_LEDGER.map((row) => (
                  <tr key={row.asset} className="transition-colors hover:bg-[#FAF8F4]">
                    <th
                      scope="row"
                      className="px-5 py-3 font-semibold text-[#181715]"
                    >
                      {row.asset}
                    </th>
                    <td className="px-5 py-3 text-[#33302B]">{row.tiers12}</td>
                    <td className="px-5 py-3 text-[#33302B]">{row.tiers34}</td>
                    <td className="px-5 py-3 text-[#525754]">{row.terms}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
