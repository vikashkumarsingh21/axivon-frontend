"use client";

import {
  Users,
  Layers,
  Rocket,
  TrendingUp,
  ShieldCheck,
  Headset,
  type LucideIcon,
} from "lucide-react";
import { SectionHeader } from "@/components/ui";
import Image from "next/image";

import { COMPANY_STATS } from "@/data/company-stats";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

interface Stat {
  end: number;
  suffix: string;
  label: string;
  staticDisplay?: string;
}

const FEATURES: Feature[] = [
  {
    icon: Users,
    title: "Founder-Led Engineering Team",
    description:
      "Founder-led team with direct access to the engineer building your project — thoughtful architecture built for real business impact.",
  },
  {
    icon: Layers,
    title: "Modern Technology Stack",
    description:
      "Built on Next.js, TypeScript, and cloud-native tooling — architecture that stays fast and maintainable as you scale.",
  },
  {
    icon: Rocket,
    title: "Agile & Fast Delivery",
    description:
      "Clear milestones and parallel workstreams get your product live in weeks, not quarters, without cutting corners.",
  },
  {
    icon: TrendingUp,
    title: "SEO & Growth Focused",
    description:
      "Every website and application is built with SEO best practices, performance optimisation, and scalable architecture.",
  },
  {
    icon: ShieldCheck,
    title: "Secure & Scalable Solutions",
    description:
      "Infrastructure designed to handle growth and protect data, with security reviewed at every layer of the stack.",
  },
  {
    icon: Headset,
    title: "Dedicated Technical Support",
    description:
      "A direct line to your team after launch — real responses, not ticket queues, whenever something needs attention.",
  },
];

const STATS: Stat[] = [
  {
    end: COMPANY_STATS.projectsDelivered.numericValue,
    suffix: COMPANY_STATS.projectsDelivered.suffix ?? "",
    label: COMPANY_STATS.projectsDelivered.label,
    staticDisplay: COMPANY_STATS.projectsDelivered.value,
  },
  {
    end: COMPANY_STATS.coreServices.numericValue,
    suffix: COMPANY_STATS.coreServices.suffix ?? "",
    label: COMPANY_STATS.coreServices.label,
    staticDisplay: COMPANY_STATS.coreServices.value,
  },
  {
    end: 24,
    suffix: "/7",
    label: COMPANY_STATS.support.label,
    staticDisplay: COMPANY_STATS.support.value,
  },
  {
    end: COMPANY_STATS.codeQuality.numericValue,
    suffix: COMPANY_STATS.codeQuality.suffix ?? "",
    label: COMPANY_STATS.codeQuality.label,
    staticDisplay: COMPANY_STATS.codeQuality.value,
  },
];

// ── Count-up (safely defaults to final verified value for SSR & crawlers) ──

function StatItem({ end, suffix, label, staticDisplay }: Stat) {
  const displayString = staticDisplay || `${end}${suffix}`;

  return (
    <div className="flex flex-col items-center justify-center gap-1.5 px-6 py-8 text-center">
      <span className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-studio-accent">
        {displayString}
      </span>
      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-studio-muted">
        {label}
      </span>
    </div>
  );
}

// ── Feature card ──────────────────────────────────────────────────

function FeatureCard({ feature }: { feature: Feature }) {
  const Icon = feature.icon;
  return (
    <div className="reveal-on-scroll group flex h-full flex-col rounded-2xl border border-studio-line bg-studio-panel p-6 transition-all duration-200 hover:border-[rgba(232,160,100,0.25)] hover:bg-[#1c1c1e]">
      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#1c1c1e] text-studio-muted transition-colors duration-200 group-hover:bg-[#2a1f14] group-hover:text-studio-accent">
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </div>
      <h3 className="font-heading mb-2 text-base sm:text-lg font-bold tracking-tight text-studio-ink group-hover:text-studio-accent transition-colors">
        {feature.title}
      </h3>
      <p className="text-sm leading-relaxed text-studio-muted font-light text-pretty">{feature.description}</p>
    </div>
  );
}

export default function WhyChooseUs() {

  return (
    <section className="py-14 sm:py-20 lg:py-28">
      {/* Horizontal rule */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="mb-14 sm:mb-20 lg:mb-24 h-px w-full bg-gradient-to-r from-transparent via-[#262626] to-transparent" />

        {/* Two-column layout: left heading, right features */}
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Left: sticky header */}
          <div className="flex flex-col items-start">
            <SectionHeader
              overline="Why Axivon"
              heading={
                <>
                  Built for businesses that
                  {" "}
                  <span className="text-studio-accent">demand results.</span>
                </>
              }
              body="We combine modern engineering with business clarity — so every product we ship is fast, usable, and built to grow."
              align="left"
              maxWidthClass="max-w-sm"
            />

            {/* Stats panel */}
            <div className="mt-12 w-full overflow-hidden rounded-2xl border border-studio-line bg-studio-panel">
              <div className="grid grid-cols-2 divide-x divide-y divide-[#262626]">
                {STATS.map((stat) => (
                  <StatItem key={stat.label} {...stat} />
                ))}
              </div>
            </div>

            {/* Authentic Engineering Team Visual */}
            <div className="relative mt-6 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-studio-line bg-studio-panel">
              <Image
                src="/assets/images/why-choose-us/engineering-team-workspace.jpg"
                alt="Axivon Technologies authentic engineering team collaborating"
                fill
                sizes="(max-width: 1024px) 100vw, 450px"
                className="object-cover object-center opacity-80 transition-opacity duration-300 hover:opacity-95"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-lg bg-[#0f0f0f]/80 px-3 py-2 text-[11px] font-medium text-studio-muted">
                <span>Human-Led Digital Craft</span>
                <span className="text-studio-accent">Direct Collaboration</span>
              </div>
            </div>
          </div>

          {/* Right: feature grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="h-full"
              >
                <FeatureCard feature={feature} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
