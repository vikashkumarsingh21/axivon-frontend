import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FOCUSED_FUNNEL_LIST } from "@/config/campaigns";
import { createPageMetadata } from "@/lib/seo/metadata";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";

export const metadata: Metadata = createPageMetadata({
  title: "Focused Software, Website & AI Solutions",
  description:
    "Explore Axivon Technologies focused delivery tracks for Business Website Development, Custom Software & ERP Systems, and AI & Business Automation.",
  path: "/solutions",
});

export default function SolutionsHubPage() {
  return (
    <div className="min-h-screen bg-[#11100e] pt-28 pb-20 text-[#f3f2ef]">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Solutions", url: "/solutions" },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center rounded-full border border-[#3a332a] bg-[#211d17] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#e8a064]">
            Structured Delivery Tracks
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#f3f2ef] sm:text-5xl">
            Focused Engineering Solutions Built Around Clear Scopes
          </h1>
          <p className="mt-4 text-base leading-7 text-[#a7a49d]">
            Select the track that matches your business stage to review exact deliverables, explicit
            scope exclusions, live project proof, and milestone timelines.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {FOCUSED_FUNNEL_LIST.map((funnel) => (
            <article
              key={funnel.slug}
              className="flex flex-col justify-between rounded-2xl border border-[#282520] bg-[#151412] p-6"
            >
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e8a064]">
                  {funnel.badge}
                </span>
                <h2 className="mt-2 text-2xl font-semibold text-[#f3f2ef]">{funnel.title}</h2>
                <p className="mt-2 text-xs font-medium text-[#e5e3de]">
                  {funnel.startingPriceLabel}
                </p>
                <p className="mt-1 text-xs text-[#9c9991]">{funnel.timelineLabel}</p>
                <p className="mt-4 text-sm leading-6 text-[#a7a49d]">{funnel.heroSummary}</p>
              </div>

              <div className="mt-6 border-t border-[#24211c] pt-4">
                <Link
                  href={`/solutions/${funnel.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#e8a064] px-5 py-2.5 text-xs font-semibold text-[#11100e] transition-colors hover:bg-[#f0b07a]"
                >
                  Explore Scope &amp; Proof
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
