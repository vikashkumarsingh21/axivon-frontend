"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Calendar, Check, MessageCircle, Minus, ShieldCheck } from "lucide-react";
import type { CampaignConfig, CampaignOfferItem, CampaignStatus } from "@/config/campaigns";
import { COMPANY } from "@/lib/company";
import { getWhatsAppUrl } from "@/config/contact";
import {
  trackConsultationClick,
  trackSelectService,
  trackViewCampaign,
  trackWhatsAppClick,
} from "@/lib/analytics";
import { LeadCaptureForm } from "@/components/conversion/LeadCaptureForm";
import {
  ServiceIsometricArt,
  type ServiceArtKind,
} from "@/components/services/ServiceIsometricArt";
import {
  Campaign2027Sculpture,
  type SculptureTrackKey,
} from "@/components/campaign/Campaign2027Sculpture";
import styles from "./Campaign2027Sculpture.module.css";

interface NewYearCampaignClientProps {
  campaign: CampaignConfig;
  status: CampaignStatus;
  visibleOffers: CampaignOfferItem[];
  initialOfferId?: string;
}

const OFFER_ART: Record<string, ServiceArtKind> = {
  "business-website-development": "web",
  "custom-software-erp": "erp",
  "ai-business-automation": "ai",
};

const OFFER_PILL: Record<string, string> = {
  "business-website-development": "Starter & Business Offers",
  "custom-software-erp": "Fixed-Scope Roadmap",
  "ai-business-automation": "Applied ML & Automation",
};

