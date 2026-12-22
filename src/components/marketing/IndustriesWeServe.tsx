"use client";

import Link from "next/link";
import {
  School,
  GraduationCap,
  Landmark,
  Hospital,
  HeartPulse,
  Hotel,
  UtensilsCrossed,
  BookOpenCheck,
  Store,
  ShoppingBag,
  Building2,
  Lightbulb,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import { DEFAULT_INDUSTRIES, type IndustryItem } from "@/lib/content/content-db";
import { SITE_FACTS } from "@/config/siteFacts";

const ICON_MAP: Record<string, LucideIcon> = {
  School,
  GraduationCap,
  Landmark,
  Hospital,
  HeartPulse,
  Hotel,
  UtensilsCrossed,
  BookOpenCheck,
  Store,
  ShoppingBag,
  Building2,
  Lightbulb,
};

interface IndustriesWeServeProps {
  industries?: IndustryItem[];
}

export default function IndustriesWeServe({ industries }: IndustriesWeServeProps = {}) {
  const displayIndustries =
    industries && industries.length > 0 ? industries : DEFAULT_INDUSTRIES;

  return (
    <section
      id="industries"
      aria-labelledby="industries-heading"
      className="border-t border-[var(--home-line)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-5 border-b border-[var(--home-line)] pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--home-accent)]">
              Industries We Serve
            </p>
            <h2
              id="industries-heading"
              className="mt-2 font-heading text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.12] text-[var(--home-ink)]"
            >
              Structured delivery across{" "}
              <em className="font-serif font-normal text-[var(--home-accent)]">
                {displayIndustries.length} supported verticals.
              </em>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--home-muted)] max-w-[60ch]">
              Select a vertical below to start a scoped conversation tailored to the workflows we actively build and support.
            </p>
          </div>
          <Link
            href="/industries"
            className="inline-flex shrink-0 items-center gap-1.5 self-start md:self-end text-sm font-semibold text-[var(--home-accent)] underline underline-offset-4 decoration-[var(--home-accent-border)] hover:text-[var(--home-accent-hover)] transition-colors"
          >
            <span>All {SITE_FACTS.industries.count} industries</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Supported Verticals Strip */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {displayIndustries.map((industry) => {
            const Icon = ICON_MAP[industry.icon] || Building2;
            const href = `/contact?industry=${encodeURIComponent(industry.title)}#contact-form`;

            return (
              <Link
                key={industry.id || industry.slug}
                href={href}
                className="editorial-card group flex h-full flex-col justify-between rounded-xl p-5"
              >
                <div>
                  <div className="mb-3.5 flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--home-line)] bg-[var(--home-band)] text-[var(--home-accent)]">
                      <Icon className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[var(--home-muted)] transition-colors group-hover:text-[var(--home-accent)]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-heading text-base font-bold tracking-tight text-[var(--home-ink)] group-hover:text-[var(--home-accent)] transition-colors">
                    {industry.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--home-muted)]">
                    {industry.description}
                  </p>
                </div>

                {industry.tags && industry.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t border-[var(--home-line)]">
                    {industry.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="font-mono text-[10px] font-medium text-[var(--home-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
