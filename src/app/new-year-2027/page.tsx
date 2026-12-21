import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, ExternalLink } from "lucide-react";
import {
  getCampaignStatus,
  getVisibleCampaignOffers,
  NEW_YEAR_2027_CAMPAIGN,
  resolveCampaignOfferFromParam,
} from "@/config/campaigns";
import { portfolioProjects } from "@/data/portfolio";
import { createPageMetadata } from "@/lib/seo/metadata";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import ServiceFAQSchema from "@/components/seo/ServiceFAQSchema";
import { NewYearCampaignClient } from "@/components/campaign/NewYearCampaignClient";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const status = getCampaignStatus(NEW_YEAR_2027_CAMPAIGN);
  return createPageMetadata({
    title:
      status === "ACTIVE"
        ? "Build Your Digital Future 2027 | Business Website, ERP & AI Launch"
        : "Build Your Digital Future 2027 (Campaign Archive)",
    description:
      status === "ACTIVE"
        ? "Launch your 2027 business website, custom software/ERP portal, or AI automation workflow with Axivon Technologies. Valid Dec 20, 2026 – Jan 31, 2027."
        : "The seasonal 2027 launch campaign has concluded. Explore Axivon Technologies standard transparent pricing packages and software engineering services.",
    path: "/new-year-2027",
    noindex: status !== "ACTIVE",
  });
}

const DELIVERY_MILESTONES = [
  {
    step: "01",
    title: "Discovery & Scope Sheet",
    detail:
      "We clarify pages, roles, payment/integrations, and explicit exclusions before writing code.",
  },
  {
    step: "02",
    title: "Architecture & UI Layout",
    detail:
      "Database schemas, SEO routes, and matte responsive wireframes are reviewed directly with you.",
  },
  {
    step: "03",
    title: "Engineering & Automated QA",
    detail:
      "Modular TypeScript, role guards, mobile testing, and server-validated inquiry/payment flows.",
  },
  {
    step: "04",
    title: "Launch & Post-Launch Support",
    detail:
      "Clean production deployment, sitemap verification, and included warranty handover.",
  },
] as const;

interface NewYear2027PageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default async function NewYear2027CampaignPage({ searchParams }: NewYear2027PageProps) {
  const resolvedParams = searchParams ? await searchParams : {};
  const rawSelection =
    (typeof resolvedParams.track === "string" && resolvedParams.track) ||
    (typeof resolvedParams.service === "string" && resolvedParams.service) ||
    (typeof resolvedParams.offer === "string" && resolvedParams.offer) ||
    undefined;

  const now = new Date();
  const status = getCampaignStatus(NEW_YEAR_2027_CAMPAIGN, now);
  const visibleOffers = getVisibleCampaignOffers(NEW_YEAR_2027_CAMPAIGN, now);
  const initialOfferId = resolveCampaignOfferFromParam(rawSelection, visibleOffers);
  const proofProjects = portfolioProjects.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#11100e] pt-28 pb-20 text-[#f3f2ef]">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: NEW_YEAR_2027_CAMPAIGN.name, url: "/new-year-2027" },
        ]}
      />
      <ServiceFAQSchema faqs={[...NEW_YEAR_2027_CAMPAIGN.faqs]} />

      {status === "ACTIVE" ? (
        <>
          {/* Answer-First Campaign Hero */}
          <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-[#2a2721] bg-[#161513] p-8 sm:p-12">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center rounded-full border border-[#3a332a] bg-[#211d17] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#e8a064]">
                  {NEW_YEAR_2027_CAMPAIGN.badgeText}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#b5b2aa]">
                  <Calendar className="h-3.5 w-3.5 text-[#e8a064]" />
                  {NEW_YEAR_2027_CAMPAIGN.validityDisplay}
                </span>
              </div>

              <h1 className="mt-5 max-w-4xl text-3xl font-semibold tracking-tight text-[#f3f2ef] sm:text-5xl">
                {NEW_YEAR_2027_CAMPAIGN.headline}
              </h1>

              <p className="mt-5 max-w-3xl text-base leading-7 text-[#b3b0a9] sm:text-lg">
                {NEW_YEAR_2027_CAMPAIGN.subheadline}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#campaign-inquiry-form"
                  className="inline-flex items-center gap-2 rounded-full bg-[#e8a064] px-6 py-3 text-sm font-semibold text-[#11100e] transition-colors hover:bg-[#f0b07a]"
                >
                  Select Your 2027 Track
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-2 rounded-full border border-[#332e27] bg-[#1e1c18] px-6 py-3 text-sm font-medium text-[#e5e3de] transition-colors hover:border-[#e8a064]/50"
                >
                  Compare Full Web Pricing
                </Link>
              </div>
            </div>
          </section>

          <NewYearCampaignClient
            campaign={NEW_YEAR_2027_CAMPAIGN}
            status={status}
            visibleOffers={visibleOffers}
            initialOfferId={initialOfferId}
          />

          {/* Delivery Timeline */}
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-semibold text-[#f3f2ef] sm:text-3xl">
              How Every 2027 Project Moves From Discovery to Launch
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {DELIVERY_MILESTONES.map((m) => (
                <div
                  key={m.step}
                  className="rounded-2xl border border-[#26231e] bg-[#151412] p-5"
                >
                  <span className="font-mono text-xs font-semibold text-[#e8a064]">
                    Phase {m.step}
                  </span>
                  <h3 className="mt-2 text-base font-semibold text-[#f3f2ef]">{m.title}</h3>
                  <p className="mt-2 text-xs leading-5 text-[#a7a49d]">{m.detail}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Verified Portfolio Proof */}
          <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-2xl font-semibold text-[#f3f2ef]">
                  Selected Engineering &amp; Client Proof
                </h2>
                <p className="mt-1 text-xs text-[#9c9991]">
                  Labeled transparently by engagement origin (Client Project, Internal Platform, or Prototype).
                </p>
              </div>
              <Link href="/portfolio" className="text-xs font-semibold text-[#e8a064] hover:underline">
                View All Portfolio Case Studies
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {proofProjects.map((project) => (
                <article
                  key={project.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#26231e] bg-[#151412] p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-full border border-[#3a332a] bg-[#211d17] px-2.5 py-0.5 font-medium text-[#e8a064]">
                        {project.classification}
                      </span>
                      <span className="text-[#9c9991]">{project.industry}</span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-[#f3f2ef]">{project.title}</h3>
                    <p className="mt-2 text-xs leading-5 text-[#a7a49d]">
                      {project.shortDescription}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-4 border-t border-[#23201b] pt-3 text-xs font-medium">
                    <Link
                      href={`/portfolio/${project.slug}`}
                      className="inline-flex items-center gap-1 text-[#e8a064] hover:underline"
                    >
                      Case Study
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#b5b2aa] hover:text-[#f3f2ef]"
                      >
                        Live Site
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Offer FAQs */}
          <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-semibold text-[#f3f2ef]">
              Frequently Asked Questions
            </h2>
            <div className="mt-5 space-y-4">
              {NEW_YEAR_2027_CAMPAIGN.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-[#26231e] bg-[#151412] p-5"
                >
                  <h3 className="text-base font-semibold text-[#f3f2ef]">{faq.question}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#a7a49d]">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : (
        <NewYearCampaignClient
          campaign={NEW_YEAR_2027_CAMPAIGN}
          status={status}
          visibleOffers={[]}
        />
      )}
    </div>
  );
}
