"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Maximize2,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  PRICING_PACKAGES,
  WEB_DEVELOPMENT_OVERVIEW,
} from "@/config/pricing";

export interface PreviewSheetItem {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  ctaHref?: string;
  ctaLabel?: string;
}

export function ServiceSheetLightbox({
  items,
  activeIndex,
  onClose,
  onSelectIndex,
}: {
  items: PreviewSheetItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const headingId = useId();

  useEffect(() => {
    if (activeIndex === null) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => closeRef.current?.focus());

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowLeft" && items.length > 1) {
        event.preventDefault();
        onSelectIndex((activeIndex - 1 + items.length) % items.length);
      } else if (event.key === "ArrowRight" && items.length > 1) {
        event.preventDefault();
        onSelectIndex((activeIndex + 1) % items.length);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [activeIndex, items.length, onClose, onSelectIndex]);

  if (activeIndex === null || !items[activeIndex]) return null;
  const active = items[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl rounded-2xl border border-[#2f2d2a] bg-[#161513] overflow-hidden">
        {/* Matte modal header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#2a2825] px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#2F4F46] block">
              {active.label}
            </span>
            <h3
              id={headingId}
              className="font-heading text-base sm:text-lg font-bold text-[#161817] truncate"
            >
              {active.title}
            </h3>
            <p className="text-xs text-[#525754] truncate">{active.subtitle}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#322f2b] bg-[#21201d] text-[#161817] hover:bg-[#2a2825] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Full uncropped 16:9 sheet preview */}
        <div className="bg-[#f5f4ef] p-2 sm:p-4">
          <div className="relative w-full aspect-[16/9] overflow-hidden rounded-xl border border-[#d7d2c6] bg-[#f5f4ef]">
            <Image
              src={active.image}
              alt={active.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 960px"
              className="object-contain"
            />
          </div>
        </div>

        {/* Footer controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#2a2825] px-4 py-3.5 sm:px-6 bg-[#141311]">
          {items.length > 1 ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex - 1 + items.length) % items.length)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#322f2b] bg-[#1f1e1b] px-3 py-2 text-xs font-medium text-[#EDEBE6] hover:bg-[#2a2825] transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <span className="px-2 text-xs font-mono text-[#525754]">
                {activeIndex + 1} / {items.length}
              </span>
              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex + 1) % items.length)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#322f2b] bg-[#1f1e1b] px-3 py-2 text-xs font-medium text-[#EDEBE6] hover:bg-[#2a2825] transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <span className="text-xs text-[#525754]">{active.subtitle}</span>
          )}

          {active.ctaHref && (
            <Link
              href={active.ctaHref}
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2F4F46] px-5 py-2.5 text-xs font-bold text-[#0f0f0f] hover:bg-[#233C35] transition-colors"
            >
              <span>{active.ctaLabel || "Request Quote for This Tier"}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

interface WebDevelopmentPackagesProps {
  variant?: "full" | "hub";
}

export default function WebDevelopmentPackages({
  variant = "full",
}: WebDevelopmentPackagesProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeTierId, setActiveTierId] = useState<string>("all");

  const previewItems: PreviewSheetItem[] = [
    {
      id: "overview",
      label: "Service Overview",
      title: "Web Development — Scope & Highlights",
      subtitle: `${WEB_DEVELOPMENT_OVERVIEW.startingPrice} · ${WEB_DEVELOPMENT_OVERVIEW.deliverySummary}`,
      image: WEB_DEVELOPMENT_OVERVIEW.image,
      imageAlt: WEB_DEVELOPMENT_OVERVIEW.imageAlt,
      ctaHref: "/contact?service=web-development#contact-form",
      ctaLabel: "Discuss Web Project",
    },
    ...PRICING_PACKAGES.map((pkg) => ({
      id: pkg.id,
      label: pkg.tierLabel || "Package",
      title: `${pkg.tierLabel}: ${pkg.name}`,
      subtitle: `${pkg.priceNote} · Delivery: ${pkg.inclusions.deliveryTime}`,
      image: pkg.image || WEB_DEVELOPMENT_OVERVIEW.image,
      imageAlt: pkg.imageAlt || `${pkg.name} package specifications`,
      ctaHref: `/contact?service=web-development&package=${encodeURIComponent(pkg.packageSlug)}#contact-form`,
      ctaLabel: `Select ${pkg.tierLabel} & Request Quote`,
    })),
  ];

  const displayedPackages =
    activeTierId === "all"
      ? PRICING_PACKAGES
      : PRICING_PACKAGES.filter((pkg) => pkg.id === activeTierId);

  return (
    <section
      id="web-packages"
      aria-labelledby="web-packages-heading"
      className={
        variant === "hub"
          ? "py-14 sm:py-20 lg:py-24 border-y border-studio-line"
          : "py-16 sm:py-24 bg-[#121211] border-t border-[#242320]"
      }
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Intro */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div className="max-w-3xl">
            <span className="inline-block text-xs font-mono font-semibold uppercase tracking-[0.16em] text-[#2F4F46] mb-3">
              Web Development Catalogue &amp; Tiers
            </span>
            <h2
              id="web-packages-heading"
              className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#161817] text-balance"
            >
              Visual Service Sheets &amp; Tiered Web Packages
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#B3AFA6] leading-relaxed text-pretty">
              From 3–5 day Starter websites (₹7,999) and CMS/CRM Business websites (₹15,000) to full E-Commerce storefronts (₹27,999) and Custom SaaS applications (₹50,000*). Every tier lists exact inclusions, delivery windows, and support coverage.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {variant === "hub" && (
              <Link
                href="/services/web-development"
                className="inline-flex items-center gap-2 rounded-full border border-[#34322e] bg-[#1b1a18] px-5 py-2.5 text-xs font-semibold text-[#161817] hover:border-[#2F4F46] transition-colors"
              >
                <span>Web Development Page</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-full bg-[#2F4F46] px-5 py-2.5 text-xs font-bold text-[#0f0f0f] hover:bg-[#233C35] transition-colors"
            >
              <span>Compare All Packages</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Featured Overview Card */}
        <article className="mb-10 sm:mb-12 rounded-2xl border border-[#2c2a27] bg-[#181715] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 bg-[#f5f4ef] p-3 sm:p-5 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-[#2c2a27]">
              <button
                type="button"
                onClick={() => setSelectedIndex(0)}
                aria-label="View Sheet for Web Development overview"
                className="group relative block w-full overflow-hidden rounded-xl border border-[#d7d2c6] bg-[#f5f4ef] aspect-[16/9] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064]"
              >
                <Image
                  src={WEB_DEVELOPMENT_OVERVIEW.image}
                  alt={WEB_DEVELOPMENT_OVERVIEW.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 680px"
                  className="object-contain"
                />
                <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-[#2b2926]/20 bg-[#141413] px-3 py-1.5 text-[11px] font-semibold text-[#161817] group-hover:bg-[#2F4F46] group-hover:text-[#0f0f0f] transition-colors">
                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                  <span>View Sheet</span>
                </span>
              </button>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <span className="rounded-full border border-[#3a3630] bg-[#21201d] px-3 py-1 text-[11px] font-mono font-semibold text-[#2F4F46]">
                    Web Development Overview
                  </span>
                  <span className="text-xs font-mono font-semibold text-[#EDEBE6]">
                    Starting at {WEB_DEVELOPMENT_OVERVIEW.startingPrice}
                  </span>
                </div>

                <h3 className="font-heading text-2xl font-bold text-[#161817]">
                  What We Build &amp; Core Standards
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-[#525754]">
                  {WEB_DEVELOPMENT_OVERVIEW.deliverySummary}
                </p>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#2b2926] bg-[#131210] p-3.5">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#2F4F46] block mb-2">
                      What We Build
                    </span>
                    <ul className="space-y-1.5 text-xs text-[#EDEBE6]">
                      {WEB_DEVELOPMENT_OVERVIEW.whatWeBuild.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="h-3.5 w-3.5 text-[#5FAE7E] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#2b2926] bg-[#131210] p-3.5">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#2F4F46] block mb-2">
                      Key Highlights
                    </span>
                    <ul className="space-y-1.5 text-xs text-[#EDEBE6]">
                      {WEB_DEVELOPMENT_OVERVIEW.keyHighlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="h-3.5 w-3.5 text-[#5FAE7E] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#2a2825]">
                <Link
                  href="/contact?service=web-development#contact-form"
                  className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-[#2F4F46] px-5 py-2.5 text-xs font-bold text-[#0f0f0f] hover:bg-[#233C35] transition-colors min-h-[42px]"
                >
                  <span>Start Web Project</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(0)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#34322e] bg-[#21201d] px-4 py-2.5 text-xs font-semibold text-[#EDEBE6] hover:bg-[#2a2825] transition-colors min-h-[42px]"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Full Overview</span>
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* Interactive Tier Filter Bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 mb-6"
          role="group"
          aria-label="Filter web development tiers"
        >
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "All 4 Tiers" },
              { id: "starter", label: "Tier 1 · Starter (₹7,999)" },
              { id: "business", label: "Tier 2 · Business (₹15,000)" },
              { id: "growth", label: "Tier 3 · E-Commerce (₹27,999)" },
              { id: "custom", label: "Tier 4 · Custom / SaaS (₹50,000*)" },
            ].map((tab) => {
              const isSelected = activeTierId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveTierId(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064] ${
                    isSelected
                      ? "bg-[#2F4F46] text-[#0f0f0f]"
                      : "border border-[#2f2d29] bg-[#191816] text-[#B3AFA6] hover:border-[#4b473f] hover:text-[#161817]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2x2 Visual Package Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {displayedPackages.map((pkg) => {
            const previewIdx = previewItems.findIndex((p) => p.id === pkg.id);
            const isPopular = Boolean(pkg.popular);

            return (
              <article
                key={pkg.id}
                className={`flex flex-col justify-between rounded-2xl overflow-hidden transition-colors ${
                  isPopular
                    ? "border-2 border-[#2F4F46] bg-[#181714]"
                    : "border border-[#2c2a27] bg-[#161513] hover:border-[#3e3b35]"
                }`}
              >
                <div>
                  {/* Uncropped 16:9 Package Graphic */}
                  <div className="bg-[#f5f4ef] p-3 border-b border-[#2c2a27]">
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(previewIdx >= 0 ? previewIdx : 0)}
                      aria-label={`Inspect Sheet for ${pkg.tierLabel} ${pkg.name}`}
                      className="group relative block w-full overflow-hidden rounded-xl border border-[#d7d2c6] bg-[#f5f4ef] aspect-[16/9] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064]"
                    >
                      <Image
                        src={pkg.image || WEB_DEVELOPMENT_OVERVIEW.image}
                        alt={pkg.imageAlt || `${pkg.tierLabel}: ${pkg.name}`}
                        fill
                        sizes="(max-width: 1024px) 100vw, 580px"
                        className="object-contain"
                      />
                      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-[#2b2926]/20 bg-[#141413] px-3 py-1.5 text-[11px] font-semibold text-[#161817] group-hover:bg-[#2F4F46] group-hover:text-[#0f0f0f] transition-colors">
                        <Maximize2 className="h-3 w-3" aria-hidden="true" />
                        <span>Inspect Sheet</span>
                      </span>
                    </button>
                  </div>

                  {/* Structured Card Details */}
                  <div className="p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="rounded-md border border-[#3a3630] bg-[#21201d] px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#2F4F46]">
                            {pkg.tierLabel}
                          </span>
                          {isPopular && (
                            <span className="rounded-full bg-[#2F4F46] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0f0f0f]">
                              Most Popular
                            </span>
                          )}
                        </div>
                        <h3 className="font-heading text-xl font-bold text-[#161817]">
                          {pkg.name}
                        </h3>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-[#525754] block">
                          Starting at
                        </span>
                        <span className="font-heading text-2xl font-extrabold text-[#161817]">
                          {pkg.priceDisplay || `₹${pkg.price?.toLocaleString("en-IN")}`}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#B3AFA6] leading-relaxed mb-4">
                      {pkg.summary}
                    </p>

                    {/* Timeline & Support Strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-[#2a2825] bg-[#121110] p-3 text-xs text-[#EDEBE6] mb-5">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-[#2F4F46] shrink-0" aria-hidden="true" />
                        <span>Delivery: {pkg.inclusions.deliveryTime}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#5FAE7E] shrink-0" aria-hidden="true" />
                        <span>{pkg.inclusions.support}</span>
                      </div>
                    </div>

                    {/* Key Inclusions Grid */}
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#D5D2CA]">
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="h-3.5 w-3.5 text-[#5FAE7E] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#2a2825] bg-[#141311] px-6 py-4">
                  <span className="text-[11px] font-mono text-[#525754]">
                    {pkg.hostingDomainNote || pkg.inclusions.performance}
                  </span>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(previewIdx >= 0 ? previewIdx : 0)}
                      className="rounded-xl border border-[#322f2b] bg-[#1f1e1b] px-3.5 py-2.5 text-xs font-semibold text-[#EDEBE6] hover:bg-[#2a2825] transition-colors min-h-[40px]"
                    >
                      View Graphic
                    </button>
                    <Link
                      href={`/contact?service=web-development&package=${encodeURIComponent(pkg.packageSlug)}#contact-form`}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors min-h-[40px] whitespace-nowrap ${
                        isPopular
                          ? "bg-[#2F4F46] text-[#0f0f0f] hover:bg-[#233C35]"
                          : "border border-[#2F4F46]/40 bg-[#231d16] text-[#f0b07a] hover:bg-[#2F4F46] hover:text-[#0f0f0f]"
                      }`}
                    >
                      <span>Select {pkg.tierLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Shared Accessible Matte Lightbox Modal */}
      <ServiceSheetLightbox
        items={previewItems}
        activeIndex={selectedIndex}
        onClose={() => setSelectedIndex(null)}
        onSelectIndex={(idx) => setSelectedIndex(idx)}
      />
    </section>
  );
}