export function NewYearCampaignClient({
  campaign,
  status,
  visibleOffers,
  initialOfferId,
}: NewYearCampaignClientProps) {
  const [selectedOfferId, setSelectedOfferId] = useState<string>(
    (initialOfferId && visibleOffers.some((o) => o.id === initialOfferId) && initialOfferId) ||
      visibleOffers[0]?.id ||
      campaign.offers[0]?.id ||
      ""
  );

  const activeOffer =
    visibleOffers.find((o) => o.id === selectedOfferId) ||
    visibleOffers[0] ||
    campaign.offers[0];

  useEffect(() => {
    trackViewCampaign({
      campaign_id: campaign.id,
      page_path: `/${campaign.slug}`,
      content_group: "campaign_landing",
    });
    if (initialOfferId && activeOffer?.id === initialOfferId && status === "ACTIVE") {
      trackSelectService({
        service_id: activeOffer.slug,
        campaign_id: campaign.id,
        cta_location: "campaign_url_preselection",
      });
    }
  }, [activeOffer?.id, activeOffer?.slug, campaign.id, campaign.slug, initialOfferId, status]);

  const scrollToForm = () => {
    if (typeof document === "undefined") return;
    const target = document.getElementById("campaign-inquiry-form");
    if (!target) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
  };

  const handleSelectOffer = (offer: CampaignOfferItem, shouldScroll = true) => {
    setSelectedOfferId(offer.id);
    trackSelectService({
      service_id: offer.slug,
      campaign_id: campaign.id,
      cta_location: "campaign_goal_selector",
    });
    if (shouldScroll) {
      scrollToForm();
    }
  };

  const handleSculptureTrack = (slug: SculptureTrackKey) => {
    const matched = visibleOffers.find((o) => o.slug === slug);
    if (matched) {
      handleSelectOffer(matched, false);
    }
  };

  if (status !== "ACTIVE" || visibleOffers.length === 0) {
    const isUpcoming = status === "UPCOMING";
    return (
      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:px-10">
        <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-8 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-md border border-[#DFDDD6] bg-[#EFECE4] px-3 py-1.5 font-mono text-[11px] font-medium text-[#7D4A2F]">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{campaign.validityDisplay}</span>
          </div>
          <h1
            className="mt-5 text-3xl font-semibold tracking-[-0.025em] text-[#181715] sm:text-4xl"
            style={{
              fontFamily:
                'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
            }}
          >
            {isUpcoming ? campaign.upcomingTitle : campaign.expiredTitle}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#33302B]">
            {isUpcoming ? campaign.upcomingMessage : campaign.expiredMessage}
          </p>
          <p className="mt-3 text-sm text-[#525754]">
            Active offer submissions are closed for this campaign window. Standard consultations remain open.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/pricing"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-6 py-2.5 text-sm font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37]"
            >
              <span>View Standard Pricing</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact#contact-form"
              onClick={() => trackConsultationClick("campaign_expired_contact")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#DDD6C8] bg-[#EFECE4] px-6 py-2.5 text-sm font-semibold text-[#181715] transition-colors hover:border-[#2F4F46]"
            >
              <span>Start a Standard Inquiry</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      {/* 1. Prospectus Hero + Interactive Matte 3D 2027 Sculpture */}
      <section className="bg-[#F6F3EC] pt-10 pb-12 sm:pt-14 sm:pb-16">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy Column */}
            <div className={`${styles.enter} lg:col-span-6`}>
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                  01 · Special 2027 Technology Campaign
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#DDD6C8] bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#525754]">
                  <Calendar className="h-3 w-3 text-[#7D4A2F]" aria-hidden="true" />
                  <span>Valid through Jan 31, 2027</span>
                </span>
              </div>

              <h1
                className="mt-4 text-[2.65rem] font-semibold leading-[1.03] tracking-[-0.025em] text-[#181715] sm:text-5xl lg:text-[3.85rem]"
                style={{
                  fontFamily:
                    'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                }}
              >
                Build Your <em className="italic font-normal">Digital Future 2027.</em>
              </h1>

              <p className="mt-5 max-w-[56ch] text-base leading-[1.7] text-[#33302B]">
                Axivon Technologies launches the New Year 2027 prospectus: fixed-scope
                business websites, customized ERP platforms, and applied AI workflows
                engineered for growing teams — with direct engineer collaboration, clear
                milestones, and full source code ownership.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    trackConsultationClick("ny2027_hero_primary");
                    scrollToForm();
                  }}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-6 py-2.5 text-sm font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F3EC]"
                >
                  <span>Claim Consultation</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <Link
                  href="/pricing"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#181715] transition-colors hover:border-[#2F4F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F3EC]"
                >
                  <span>View Rate Sheet</span>
                  <ArrowUpRight className="h-4 w-4 text-[#525754]" aria-hidden="true" />
                </Link>

                <a
                  href={getWhatsAppUrl(
                    "Hi Axivon, I'd like to discuss the Build Your Digital Future 2027 launch offer."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackWhatsAppClick("ny2027_hero_secondary", activeOffer.slug, campaign.id)
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#181715] underline decoration-[#C8C0B2] underline-offset-4 transition-colors hover:text-[#2F4F46] hover:decoration-[#2F4F46]"
                >
                  <MessageCircle className="h-4 w-4 text-[#2F4F46]" aria-hidden="true" />
                  <span>Or chat on WhatsApp</span>
                </a>
              </div>

              <p className="mt-5 font-mono text-[11px] text-[#525754]">
                No hidden costs · Milestone billing · {campaign.validityDisplay}
              </p>
            </div>

            {/* Right Interactive 2027 Matte Sculpture */}
            <div className="lg:col-span-6">
              <Campaign2027Sculpture
                activeSlug={activeOffer.slug}
                onSelectTrack={handleSculptureTrack}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Objective Selector Band (3 Horizontal Cards matching mockup) */}
      <section
        id="tracks"
        aria-labelledby="ny27-selector-heading"
        className="border-t border-[#DFDDD6] bg-[#EFECE4] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <p
            id="ny27-selector-heading"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525754]"
          >
            02 / Select Your 2027 Objective — Choose a Service for Pre-Filled Quote
          </p>

          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {visibleOffers.map((offer, idx) => {
              const isSelected = activeOffer.id === offer.id;
              const artKind = OFFER_ART[offer.slug] || "web";
              const pillLabel = OFFER_PILL[offer.slug] || "Approved Scope";

              return (
                <article
                  key={offer.id}
                  className={`group flex h-full flex-col justify-between rounded-xl bg-[#FFFFFF] p-5 transition-colors duration-200 ${
                    isSelected
                      ? "border-2 border-[#2F4F46]"
                      : "border border-[#DDD6C8] hover:border-[#B8AF9F]"
                  }`}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectOffer(offer)}
                    className="flex w-full items-start gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 rounded-lg"
                  >
                    <div className="hidden w-[92px] shrink-0 overflow-hidden sm:block">
                      <div className="origin-top-left scale-[0.58] -mb-14 -mr-14">
                        <ServiceIsometricArt kind={artKind} />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
                          0{idx + 1} / {offer.title.replace(" Development", "")}
                        </span>
                        {isSelected && (
                          <span className="rounded bg-[#2F4F46] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-[#F7F6F2]">
                            Selected
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs font-medium text-[#525754]">
                        {offer.audienceTag}
                      </p>

                      <p className="mt-2 text-xs leading-relaxed text-[#33302B]">
                        {offer.summary}
                      </p>

                      <p className="mt-2 font-mono text-[11px] font-semibold text-[#181715]">
                        {offer.startingPriceDisplay}
                      </p>

                      <span className="mt-3 inline-flex rounded-md border border-[#DFDDD6] bg-[#EFECE4] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#525754]">
                        {pillLabel}
                      </span>
                    </div>
                  </button>

                  {/* Compact Inclusions / Exclusions Expandable Detail Row */}
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#EAE5DA] pt-3 text-xs">
                    <button
                      type="button"
                      onClick={() => handleSelectOffer(offer)}
                      className="inline-flex items-center gap-1 font-semibold text-[#2F4F46] transition-colors hover:text-[#181715]"
                    >
                      <span>{isSelected ? "Pre-filled below" : "Select & quote"}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <Link
                      href={offer.funnelHref}
                      onClick={() =>
                        trackSelectService({
                          service_id: offer.slug,
                          campaign_id: campaign.id,
                          cta_location: "campaign_card_details",
                        })
                      }
                      className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#525754] transition-colors hover:text-[#181715]"
                    >
                      Scope details
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Transparent Selected-Track Inclusions & Exclusions Bar */}
          <div className="mt-6 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
                  Active Track Benefit
                </p>
                <p className="mt-1.5 text-sm font-semibold text-[#181715]">
                  {activeOffer.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#33302B]">
                  {activeOffer.offerBenefit}. Timeline: {activeOffer.timeline}.
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#2F4F46]">
                  Included Deliverables
                </p>
                <ul className="mt-1.5 space-y-1.5 text-xs text-[#33302B]">
                  {activeOffer.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2F4F46]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#525754]">
                  Explicit Exclusions
                </p>
                <ul className="mt-1.5 space-y-1.5 text-xs text-[#525754]">
                  {activeOffer.exclusions.map((ex) => (
                    <li key={ex} className="flex items-start gap-2">
                      <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A5B3A]" aria-hidden="true" />
                      <span>{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Embedded Lead Capture Form (Pre-filled by selected objective) */}
      <section
        aria-labelledby="ny27-enquiry-heading"
        className="border-t border-[#DFDDD6] bg-[#F6F3EC] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-5">
              <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>03 // Request Written Scope</span>
              </p>
              <h2
                id="ny27-enquiry-heading"
                className="text-3xl font-semibold leading-[1.1] tracking-[-0.025em] text-[#181715] sm:text-4xl"
                style={{
                  fontFamily:
                    'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                }}
              >
                Request your 2027 plan for{" "}
                <em className="italic font-normal text-[#2F4F46]">
                  {activeOffer.title}.
                </em>
              </h2>
              <p className="text-sm leading-relaxed text-[#33302B] sm:text-base">
                {activeOffer.offerBenefit}. Your enquiry receives a database reference
                immediately and a written engineering review within{" "}
                {COMPANY.contact.responseSla.toLowerCase()}.
              </p>

              <ul className="space-y-2.5 text-sm text-[#525754]">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-[#2F4F46]" aria-hidden="true" />
                  <span>{campaign.validityDisplay}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-[#2F4F46]" aria-hidden="true" />
                  <span>100% custom source code ownership after final milestone</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-[#2F4F46]" aria-hidden="true" />
                  <span>{COMPANY.operatingModel.serviceAreaHeadline}</span>
                </li>
              </ul>

              <div className="pt-2">
                <a
                  href={getWhatsAppUrl(
                    `Hi Axivon, I'm interested in the Build Your Digital Future 2027 offer for ${activeOffer.title}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackWhatsAppClick("ny2027_campaign_sidebar", activeOffer.slug, campaign.id)
                  }
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#181715] transition-colors hover:border-[#2F4F46]"
                >
                  <MessageCircle className="h-4 w-4 text-[#2F4F46]" aria-hidden="true" />
                  <span>Chat Directly on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <LeadCaptureForm
                formId="campaign-inquiry-form"
                heading={`Claim Offer: ${activeOffer.title}`}
                subheading="Your selected service track is preselected below. Share your goals and timeline for a written estimate."
                defaultService={activeOffer.serviceInterest}
                campaignId={campaign.id}
                source="CAMPAIGN_NEW_YEAR_2027"
                submitLabel="Claim Offer / Request Consultation"
                whatsappMessage={`Hi Axivon, I'd like a quote under Build Your Digital Future 2027 for ${activeOffer.title}.`}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
