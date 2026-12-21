"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  Layers,
  Maximize2,
  ShieldCheck,
} from "lucide-react";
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
    subtitle: `${pkg.priceNote || ""} · Delivery: ${pkg.inclusions.deliveryTime}`,
    image: pkg.image || "/assets/images/services/web-development.jpg",
    imageAlt: pkg.imageAlt || `${pkg.name} package specifications`,
    ctaHref: `/contact?service=${encodeURIComponent(pkg.serviceSlug)}&package=${encodeURIComponent(pkg.packageSlug)}#contact-form`,
    ctaLabel: `Select ${pkg.tierLabel} & Request Quote`,
  }));

  return (
    <section id="packages" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="reveal-on-scroll text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e8a064]/30 bg-[#211a12] px-3.5 py-1 text-xs font-mono font-semibold tracking-wider text-[#e8a064] mb-3">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Official Web Development Packages</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#F3F5F7]">
            Four clear tiers engineered for every stage of growth.
          </h2>
          <p className="mt-4 text-[#A7B0BC] text-sm sm:text-base leading-relaxed">
            Every tier includes responsive layouts, semantic React &amp; Next.js code, clear delivery timelines, and dedicated post-launch support. Click any graphic to inspect full package specifications.
          </p>
        </div>

        {/* 2x2 Responsive Grid for Readable Package Graphics & Inclusions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {PRICING_PACKAGES.map((pkg: PricingPackage, idx: number) => {
            const isPopular = Boolean(pkg.popular);
            const contactHref = `/contact?service=${encodeURIComponent(pkg.serviceSlug)}&package=${encodeURIComponent(pkg.packageSlug)}#contact-form`;

            return (
              <article
                key={pkg.id}
                style={{ transitionDelay: `${Math.min(idx * 50, 200)}ms` }}
                className={`reveal-on-scroll relative flex flex-col justify-between rounded-2xl overflow-hidden transition-colors ${
                  isPopular
                    ? "bg-[#181714] border-2 border-[#e8a064]"
                    : "bg-[#151413] border border-[#2a2825] hover:border-[#3e3b35]"
                }`}
              >
                <div>
                  {/* Package Graphic */}
                  {pkg.image && (
                    <div className="bg-[#f5f4ef] p-3 border-b border-[#2a2825]">
                      <button
                        type="button"
                        onClick={() => setPreviewIdx(idx)}
                        aria-label={`Inspect Sheet for ${pkg.tierLabel} ${pkg.name}`}
                        className="group relative block w-full overflow-hidden rounded-xl border border-[#d7d2c6] bg-[#f5f4ef] aspect-[16/9] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064]"
                      >
                        <Image
                          src={pkg.image}
                          alt={pkg.imageAlt || `${pkg.tierLabel}: ${pkg.name}`}
                          fill
                          sizes="(max-width: 1024px) 100vw, 580px"
                          className="object-contain"
                        />
                        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-[#2b2926]/20 bg-[#141413] px-3 py-1.5 text-[11px] font-semibold text-[#F3F5F7] group-hover:bg-[#e8a064] group-hover:text-[#0f0f0f] transition-colors">
                          <Maximize2 className="h-3 w-3" aria-hidden="true" />
                          <span>Inspect Sheet</span>
                        </span>
                      </button>
                    </div>
                  )}

                  <div className="p-6 sm:p-7">
                    {/* Card Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          {pkg.tierLabel && (
                            <span className="rounded-md border border-[#3a3630] bg-[#21201d] px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#e8a064]">
                              {pkg.tierLabel}
                            </span>
                          )}
                          {pkg.badge && (
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                isPopular
                                  ? "bg-[#e8a064] text-[#0f0f0f]"
                                  : "border border-[#3a3630] bg-[#21201d] text-[#D1D5DB]"
                              }`}
                            >
                              {pkg.badge}
                            </span>
                          )}
                        </div>
                        <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#F3F5F7]">
                          {pkg.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#A7B0BC] mt-1">
                          {pkg.tagline}
                        </p>
                      </div>

                      {/* Price Display */}
                      <div className="text-left sm:text-right shrink-0">
                        {pkg.price === null ? (
                          <div>
                            <span className="text-2xl font-extrabold tracking-tight text-[#F3F5F7] font-heading">
                              Get a quote
                            </span>
                            <span className="block text-[11px] text-[#A7B0BC] mt-0.5 font-mono">
                              {pkg.priceNote || "Custom estimate"}
                            </span>
                          </div>
                        ) : (
                          <div>
                            <span className="text-[11px] font-mono uppercase tracking-wider text-[#A7B0BC] block">
                              Starting at
                            </span>
                            <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F3F5F7] font-heading">
                              {pkg.priceDisplay || `₹${pkg.price.toLocaleString("en-IN")}`}
                            </span>
                            <span className="block text-[11px] text-[#A7B0BC] font-mono">
                              {pkg.billingPeriod}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Timeline & Support Strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5 rounded-xl border border-[#2a2825] bg-[#121110] p-3 text-xs text-[#EDEBE6]">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-[#e8a064] shrink-0" aria-hidden="true" />
                        <span>Delivery: {pkg.inclusions.deliveryTime}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#5FAE7E] shrink-0" aria-hidden="true" />
                        <span>{pkg.inclusions.support}</span>
                      </div>
                    </div>

                    {/* Feature Checklist */}
                    <div>
                      <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A7B0BC] block mb-2.5">
                        Package Inclusions
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                        {pkg.features.map((feature: string) => (
                          <div
                            key={feature}
                            className="flex items-start gap-2 text-xs text-[#D1D5DB]"
                          >
                            <Check className="h-3.5 w-3.5 text-[#5FAE7E] shrink-0 mt-0.5" aria-hidden="true" />
                            <span className="leading-snug">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card CTA Footer */}
                <div className="px-6 py-4 border-t border-[#2a2825] bg-[#131210] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-[11px] font-mono text-[#A7B0BC]">
                    {pkg.hostingDomainNote || pkg.inclusions.performance}
                  </span>
                  <div className="flex items-center gap-2.5 shrink-0">
                    {pkg.image && (
                      <button
                        type="button"
                        onClick={() => setPreviewIdx(idx)}
                        className="rounded-xl border border-[#322f2b] bg-[#1f1e1b] px-3.5 py-2.5 text-xs font-semibold text-[#EDEBE6] hover:bg-[#2a2825] transition-colors min-h-[42px]"
                      >
                        Preview Sheet
                      </button>
                    )}
                    <Link
                      href={contactHref}
                      onClick={() =>
                        trackSelectService({
                          service_id: `${pkg.serviceSlug}:${pkg.packageSlug}`,
                          cta_location: "pricing_package_card",
                        })
                      }
                      className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 min-h-[42px] whitespace-nowrap text-xs font-bold tracking-wide transition-colors ${
                        isPopular
                          ? "bg-[#e8a064] text-[#0f0f0f] hover:bg-[#f0b07a]"
                          : "border border-[#e8a064]/40 bg-[#231d16] text-[#f0b07a] hover:bg-[#e8a064] hover:text-[#0f0f0f]"
                      }`}
                    >
                      <span>Select {pkg.tierLabel || pkg.name}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Footnote on custom scopes */}
        <div className="mt-8 text-center text-xs text-[#A7B0BC]">
          <span>Need a custom workflow, mobile app pairing, or enterprise infrastructure? </span>
          <Link
            href="/contact?service=web-development#contact-form"
            onClick={() => trackConsultationClick("pricing_custom_spec", "web-development")}
            className="text-[#e8a064] underline underline-offset-2 hover:text-[#f0b07a] font-medium"
          >
            Contact us for a custom functional specification.
          </Link>
        </div>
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
