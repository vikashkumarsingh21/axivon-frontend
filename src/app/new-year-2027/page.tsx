import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import {
  getCampaignStatus,
  getVisibleCampaignOffers,
  NEW_YEAR_2027_CAMPAIGN,
  resolveCampaignOfferFromParam,
} from "@/config/campaigns";
import { COMPANY } from "@/lib/company";
import { portfolioProjects } from "@/data/portfolio";
import { normalizePortfolioOriginKey } from "@/lib/portfolio/classification";
import { createPageMetadata } from "@/lib/seo/metadata";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import ServiceFAQSchema from "@/components/seo/ServiceFAQSchema";
import { ReadingProgressHairline } from "@/components/marketing/EditorialMotion";
import { NewYearCampaignClient } from "@/components/campaign/NewYearCampaignClient";
import { CampaignFAQSection } from "@/components/campaign/CampaignFAQSection";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const status = getCampaignStatus(NEW_YEAR_2027_CAMPAIGN);
  return createPageMetadata({
    title:
      status === "ACTIVE"
        ? "Build Your Digital Future 2027 | Website, ERP & AI Launch"
        : "Build Your Digital Future 2027 (Campaign Archive)",
    description:
      status === "ACTIVE"
        ? "Launch your 2027 business website, custom software/ERP platform, or AI automation workflow with Axivon Technologies. Valid Dec 20, 2026 – Jan 31, 2027."
        : "The seasonal 2027 launch campaign has concluded. Explore Axivon Technologies standard transparent pricing packages and engineering services.",
    path: "/new-year-2027",
    noindex: status !== "ACTIVE",
  });
}

const DELIVERY_STEPS = [
  {
    step: "01",
    title: "Discovery",
    detail:
      "We clarify business goals, target users, operational bottlenecks, and existing tools before proposing any build.",
  },
  {
    step: "02",
    title: "Scope",
    detail:
      "Exact pages, roles, integrations, exclusions, and realistic delivery ranges are documented in plain language.",
  },
  {
    step: "03",
    title: "Proposal",
    detail:
      "You receive a written milestone quote covering deliverables, timeline, ownership, and post-launch support window.",
  },
  {
    step: "04",
    title: "Build",
    detail:
      "Iterative engineering in Next.js, TypeScript, and PostgreSQL with private staging previews and direct engineer updates.",
  },
  {
    step: "05",
    title: "QA & Launch",
    detail:
      "Functional testing, responsive & WCAG 2.2 AA accessibility checks, live deployment, and clean source code handover.",
  },
] as const;

