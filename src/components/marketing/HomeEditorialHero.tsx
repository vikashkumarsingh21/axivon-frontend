"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { COMPANY } from "@/lib/company";
import { HOMEPAGE_STATS } from "@/data/company-stats";
import { getWhatsAppUrl } from "@/config/contact";
import { TrackedActionLink } from "@/components/conversion/TrackedCtaLink";
import { ReadingProgressHairline } from "./EditorialMotion";
import ArchitecturalStack3D from "./ArchitecturalStack3D";

export interface HomeEditorialHeroProps {
  content?: {
    eyebrow?: string;
    headline?: string;
    highlight?: string;
    subcopy?: string;
    primaryCtaText?: string;
    primaryCtaLink?: string;
    secondaryCtaText?: string;
    secondaryCtaLink?: string;
  };
}

const STAT_META: Record<string, { num: string; label: string; note: string }> = {
  projects: { num: "01", label: "CASE STUDIES", note: "Verified & labeled projects" },
  services: { num: "02", label: "SERVICE AREAS", note: "Full-stack & automation systems" },
  support: { num: "03", label: "RESPONSE SLA", note: "Direct engineer access" },
  quality: { num: "04", label: "CODE OWNERSHIP", note: "IP & repository transfer" },
};

export default function HomeEditorialHero({ content }: HomeEditorialHeroProps = {}) {
  const eyebrow = content?.eyebrow || COMPANY.operatingModel.serviceAreaHeadline;
  const whatsappHref = getWhatsAppUrl(COMPANY.contact.whatsappMessage);

  return (
    <>
      <ReadingProgressHairline />
      <section
        aria-labelledby="home-hero-heading"
        className="border-b border-[#DDD6C8] bg-[#F6F3EC] text-[#181715]"
      >
        {/* Main Asymmetric Hero Grid */}
        <div className="mx-auto max-w-[90rem] px-5 pt-10 pb-12 sm:px-8 sm:pt-14 sm:pb-16 lg:px-10 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-6">
            {/* Left Copy Column */}
            <div className="lg:col-span-5 xl:col-span-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                01 · Engineering Studio — {eyebrow}
              </p>

              <h1
                id="home-hero-heading"
                className="mt-4 max-w-[15ch] text-[2.6rem] font-semibold leading-[1.03] tracking-[-0.025em] text-[#181715] sm:text-5xl lg:text-[3.65rem]"
                style={{
                  fontFamily:
                    'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                }}
              >
                {content?.headline || "Production software built for"}{" "}
                <span>{content?.highlight || "startups & growing businesses."}</span>
              </h1>

              <p className="mt-6 max-w-[50ch] text-base leading-[1.68] text-[#33302B]">
                {content?.subcopy ||
                  `${COMPANY.brandName} engineers high-performance web platforms, custom ERP systems, mobile apps, and applied AI automation — with direct engineer collaboration and full source ownership.`}
              </p>

              {/* 3 Exact Mockup Actions */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <TrackedActionLink
                  href={content?.primaryCtaLink || "/contact#contact-form"}
                  eventType="consultation"
                  ctaLocation="homepage_hero_primary"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#2F4F46] px-6 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#233C35]"
                >
                  <span>{content?.primaryCtaText || "Start a Project"}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </TrackedActionLink>

                <TrackedActionLink
                  href={whatsappHref}
                  eventType="whatsapp"
                  ctaLocation="homepage_hero_secondary"
                  external
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#CFC8BB] bg-[#EFECE4] px-5 py-2.5 text-sm font-semibold text-[#181715] transition-colors hover:border-[#2F4F46] hover:text-[#2F4F46]"
                >
                  <MessageCircle className="h-4 w-4 text-[#2F4F46]" strokeWidth={1.85} aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </TrackedActionLink>

                <Link
                  href={content?.secondaryCtaLink || "#portfolio"}
                  className="px-2 py-2 text-sm font-medium text-[#181715] underline decoration-[#C5BEB1] underline-offset-4 transition-colors hover:text-[#2F4F46] hover:decoration-[#2F4F46]"
                >
                  {content?.secondaryCtaText || "View Selected Work"}
                </Link>
              </div>
            </div>

            {/* Right Interactive Matte 3D Architectural Modular Stack */}
            <div className="lg:col-span-7 xl:col-span-7">
              <ArchitecturalStack3D />
            </div>
          </div>
        </div>

        {/* Bottom 4-Column Verified Facts Strip */}
        <div className="border-t border-[#DDD6C8] bg-[#EFECE4]">
          <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
            <dl
              aria-label="Verified company facts"
              className="grid grid-cols-2 divide-y divide-[#DDD6C8] sm:grid-cols-4 sm:divide-y-0 sm:divide-x"
            >
              {HOMEPAGE_STATS.map((stat, idx) => {
                const meta = STAT_META[stat.id] || {
                  num: `0${idx + 1}`,
                  label: stat.label.toUpperCase(),
                  note: stat.description,
                };
                return (
                  <div
                    key={stat.id}
                    className={`py-6 ${idx > 0 ? "sm:pl-7" : ""} sm:pr-6`}
                  >
                    <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
                      {meta.num} / {meta.label}
                    </dt>
                    <dd className="mt-1.5 font-heading text-2xl font-semibold tracking-[-0.03em] text-[#181715] tabular-nums">
                      {stat.value}
                    </dd>
                    <dd className="mt-0.5 text-xs text-[#57534E]">{meta.note}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>

        {/* Quiet Scroll Cue to Core Capabilities */}
        <div className="flex items-center justify-center border-t border-[#DDD6C8] bg-[#F6F3EC] py-3">
          <a
            href="#services"
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#57534E] transition-colors hover:text-[#2F4F46]"
          >
            02 / Core Capabilities ↓
          </a>
        </div>
      </section>
    </>
  );
}
