"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Check, Copy, Printer } from "lucide-react";
import styles from "./ScopeEstimatorWorkbench.module.css";

type ProjectKind = "website" | "erp" | "mobile" | "ai";

interface ProjectKindConfig {
  id: ProjectKind;
  label: string;
  serviceSlug: string;
  baseInr: number;
  perModuleInr: number;
  defaultModules: number;
  minModules: number;
  maxModules: number;
  moduleUnit: string;
  defaultWeeks: number;
  supportDays: number;
}

interface CapabilityOption {
  id: string;
  label: string;
  costInr: number;
  defaultChecked: boolean;
}

const PROJECT_KINDS: readonly ProjectKindConfig[] = [
  {
    id: "website",
    label: "Website / SaaS",
    serviceSlug: "web-development",
    baseInr: 7999,
    perModuleInr: 1000,
    defaultModules: 10,
    minModules: 1,
    maxModules: 25,
    moduleUnit: "Pages",
    defaultWeeks: 4,
    supportDays: 30,
  },
  {
    id: "erp",
    label: "Custom ERP",
    serviceSlug: "custom-software-development",
    baseInr: 50000,
    perModuleInr: 3500,
    defaultModules: 8,
    minModules: 4,
    maxModules: 24,
    moduleUnit: "Modules",
    defaultWeeks: 12,
    supportDays: 45,
  },
  {
    id: "mobile",
    label: "Mobile App",
    serviceSlug: "mobile-app-development",
    baseInr: 35000,
    perModuleInr: 2500,
    defaultModules: 8,
    minModules: 4,
    maxModules: 20,
    moduleUnit: "Screens",
    defaultWeeks: 8,
    supportDays: 30,
  },
  {
    id: "ai",
    label: "AI Automation",
    serviceSlug: "ai-solutions",
    baseInr: 15000,
    perModuleInr: 2000,
    defaultModules: 5,
    minModules: 2,
    maxModules: 15,
    moduleUnit: "Workflows",
    defaultWeeks: 4,
    supportDays: 30,
  },
];

const CAPABILITIES: readonly CapabilityOption[] = [
  {
    id: "cms",
    label: "Custom CMS & Content Editor",
    costInr: 3500,
    defaultChecked: true,
  },
  {
    id: "payments",
    label: "Payment Gateway Integration",
    costInr: 4500,
    defaultChecked: false,
  },
  {
    id: "auth",
    label: "User Auth & Role-Based Access",
    costInr: 3000,
    defaultChecked: true,
  },
  {
    id: "api",
    label: "Third-Party API & CRM Sync",
    costInr: 4000,
    defaultChecked: false,
  },
  {
    id: "responsive",
    label: "Multi-Device Responsive Design",
    costInr: 0,
    defaultChecked: true,
  },
  {
    id: "seo",
    label: "SEO + AEO + GEO Setup",
    costInr: 2500,
    defaultChecked: true,
  },
];

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function getUrgencyLabel(weeks: number): string {
  if (weeks <= 2) return "Expedited delivery (1–2 weeks)";
  if (weeks <= 8) return "Standard delivery (3–8 weeks)";
  return "Phased roadmap (9–16 weeks)";
}

