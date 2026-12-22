"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { PRICING_ADD_ONS } from "@/config/pricing";

export default function PricingAddOns() {
  return (
    <section
      id="add-ons"
      aria-labelledby="addons-heading"
      className="border-t border-[var(--home-line)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Section Header */}
        <div className="mb-10 max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--home-accent)]">
            Optional Modules
          </p>
          <h2
            id="addons-heading"
            className="mt-2 font-heading text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.12] text-[var(--home-ink)]"
          >
            Modular add-ons when{" "}
            <em className="font-serif font-normal text-[var(--home-accent)]">you need them.</em>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--home-muted)] max-w-[60ch]">
            Keep your base build lean and add optional capabilities only when they serve your workflow.
          </p>
        </div>

        {/* Add-ons Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PRICING_ADD_ONS.map((addon) => (
            <article
              key={addon.id}
              className="editorial-card flex h-full flex-col justify-between rounded-xl p-5 sm:p-6"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--home-accent)]">
                    {addon.category}
                  </span>
                  <Plus className="h-4 w-4 text-[var(--home-muted)]" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-base font-bold text-[var(--home-ink)]">
                  {addon.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--home-muted)]">
                  {addon.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--home-line)] pt-4">
                <span className="font-mono text-[11px] text-[var(--home-muted)]">
                  {addon.priceEstimate}
                </span>
                <Link
                  href={`/contact?service=web-development&message=${encodeURIComponent(`I am interested in adding the "${addon.title}" module.`)}#contact-form`}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--home-accent)] hover:text-[var(--home-accent-hover)] transition-colors"
                >
                  <span>Ask about this</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
