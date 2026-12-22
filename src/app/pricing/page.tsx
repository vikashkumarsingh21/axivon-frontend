import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createPageMetadata } from "@/lib/seo/metadata";
import { serializeJsonLd } from "@/lib/seo/serialize-json-ld";
import { ReadingProgressHairline } from "@/components/marketing/EditorialMotion";
import { PricingInteractiveCatalog } from "@/components/pricing/PricingInteractiveCatalog";
import PricingComparison from "@/components/pricing/PricingComparison";
import PricingFAQSection from "@/components/pricing/PricingFAQSection";
import { TrackedActionLink } from "@/components/conversion/TrackedCtaLink";
import { COMPANY } from "@/lib/company";
import { getEmailMailtoLink, getPhoneTelLink, getWhatsAppUrl } from "@/config/contact";
import { PRICING_FAQS, PRICING_PAYMENT_MILESTONES } from "@/config/pricing";

export const metadata: Metadata = createPageMetadata({
  title: "Pricing & Website Development Packages",
  description:
    "Transparent 4-tier pricing from Axivon Technologies: Starter Website (₹7,999), Business / Premium (₹15,000), E-Commerce (₹27,999), and Custom Web App / SaaS (₹50,000+). Clear inclusions, exclusions, and post-launch support.",
  path: "/pricing",
  keywords: [
    "Website Development Packages",
    "Web Design Pricing India",
    "E-Commerce Website Cost India",
    "Custom SaaS Development Pricing",
    "Axivon Technologies Pricing",
  ],
});

export default function PricingPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PRICING_FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F6F3EC] text-[#181715]">
      <ReadingProgressHairline />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Pricing & Packages", url: "/pricing" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />

      {/* 1. Masthead, Single Engagement / Retainer Toggle, 4 Approved Tiers & Transparency Ledger */}
      <PricingInteractiveCatalog />

      {/* 2. Detailed Feature & Exclusion Matrix */}
      <PricingComparison />

      {/* 3. Transparent Payment Terms & Milestones */}
      <section
        id="payment-terms"
        aria-labelledby="payment-terms-heading"
        className="border-t border-[#DFDDD6] bg-[#EFECE4] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <div className="mb-10 flex flex-col gap-4 border-b border-[#DDD6C8] pb-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                04 // Payment Terms &amp; Ownership
              </p>
              <h2
                id="payment-terms-heading"
                className="mt-2 text-3xl font-semibold leading-[1.1] tracking-[-0.025em] text-[#181715] sm:text-4xl"
                style={{
                  fontFamily:
                    'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                }}
              >
                Milestone-based billing tied to{" "}
                <em className="italic font-normal text-[#2F4F46]">verified progress.</em>
              </h2>
              <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-[#33302B]">
                Every engagement is governed by a written scope document confirming
                deliverables, exclusions, and invoice checkpoints before work begins.
              </p>
            </div>
            <Link
              href="/payment-terms"
              className="inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-semibold text-[#2F4F46] underline decoration-[#C3D3CD] underline-offset-4 transition-colors hover:text-[#181715] md:self-end"
            >
              <span>Read full Payment Terms</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ol className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {PRICING_PAYMENT_MILESTONES.map((stage) => (
              <li
                key={stage.step}
                className="flex h-full flex-col justify-between rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-[#7D4A2F]">
                    Stage {stage.step}
                  </span>
                  <h3 className="mt-2 font-heading text-lg font-semibold text-[#181715]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#33302B]">
                    {stage.description}
                  </p>
                </div>
                <p className="mt-5 border-t border-[#EAE5DA] pt-3.5 font-mono text-[11px] font-medium text-[#525754]">
                  {stage.note}
                </p>
              </li>
            ))}
          </ol>

          <p className="mt-6 text-xs leading-relaxed text-[#525754]">
            Note: All package rates exclude applicable taxes, domain registration, and
            third-party API/subscription charges (payment gateway transaction fees,
            email/map services, or external SaaS licenses). Tier 3 and Tier 4 exclude
            production hosting so accounts stay billed directly to your organization.
          </p>
        </div>
      </section>

      {/* 4. Pricing FAQs */}
      <PricingFAQSection />

      {/* 5. Quiet Conversion Closing Block */}
      <section className="border-t border-[#DFDDD6] bg-[#EFECE4] py-16 sm:py-20">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-7 sm:p-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
              <div className="lg:col-span-7">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                  Need a Written Estimate?
                </p>
                <h2
                  className="mt-2 text-3xl font-semibold leading-[1.1] tracking-[-0.025em] text-[#181715] sm:text-4xl"
                  style={{
                    fontFamily:
                      'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                  }}
                >
                  Not sure which tier fits your{" "}
                  <em className="italic font-normal text-[#2F4F46]">project scope?</em>
                </h2>
                <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-[#33302B]">
                  Share your requirements and receive a written evaluation with exact
                  inclusions, exclusions, and timeline within{" "}
                  {COMPANY.contact.responseSla.toLowerCase()}.
                </p>
                <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-[#525754]">
                  <li className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#2F4F46]" aria-hidden="true" />
                    <span>100% source code ownership</span>
                  </li>
                  <li className="inline-flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-[#2F4F46]" aria-hidden="true" />
                    <span>{COMPANY.contact.businessHours}</span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col gap-3.5 lg:col-span-5">
                <TrackedActionLink
                  href="/contact#contact-form"
                  eventType="consultation"
                  ctaLocation="pricing_bottom_cta"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-7 py-3 text-sm font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2"
                >
                  <span>Get a Scoped Quote</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </TrackedActionLink>

                <TrackedActionLink
                  href={getWhatsAppUrl("Hi Axivon, I would like a scoped quote for my project.")}
                  eventType="whatsapp"
                  ctaLocation="pricing_bottom_cta"
                  external
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[#DDD6C8] bg-[#EFECE4] px-7 py-3 text-sm font-semibold text-[#181715] transition-colors hover:border-[#2F4F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2"
                >
                  <MessageCircle className="h-4 w-4 text-[#2F4F46]" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </TrackedActionLink>

                <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-[#EAE5DA] pt-4 text-xs text-[#525754] sm:text-sm">
                  <a
                    href={getEmailMailtoLink()}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#181715]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#7D4A2F]" aria-hidden="true" />
                    <span>{COMPANY.contact.email}</span>
                  </a>
                  <TrackedActionLink
                    href={getPhoneTelLink()}
                    eventType="phone"
                    ctaLocation="pricing_bottom_cta"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#181715]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#7D4A2F]" aria-hidden="true" />
                    <span>{COMPANY.contact.phoneDisplay}</span>
                  </TrackedActionLink>
                </div>

                <p className="text-center text-xs text-[#525754]">
                  {COMPANY.operatingModel.serviceAreaHeadline}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
