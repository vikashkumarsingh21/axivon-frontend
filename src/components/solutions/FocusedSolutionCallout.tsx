import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface FocusedSolutionCalloutProps {
  title: string;
  description: string;
  funnelHref: string;
  funnelLabel?: string;
}

export function FocusedSolutionCallout({
  title,
  description,
  funnelHref,
  funnelLabel = "Explore Focused Scope & Proof",
}: FocusedSolutionCalloutProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[#2a2721] bg-[#161513] p-6 sm:p-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#e8a064]">
            Focused Delivery Track
          </p>
          <h2 className="mt-2 text-xl font-semibold text-[#f3f2ef] sm:text-2xl">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#a7a49d]">{description}</p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href={funnelHref}
            className="inline-flex items-center gap-2 rounded-full bg-[#e8a064] px-5 py-3 text-xs font-semibold text-[#11100e] transition-colors hover:bg-[#f0b07a]"
          >
            {funnelLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/new-year-2027"
            className="inline-flex items-center gap-2 rounded-full border border-[#332e27] bg-[#1e1c18] px-5 py-3 text-xs font-medium text-[#e5e3de] transition-colors hover:border-[#e8a064]/50"
          >
            2027 Launch Campaign
          </Link>
        </div>
      </div>
    </section>
  );
}