function GuideIcon({ kind }: { kind: "brief" | "ai" | "stack" }) {
  if (kind === "brief") {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-12 w-12 shrink-0">
        <rect x="6" y="10" width="36" height="30" rx="5" fill="#EFECE4" stroke="#DDD6C8" />
        <path d="M12 15 L24 18 L24 35 L12 32 Z" fill="#FFFFFF" stroke="#B8AF9F" />
        <path d="M36 15 L24 18 L24 35 L36 32 Z" fill="#FBF9F4" stroke="#B8AF9F" />
        <line x1="15" y1="21" x2="21" y2="23" stroke="#7D4A2F" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="15" y1="26" x2="21" y2="28" stroke="#525754" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="27" y1="23" x2="33" y2="21" stroke="#2F4F46" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="27" y1="28" x2="33" y2="26" stroke="#525754" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "ai") {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-12 w-12 shrink-0">
        <rect x="9" y="8" width="30" height="34" rx="4" fill="#FFFFFF" stroke="#B8AF9F" />
        <rect x="17" y="5" width="14" height="6" rx="2" fill="#2F4F46" />
        <circle cx="16" cy="19" r="2" fill="#2F4F46" />
        <line x1="21" y1="19" x2="33" y2="19" stroke="#525754" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="16" cy="26" r="2" fill="#9A5B3A" />
        <line x1="21" y1="26" x2="33" y2="26" stroke="#525754" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="16" cy="33" r="2" fill="#2F4F46" />
        <line x1="21" y1="33" x2="30" y2="33" stroke="#525754" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-12 w-12 shrink-0">
      <rect x="10" y="9" width="28" height="9" rx="2.5" fill="#2F4F46" />
      <rect x="10" y="20" width="28" height="9" rx="2.5" fill="#46685E" />
      <rect x="10" y="31" width="28" height="9" rx="2.5" fill="#EFECE4" stroke="#B8AF9F" />
      <circle cx="16" cy="13.5" r="1.8" fill="#9A5B3A" />
      <circle cx="16" cy="24.5" r="1.8" fill="#EFECE4" />
      <circle cx="16" cy="35.5" r="1.8" fill="#2F4F46" />
      <line x1="22" y1="13.5" x2="32" y2="13.5" stroke="#EFECE4" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="22" y1="24.5" x2="32" y2="24.5" stroke="#EFECE4" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="22" y1="35.5" x2="32" y2="35.5" stroke="#525754" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function ScopeEstimatorWorkbench() {
  const [kindId, setKindId] = useState<ProjectKind>("website");
  const [modules, setModules] = useState<number>(10);
  const [weeks, setWeeks] = useState<number>(4);
  const [selectedCaps, setSelectedCaps] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CAPABILITIES.map((c) => [c.id, c.defaultChecked]))
  );
  const [copiedBrief, setCopiedBrief] = useState(false);

  const kind = useMemo(
    () => PROJECT_KINDS.find((k) => k.id === kindId) ?? PROJECT_KINDS[0],
    [kindId]
  );

  const handleSelectKind = (next: ProjectKindConfig) => {
    setKindId(next.id);
    setModules(next.defaultModules);
    setWeeks(next.defaultWeeks);
    setCopiedBrief(false);
  };

  const toggleCapability = (id: string) => {
    setSelectedCaps((prev) => ({ ...prev, [id]: !prev[id] }));
    setCopiedBrief(false);
  };

  const estimate = useMemo(() => {
    const extraModules = Math.max(0, modules - kind.minModules);
    const coreCost = kind.baseInr + extraModules * kind.perModuleInr;

    const lineItems: { label: string; amount: number }[] = [
      { label: `Core Development (${modules} ${kind.moduleUnit})`, amount: coreCost },
    ];

    let capTotal = 0;
    for (const cap of CAPABILITIES) {
      if (selectedCaps[cap.id] && cap.costInr > 0) {
        lineItems.push({ label: cap.label, amount: cap.costInr });
        capTotal += cap.costInr;
      }
    }

    const subtotal = coreCost + capTotal;
    const rushMultiplier = weeks <= 2 ? 1.15 : 1;
    if (rushMultiplier > 1) {
      lineItems.push({
        label: "Expedited Delivery Allowance (+15%)",
        amount: Math.round(subtotal * 0.15),
      });
    }

    const totalLow = Math.round((subtotal * rushMultiplier) / 500) * 500;
    const totalHigh = Math.round((totalLow * 1.25) / 500) * 500;

    return {
      lineItems,
      totalLow,
      totalHigh,
    };
  }, [kind, modules, selectedCaps, weeks]);

  const modulePct = ((modules - kind.minModules) / (kind.maxModules - kind.minModules)) * 100;
  const weekPct = ((weeks - 1) / (16 - 1)) * 100;

  const briefText = useMemo(() => {
    const capNames = CAPABILITIES.filter((c) => selectedCaps[c.id]).map((c) => c.label);
    return [
      `Axivon Technologies — Indicative Project Brief`,
      `Project Type: ${kind.label}`,
      `Estimated Scope: ${modules} ${kind.moduleUnit}`,
      `Target Timeline: ${weeks} weeks (${getUrgencyLabel(weeks)})`,
      `Selected Capabilities: ${capNames.join(", ") || "Base scope only"}`,
      `Indicative Range: ${formatInr(estimate.totalLow)} – ${formatInr(estimate.totalHigh)} (excl. taxes, domain & third-party fees)`,
    ].join("\n");
  }, [estimate.totalHigh, estimate.totalLow, kind.label, kind.moduleUnit, modules, selectedCaps, weeks]);

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(briefText);
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2600);
    } catch {
      setCopiedBrief(false);
    }
  };

  return (
    <section className="mx-auto max-w-[90rem] px-5 pt-12 pb-16 sm:px-8 sm:pt-16 lg:px-10">
      {/* Masthead */}
      <header className="max-w-3xl">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
          01 · Free Utilities &amp; Guides for Growing Businesses
        </p>

        <h1
          className="mt-4 text-[2.55rem] font-semibold leading-[1.04] tracking-[-0.025em] text-[#181715] sm:text-5xl lg:text-[3.5rem]"
          style={{
            fontFamily:
              'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
          }}
        >
          Practical tools &amp; readiness guides.
        </h1>

        <p className="mt-4 max-w-[60ch] text-base leading-[1.68] text-[#33302B]">
          Estimate your development budget, audit your automation readiness, and explore
          verified engineering frameworks — anchored to our transparent project tiers.
        </p>
      </header>

      {/* Split Matte Workbench */}
      <div className="mt-10 overflow-hidden rounded-xl border border-[#DDD6C8] bg-[#FFFFFF]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: Interactive Parameters */}
          <div className="border-b border-[#DFDDD6] p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-b-0">
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#525754]">
                01 / Project Parameters
              </p>
              <span className="rounded bg-[#7D4A2F] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#FFFFFF]">
                Live Calc
              </span>
            </div>

            {/* Project Type Segmented Buttons */}
            <div className="mt-6">
              <span
                id="estimator-project-type-label"
                className="block text-xs font-semibold text-[#181715]"
              >
                Project Type
              </span>
              <div
                role="group"
                aria-labelledby="estimator-project-type-label"
                className="mt-2 grid grid-cols-2 gap-1.5 rounded-lg border border-[#DDD6C8] bg-[#F6F3EC] p-1 sm:grid-cols-4"
              >
                {PROJECT_KINDS.map((item) => {
                  const active = item.id === kind.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectKind(item)}
                      className={`min-h-[36px] rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] ${
                        active
                          ? "bg-[#2F4F46] text-[#F7F6F2]"
                          : "text-[#33302B] hover:bg-[#EFECE4]"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Estimated Pages / Modules Slider */}
            <div className="mt-6">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="estimator-modules-slider"
                  className="text-xs font-semibold text-[#181715]"
                >
                  Estimated {kind.moduleUnit}
                </label>
                <span className="rounded bg-[#7D4A2F] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FFFFFF]">
                  {modules} {kind.moduleUnit}
                </span>
              </div>
              <input
                id="estimator-modules-slider"
                type="range"
                min={kind.minModules}
                max={kind.maxModules}
                value={modules}
                onChange={(e) => setModules(Number(e.target.value))}
                className={`${styles.rangeInput} mt-3`}
                style={{
                  background: `linear-gradient(to right, #2F4F46 0%, #2F4F46 ${modulePct}%, #DFD8CB ${modulePct}%, #DFD8CB 100%)`,
                }}
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-[#525754]">
                <span>
                  {kind.minModules} {kind.moduleUnit}
                </span>
                <span>
                  {kind.maxModules} {kind.moduleUnit}
                </span>
              </div>
            </div>

            {/* Timeline Urgency Slider */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="estimator-weeks-slider"
                  className="text-xs font-semibold text-[#181715]"
                >
                  Timeline Urgency
                </label>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#7D4A2F] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FFFFFF]">
                    {weeks} {weeks === 1 ? "Week" : "Weeks"}
                  </span>
                  <span className="font-mono text-[10px] text-[#525754]">
                    {getUrgencyLabel(weeks)}
                  </span>
                </div>
              </div>
              <input
                id="estimator-weeks-slider"
                type="range"
                min={1}
                max={16}
                value={weeks}
                onChange={(e) => setWeeks(Number(e.target.value))}
                className={`${styles.rangeInput} mt-3`}
                style={{
                  background: `linear-gradient(to right, #2F4F46 0%, #2F4F46 ${weekPct}%, #DFD8CB ${weekPct}%, #DFD8CB 100%)`,
                }}
              />
            </div>

            {/* Capabilities Checkbox Grid */}
            <fieldset className="mt-6">
              <legend className="text-xs font-semibold text-[#181715]">
                Key Requirements &amp; Capabilities
              </legend>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {CAPABILITIES.map((cap) => {
                  const checked = Boolean(selectedCaps[cap.id]);
                  return (
                    <label
                      key={cap.id}
                      className="flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-1 text-xs text-[#33302B] transition-colors hover:text-[#181715]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCapability(cap.id)}
                        className="h-4 w-4 rounded border-[#C8C0B2] accent-[#2F4F46] focus-visible:ring-2 focus-visible:ring-[#2F4F46]"
                      />
                      <span>{cap.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3 print:hidden">
              <button
                type="button"
                onClick={handleCopyBrief}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-5 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2"
              >
                {copiedBrief ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Scoped Brief Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Scoped Brief</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#181715] transition-colors hover:border-[#2F4F46]"
              >
                <Printer className="h-3.5 w-3.5 text-[#525754]" aria-hidden="true" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>

          {/* Right Panel: Live Estimation Summary Ledger */}
          <div className="flex flex-col justify-between bg-[#FAF8F4] p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#525754]">
                  02 / Live Estimation Summary
                </p>
                <span className="rounded-md border border-[#DDD6C8] bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-[10px] text-[#525754]">
                  Indicative tier benchmarks
                </span>
              </div>

              <div className="mt-5">
                <p
                  aria-live="polite"
                  className="font-heading text-3xl font-bold tracking-[-0.03em] text-[#181715] sm:text-4xl"
                >
                  {formatInr(estimate.totalLow)} – {formatInr(estimate.totalHigh)}
                </p>
                <p className="mt-1 text-xs font-medium text-[#525754]">
                  Estimated Project Budget Range · {kind.label}
                </p>
              </div>

              {/* Dotted-Leader Ledger Breakdown */}
              <dl className="mt-6 space-y-3 border-t border-[#DFDDD6] pt-5 text-xs sm:text-[13px]">
                {estimate.lineItems.map((item) => (
                  <div key={item.label} className="flex items-baseline gap-2">
                    <dt className="shrink-0 font-medium text-[#33302B]">{item.label}</dt>
                    <span
                      aria-hidden="true"
                      className="flex-1 border-b border-dotted border-[#C8C0B2]"
                    />
                    <dd className="shrink-0 font-mono font-semibold text-[#181715]">
                      {formatInr(item.amount)}
                    </dd>
                  </div>
                ))}

                <div className="flex items-baseline gap-2 pt-1">
                  <dt className="shrink-0 font-medium text-[#525754]">
                    Domain, Taxes &amp; External APIs
                  </dt>
                  <span
                    aria-hidden="true"
                    className="flex-1 border-b border-dotted border-[#C8C0B2]"
                  />
                  <dd className="shrink-0 font-mono font-semibold text-[#7D4A2F]">
                    Excluded
                  </dd>
                </div>
              </dl>

              <p className="mt-5 border-t border-[#EAE5DA] pt-4 font-mono text-[11px] text-[#525754]">
                Includes {kind.supportDays} Days Post-Launch Support · 100% IP &amp; Source
                Ownership · Final quote confirmed in writing
              </p>
            </div>

            <div className="mt-6 print:hidden">
              <Link
                href={`/contact?service=${kind.serviceSlug}#contact-form`}
                className="flex min-h-[46px] w-full items-center justify-between rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] px-5 py-3 text-sm font-semibold text-[#181715] transition-colors hover:border-[#2F4F46] hover:bg-[#EFECE4]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46]"
              >
                <span>Discuss This Estimate With an Engineer</span>
                <ArrowUpRight className="h-4 w-4 text-[#2F4F46]" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Section Cue */}
      <div className="mt-12 flex justify-center">
        <a
          href="#featured-guides"
          className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#525754] transition-colors hover:text-[#181715]"
        >
          <span>02 / Featured Resource Guides</span>
          <ArrowDown className="h-3.5 w-3.5 text-[#7D4A2F]" aria-hidden="true" />
        </a>
      </div>

      {/* 3 Compact Resource Guide Cards */}
      <div
        id="featured-guides"
        className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3"
      >
        <Link
          href="/contact#contact-form"
          className="group flex items-start gap-4 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-5 transition-colors hover:border-[#B8AF9F] motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
        >
          <GuideIcon kind="brief" />
          <div className="min-w-0">
            <h2 className="font-heading text-sm font-semibold text-[#181715] transition-colors group-hover:text-[#2F4F46]">
              01 / Project Brief Builder
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#525754]">
              Copy your estimator summary above and send it directly to receive a written
              milestone proposal.
            </p>
            <span className="mt-2 inline-block font-mono text-[10px] font-medium text-[#7D4A2F]">
              Interactive Workflow →
            </span>
          </div>
        </Link>

        <Link
          href="/solutions/ai-business-automation"
          className="group flex items-start gap-4 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-5 transition-colors hover:border-[#B8AF9F] motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
        >
          <GuideIcon kind="ai" />
          <div className="min-w-0">
            <h2 className="font-heading text-sm font-semibold text-[#181715] transition-colors group-hover:text-[#2F4F46]">
              02 / AI Automation Readiness
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#525754]">
              Review deterministic workflow queues, human-in-the-loop safety checks, and
              API boundaries before adopting AI.
            </p>
            <span className="mt-2 inline-block font-mono text-[10px] font-medium text-[#7D4A2F]">
              Read Framework →
            </span>
          </div>
        </Link>

        <a
          href="#infrastructure-stack"
          className="group flex items-start gap-4 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-5 transition-colors hover:border-[#B8AF9F] motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
        >
          <GuideIcon kind="stack" />
          <div className="min-w-0">
            <h2 className="font-heading text-sm font-semibold text-[#181715] transition-colors group-hover:text-[#2F4F46]">
              03 / Technical Stack Guide
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#525754]">
              Explore the verified hosting, DNS, database, and email platforms we trust in
              production deployments.
            </p>
            <span className="mt-2 inline-block font-mono text-[10px] font-medium text-[#7D4A2F]">
              View Stack Below ↓
            </span>
          </div>
        </a>
      </div>
    </section>
  );
}
