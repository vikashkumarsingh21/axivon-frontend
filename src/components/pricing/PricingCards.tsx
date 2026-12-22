"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Clock, FileText, ShieldCheck } from "lucide-react";
import { PRICING_PACKAGES, PricingPackage } from "@/config/pricing";
import { trackConsultationClick, trackSelectService } from "@/lib/analytics";
import {
  PreviewSheetItem,
  ServiceSheetLightbox,
} from "@/components/service-pages/WebDevelopmentPackages";

export default function PricingCards() {
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);

  const previewItems: PreviewSheetItem[] = PRICING_PACKAGES.map((pkg) => ({
    id: pkg.id,
    label: pkg.tierLabel || "Package",
    title: `${pkg.tierLabel}: ${pkg.name}`,
    subtitle: `${pkg.priceDisplay || ""} · Delivery: ${pkg.inclusions.deliveryTime}`,
    image: pkg.image || "/assets/images/services/web-development.jpg",
    imageAlt: pkg.imageAlt || `${pkg.name} package specifications`,
    ctaHref: `/contact?service=${encodeURIComponent(pkg.serviceSlug)}&package=${encodeURIComponent(pkg.packageSlug)}#contact-form`,
    ctaLabel: `Select ${pkg.tierLabel} & Request Quote`,
  }));

  return (
    <section
      id="packages"
      aria-labelledby="packages-heading"
      className="border-t border-[var(--home-line)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Section Header */}
        <div className="mb-12 flex flex-col gap-4 border-b border-[var(--home-line)] pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--home-accent)]">
              4-Tier Package Catalog
            </p>
            <h2
              id="packages-heading"
              className="mt-2 font-heading text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.12] text-[var(--home-ink)]"
            >
              Four transparent tiers for{" "}
              <em className="font-serif font-normal text-[var(--home-accent)]">every stage of growth.</em>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--home-muted)] max-w-[60ch]">
              No crossed-out anchor prices, no countdown timers, and no surprise line items. Pick a starting tier or request a written custom scope.
            </p>
          </div>
          <a
            href="#comparison"
            className="inline-flex shrink-0 items-center gap-1.5 self-start md:self-end text-sm font-semibold text-[var(--home-accent)] underline underline-offset-4 decoration-[var(--home-accent-border)] hover:text-[var(--home-accent-hover)] transition-colors"
          >
            <span>Compare full matrix</span>
            <span aria-hidden="true">↓</span>
          </a>
        </div>

        {/* 4-Column Responsive Package Cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4 items-stretch">
          {PRICING_PACKAGES.map((pkg: PricingPackage, idx: number) => {
            const isTier2 = pkg.id === "business";
            const isTier3 = pkg.id === "growth";
            const isFeatured = isTier2 || isTier3;
            const contactHref = `/contact?service=${encodeURIComponent(pkg.serviceSlug)}&package=${encodeURIComponent(pkg.packageSlug)}#contact-form`;

            const borderClasses = isTier2
              ? "border-2 border-[var(--home-accent)] bg-[var(--home-surface-hover)]"
              : isTier3
              ? "border-2 border-[var(--home-line-strong)] bg-[var(--home-surface)]"
              : "border border-[var(--home-line)] bg-[var(--home-surface)]";

            return (
              <article
                key={pkg.id}
                className={`flex h-full flex-col justify-between rounded-2xl p-6 transition-colors ${borderClasses}`}
              >
                <div>
                  {/* Top Row: Tier & Clean Matte Label */}
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold tracking-wide text-[var(--home-accent)]">
                      {pkg.tierLabel}
                    </span>
                    {pkg.badge && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] ${
                          isTier2
                            ? "bg-[var(--home-accent)] text-[var(--home-accent-ink)]"
                            : isTier3
                            ? "border border-[var(--home-line-strong)] bg-[var(--home-band)] text-[var(--home-ink)]"
                            : "border border-[var(--home-line)] bg-[var(--home-band)] text-[var(--home-muted)]"
                        }`}
                      >
                        {pkg.badge}
                      </span>
                    )}
                  </div>

                  {/* Title & Tagline */}
                  <h3 className="font-heading text-xl font-bold tracking-[-0.02em] text-[var(--home-ink)]">
                    {pkg.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--home-muted)] min-h-[3.5rem]">
                    {pkg.tagline}
                  </p>

                  {/* Price Block */}
                  <div className="mt-5 border-y border-[var(--home-line)] py-4">
                    <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--home-muted)]">
                      {pkg.id === "starter"
                        ? "Fixed base"
                        : pkg.id === "custom"
                        ? "Quote-based"
                        : "Starting from"}
                    </span>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="font-heading text-3xl font-bold tracking-[-0.03em] text-[var(--home-ink)]">
                        {pkg.priceDisplay || `₹${pkg.price?.toLocaleString("en-IN")}`}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--home-muted)]">
                      {pkg.billingPeriod} · excl. applicable taxes
                    </p>
                  </div>

                  {/* Timeline & Support Meta */}
                  <div className="mt-4 space-y-2 text-xs text-[var(--home-body)]">
                    <div className="flex items-center gap-2">
                      <Clock
                        className="h-3.5 w-3.5 shrink-0 text-[var(--home-accent)]"
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-[var(--home-ink)]">Timeline:</strong>{" "}
                        {pkg.inclusions.deliveryTime}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck
                        className="h-3.5 w-3.5 shrink-0 text-[var(--home-accent)]"
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                      <span>{pkg.inclusions.support}</span>
                    </div>
                  </div>

                  {/* Inclusions Checklist */}
                  <div className="mt-5 border-t border-[var(--home-line)] pt-4">
                    <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--home-muted)]">
                      Scope summary
                    </p>
                    <ul className="space-y-2">
                      {pkg.features.map((feature: string) => {
                        const isExclusion = /excluded|no domain|no hosting/i.test(feature);
                        return (
                          <li
                            key={feature}
                            className={`flex items-start gap-2 text-xs leading-snug ${
                              isExclusion ? "text-[var(--home-muted)]" : "text-[var(--home-body)]"
                            }`}
                          >
                            {isExclusion ? (
                              <span
                                aria-hidden="true"
                                className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full border border-[var(--home-line-strong)]"
                              />
                            ) : (
                              <Check
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--home-accent)]"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            )}
                            <span>{feature}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="mt-6 pt-4 border-t border-[var(--home-line)] space-y-2.5">
                  <Link
                    href={contactHref}
                    onClick={() =>
                      trackSelectService({
                        service_id: `${pkg.serviceSlug}:${pkg.packageSlug}`,
                        cta_location: "pricing_package_card",
                      })
                    }
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-3 text-xs font-semibold transition-colors min-h-[44px] ${
                      isFeatured
                        ? isTier2
                          ? "bg-[var(--home-accent)] text-[var(--home-accent-ink)] hover:bg-[var(--home-accent-hover)]"
                          : "bg-[var(--home-ink)] text-[var(--home-bg)] hover:opacity-90"
                        : "border border-[var(--home-line-strong)] bg-[var(--home-band)] text-[var(--home-ink)] hover:border-[var(--home-accent)] hover:text-[var(--home-accent)]"
                    }`}
                  >
                    <span>Get a Scoped Quote</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  {pkg.image && (
                    <button
                      type="button"
                      onClick={() => setPreviewIdx(idx)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium text-[var(--home-muted)] hover:text-[var(--home-accent)] transition-colors min-h-[38px]"
                      aria-label={`Inspect specification sheet for ${pkg.tierLabel} ${pkg.name}`}
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview specification sheet</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Footnote */}
        <p className="mt-8 text-center text-xs sm:text-sm text-[var(--home-muted)]">
          Need a mobile app pairing, ERP workflow, or multi-tenant architecture?{" "}
          <Link
            href="/contact?service=custom-software-development#contact-form"
            onClick={() => trackConsultationClick("pricing_custom_spec", "custom-software-development")}
            className="font-semibold text-[var(--home-accent)] underline underline-offset-4 decoration-[var(--home-accent-border)] hover:text-[var(--home-accent-hover)] transition-colors"
          >
            Request a custom technical specification →
          </Link>
        </p>
      </div>

      <ServiceSheetLightbox
        items={previewItems}
        activeIndex={previewIdx}
        onClose={() => setPreviewIdx(null)}
        onSelectIndex={(idx) => setPreviewIdx(idx)}
      />
    </section>
  );
}
