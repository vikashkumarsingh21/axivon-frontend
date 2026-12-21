"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Check, CheckCircle2, MessageCircle, ShieldCheck, XCircle } from "lucide-react";
import type { CampaignConfig, CampaignOfferItem, CampaignStatus } from "@/config/campaigns";
import { getWhatsAppUrl } from "@/config/contact";
import {
  trackConsultationClick,
  trackSelectService,
  trackViewCampaign,
  trackWhatsAppClick,
} from "@/lib/analytics";
import { LeadCaptureForm } from "@/components/conversion/LeadCaptureForm";

interface NewYearCampaignClientProps {
  campaign: CampaignConfig;
  status: CampaignStatus;
  visibleOffers: CampaignOfferItem[];
  initialOfferId?: string;
}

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

  const handleSelectOffer = (offer: CampaignOfferItem) => {
    setSelectedOfferId(offer.id);
    trackSelectService({
      service_id: offer.slug,
      campaign_id: campaign.id,
      cta_location: "campaign_goal_selector",
    });
  };

  if (status !== "ACTIVE" || visibleOffers.length === 0) {
    const isUpcoming = status === "UPCOMING";
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#2c2822] bg-[#161513] p-8 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#3a342c] bg-[#211f1b] px-3.5 py-1.5 text-xs font-medium text-[#e8a064]">
            <Calendar className="h-3.5 w-3.5" />
            <span>{campaign.validityDisplay}</span>
          </div>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[#f3f2ef] sm:text-4xl">
            {isUpcoming ? campaign.upcomingTitle : campaign.expiredTitle}
          </h1>
          <p className="mt-4 text-base leading-7 text-[#a7a49d]">
            {isUpcoming ? campaign.upcomingMessage : campaign.expiredMessage}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-full bg-[#e8a064] px-6 py-3 text-sm font-semibold text-[#11100e] transition-colors hover:bg-[#f0b07a]"
            >
              View Standard Packages &amp; Pricing
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact#contact-form"
              onClick={() => trackConsultationClick("campaign_expired_contact")}
              className="inline-flex items-center gap-2 rounded-full border border-[#332e27] bg-[#1f1d19] px-6 py-3 text-sm font-medium text-[#e5e3de] transition-colors hover:border-[#e8a064]/50"
            >
              Start a Project Inquiry
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      {/* Audience & Goal Selector Cards */}
      <section aria-labelledby="ny27-selector-heading" className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#e8a064]">
              Step 1 · Choose Your 2027 Track
            </p>
            <h2 id="ny27-selector-heading" className="mt-2 text-2xl font-semibold text-[#f3f2ef] sm:text-3xl">
              Three focused engineering paths—select one to prefill your plan
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2d2923] bg-[#181714] px-4 py-2 text-xs text-[#b5b2aa]">
            <Calendar className="h-3.5 w-3.5 text-[#e8a064]" />
            <span>{campaign.validityDisplay}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {visibleOffers.map((offer) => {
            const isSelected = activeOffer.id === offer.id;
            return (
              <article
                key={offer.id}
                className={`flex flex-col rounded-2xl border p-6 transition-colors ${
                  isSelected
                    ? "border-[#e8a064] bg-[#1b1814]"
                    : "border-[#282520] bg-[#141311] hover:border-[#3b362e]"
                }`}
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e8a064]">
                  {offer.audienceTag}
                </span>
                <h3 className="mt-2 text-xl font-semibold text-[#f3f2ef]">
                  {offer.title}
                </h3>
                <p className="mt-2 text-sm font-medium text-[#e5e3de]">
                  {offer.startingPriceDisplay}
                </p>
                <p className="mt-1 text-xs text-[#9c9991]">{offer.timeline}</p>

                <div className="mt-4 rounded-xl border border-[#2c2720] bg-[#1e1a15] px-3.5 py-2.5 text-xs text-[#e8a064]">
                  {offer.offerBenefit}
                </div>

                <p className="mt-4 text-sm leading-6 text-[#a7a49d]">
                  {offer.summary}
                </p>

                <ul className="mt-5 space-y-2 border-t border-[#24211c] pt-4 text-xs text-[#d4d2cc]">
                  {offer.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 rounded-xl border border-[#25221d] bg-[#12110f] p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9c9991]">
                    Clear Exclusions
                  </p>
                  <ul className="mt-1.5 space-y-1 text-[11px] text-[#8d8a82]">
                    {offer.exclusions.map((ex) => (
                      <li key={ex} className="flex items-start gap-1.5">
                        <XCircle className="mt-0.5 h-3 w-3 shrink-0 text-[#7d7a72]" />
                        <span>{ex}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-col gap-2.5 pt-2 sm:flex-row">
                  <a
                    href="#campaign-inquiry-form"
                    onClick={() => handleSelectOffer(offer)}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "bg-[#e8a064] text-[#11100e] hover:bg-[#f0b07a]"
                        : "border border-[#38322a] bg-[#211e1a] text-[#f3f2ef] hover:border-[#e8a064]"
                    }`}
                  >
                    {isSelected ? "Selected Below" : "Select This Track"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    href={offer.funnelHref}
                    onClick={() =>
                      trackSelectService({
                        service_id: offer.slug,
                        campaign_id: campaign.id,
                        cta_location: "campaign_card_details",
                      })
                    }
                    className="inline-flex items-center justify-center rounded-full border border-[#2c2822] px-4 py-2.5 text-xs font-medium text-[#c8c5bd] transition-colors hover:border-[#e8a064]/50 hover:text-[#f3f2ef]"
                  >
                    Full Scope
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Preselected Lead Capture Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#2e2922] bg-[#1a1815] px-3.5 py-1.5 text-xs font-medium text-[#e8a064]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Direct Engineering Scoping
            </span>
            <h2 className="text-2xl font-semibold tracking-tight text-[#f3f2ef] sm:text-3xl">
              Lock Your 2027 Scope for{" "}
              <span className="text-[#e8a064]">{activeOffer.title}</span>
            </h2>
            <p className="text-sm leading-6 text-[#a7a49d]">
              {activeOffer.offerBenefit}. Your request enters our engineering queue immediately with
              an instant database reference number—no obligation to proceed until we review the
              written milestone scope together.
            </p>

            <ul className="space-y-2.5 text-xs text-[#d4d2cc]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Offer valid strictly during {campaign.validityDisplay}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>100% custom source code ownership after milestone completion</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Direct WhatsApp &amp; email communication with the engineering team</span>
              </li>
            </ul>

            <div className="pt-2">
              <a
                href={getWhatsAppUrl(
                  `Hi Axivon, I'm interested in the 2027 ${activeOffer.title} package.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackWhatsAppClick("ny2027_campaign_sidebar", activeOffer.slug, campaign.id)
                }
                className="inline-flex items-center gap-2 rounded-full border border-[#353028] bg-[#1e1c18] px-5 py-3 text-sm font-medium text-[#f3f2ef] transition-colors hover:border-[#e8a064]"
              >
                <MessageCircle className="h-4 w-4 text-[#e8a064]" />
                Chat Directly on WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <LeadCaptureForm
              formId="campaign-inquiry-form"
              heading={`Start Inquiry: ${activeOffer.title}`}
              subheading="Your selected track is pre-filled below. Receive a tailored timeline and cost estimate within one business day."
              defaultService={activeOffer.serviceInterest}
              campaignId={campaign.id}
              source="CAMPAIGN_NEW_YEAR_2027"
              submitLabel="Submit 2027 Launch Inquiry"
              whatsappMessage={`Hi Axivon, I'd like a quote under Build Your Digital Future 2027 for ${activeOffer.title}.`}
            />
          </div>
        </div>
      </section>
    </>
  );
}