function getOriginBadge(classification: string): { label: string; className: string } {
  const key = normalizePortfolioOriginKey(classification);
  if (key === "internal") {
    return {
      label: "Internal",
      className:
        "inline-flex items-center rounded-md border border-[#C3D3CD] bg-[#EBF1EE] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#2F4F46]",
    };
  }
  if (key === "academic" || key === "hackathon") {
    return {
      label: "Academic/Hackathon",
      className:
        "inline-flex items-center rounded-md border border-[#D7CFC1] bg-[#EFECE4] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#5C5346]",
    };
  }
  return {
    label: "Client",
    className:
      "inline-flex items-center rounded-md border border-[#DEC7B7] bg-[#F6ECE5] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7D4A2F]",
  };
}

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

  const proofProjects = portfolioProjects.slice(0, 4).map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    classification: p.classification,
    industry: p.industry,
    shortDescription: p.shortDescription,
    liveUrl: p.liveUrl,
  }));

  return (
    <div
      className="min-h-screen bg-[#F6F3EC] text-[#181715]"
      style={
        {
          "--home-bg": "#FFFFFF",
          "--home-surface": "#FFFFFF",
          "--home-surface-hover": "#FAF8F4",
          "--home-band": "#EFECE4",
          "--home-ink": "#181715",
          "--home-body": "#33302B",
          "--home-muted": "#525754",
          "--home-line": "#DFDDD6",
          "--home-line-strong": "#C8C0B2",
          "--home-accent": "#2F4F46",
          "--home-accent-hover": "#243E37",
          "--home-accent-ink": "#F7F6F2",
          "--home-accent-soft": "#EBF1EE",
          "--home-accent-border": "#C3D3CD",
        } as React.CSSProperties
      }
    >
      <ReadingProgressHairline />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: COMPANY.canonicalUrl },
          { name: NEW_YEAR_2027_CAMPAIGN.name, url: `${COMPANY.canonicalUrl}/new-year-2027` },
        ]}
      />
      <ServiceFAQSchema faqs={[...NEW_YEAR_2027_CAMPAIGN.faqs]} />

      <NewYearCampaignClient
        campaign={NEW_YEAR_2027_CAMPAIGN}
        status={status}
        visibleOffers={visibleOffers}
        initialOfferId={initialOfferId}
      />

      {status === "ACTIVE" && (
        <>
          {/* 4. 5-Step Delivery Process */}
          <section
            aria-labelledby="ny27-process-heading"
            className="border-t border-[#DFDDD6] bg-[#EFECE4] py-16 sm:py-20"
          >
            <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
              <div className="mb-10 max-w-2xl">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                  04 // 5-Step Delivery Process
                </p>
                <h2
                  id="ny27-process-heading"
                  className="mt-2 text-3xl font-semibold leading-[1.1] tracking-[-0.025em] text-[#181715] sm:text-4xl"
                  style={{
                    fontFamily:
                      'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                  }}
                >
                  From first brief to{" "}
                  <em className="italic font-normal text-[#2F4F46]">
                    verified launch.
                  </em>
                </h2>
              </div>

              <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {DELIVERY_STEPS.map((item) => (
                  <li
                    key={item.step}
                    className="flex h-full flex-col rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-5"
                  >
                    <span className="font-mono text-xs font-semibold text-[#7D4A2F]">
                      {item.step}
                    </span>
                    <h3 className="mt-2 font-heading text-base font-semibold text-[#181715]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#33302B] sm:text-sm">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* 5. Verified Portfolio Proof */}
          <section
            aria-labelledby="ny27-proof-heading"
            className="border-t border-[#DFDDD6] bg-[#F6F3EC] py-16 sm:py-20"
          >
            <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
              <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#DFDDD6] pb-6 sm:flex-row sm:items-end">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                    05 // Verified Proof
                  </p>
                  <h2
                    id="ny27-proof-heading"
                    className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#181715] sm:text-3xl"
                    style={{
                      fontFamily:
                        'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                    }}
                  >
                    Approved portfolio projects
                  </h2>
                  <p className="mt-1.5 text-sm text-[#525754]">
                    Every project is labeled honestly by engagement origin — no synthetic
                    case studies or inflated metrics.
                  </p>
                </div>
                <Link
                  href="/portfolio"
                  className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#2F4F46] underline decoration-[#C3D3CD] underline-offset-4 transition-colors hover:text-[#181715]"
                >
                  <span>View full portfolio</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {proofProjects.map((project) => {
                  const badge = getOriginBadge(project.classification);
                  return (
                    <article
                      key={project.id}
                      className="flex h-full flex-col justify-between rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5 text-xs">
                          <span className={badge.className}>{badge.label}</span>
                          <span className="text-[#525754]">{project.industry}</span>
                        </div>
                        <h3 className="mt-3 font-heading text-lg font-semibold text-[#181715]">
                          <Link
                            href={`/portfolio/${project.slug}`}
                            className="transition-colors hover:text-[#2F4F46]"
                          >
                            {project.title}
                          </Link>
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#33302B]">
                          {project.shortDescription}
                        </p>
                      </div>
                      <div className="mt-5 flex items-center gap-5 border-t border-[#EAE5DA] pt-4 text-xs font-semibold">
                        <Link
                          href={`/portfolio/${project.slug}`}
                          className="inline-flex items-center gap-1 text-[#2F4F46] transition-colors hover:text-[#181715]"
                        >
                          <span>Read case study</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#525754] transition-colors hover:text-[#181715]"
                          >
                            <span>Live site</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 6. Campaign FAQs */}
          <CampaignFAQSection faqs={NEW_YEAR_2027_CAMPAIGN.faqs} />
        </>
      )}
    </div>
  );
}
