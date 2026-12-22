import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { ReadingProgressHairline } from "@/components/marketing/EditorialMotion";
import { ContactDeskReliefArt } from "@/components/contact/ContactDeskReliefArt";
import { LeadCaptureForm } from "@/components/conversion/LeadCaptureForm";
import ContactFAQ from "@/components/contact/ContactFAQ";
import { COMPANY } from "@/lib/company";
import { getEmailMailtoLink, getPhoneTelLink } from "@/config/contact";
import { getPublishedFaqs } from "@/lib/content/content-db";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Contact Us",
  description:
    "Start a technical conversation with Axivon Technologies for web platforms, custom software/ERP, mobile apps, or AI automation. Direct engineer engagement and 24-hour SLA.",
  path: "/contact",
  keywords: [
    "Contact Axivon",
    "Hire Developers India",
    "Software Consultation",
    "Web Development Inquiry",
  ],
});

const CHANNEL_LEDGER = [
  {
    index: "01",
    label: "Direct Email",
    value: COMPANY.contact.email,
    href: getEmailMailtoLink(),
  },
  {
    index: "02",
    label: "Phone & WhatsApp",
    value: COMPANY.contact.phoneDisplay,
    href: getPhoneTelLink(),
  },
  {
    index: "03",
    label: "SLA Response",
    value: "24-hour business-day turnaround",
    href: null,
  },
  {
    index: "04",
    label: "Global Delivery",
    value: "Remote-First, Pan-India & International",
    href: null,
  },
] as const;

const INQUIRY_FLOW = [
  { num: "01", label: "Brief Inquiry" },
  { num: "02", label: "Discovery Call" },
  { num: "03", label: "Scoped Proposal" },
] as const;

const TRUST_STRIP = [
  {
    index: "01 / Response SLA",
    value: "24h Turnaround",
    detail: "Direct engineer review",
  },
  {
    index: "02 / Project Scope",
    value: "Fixed-Fee Roadmap",
    detail: "Clear milestones & exclusions",
  },
  {
    index: "03 / Source Transfer",
    value: "100% IP Ownership",
    detail: "Full repositories & assets",
  },
  {
    index: "04 / Engagement",
    value: "No Middlemen",
    detail: "Direct GitHub & call access",
  },
] as const;

export default async function ContactPage() {
  const faqs = await getPublishedFaqs("ALL", "CONTACT");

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
          { name: "Home", url: "/" },
          { name: "Contact", url: "/contact" },
        ]}
      />

      {/* Two-Column Editorial Contact Hero & Intake Card */}
      <section className="mx-auto max-w-[90rem] px-5 pt-12 pb-16 sm:px-8 sm:pt-16 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Masthead, Channel Ledger + Relief Visual, 3-Step Flow */}
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
              01 · Contact &amp; Project Inquiry — Direct Engineer Engagement
            </p>

            <h1
              className="mt-4 max-w-[16ch] text-[2.65rem] font-semibold leading-[1.03] tracking-[-0.025em] text-[#181715] sm:text-5xl lg:text-[3.75rem]"
              style={{
                fontFamily:
                  'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
              }}
            >
              Start a technical conversation.
            </h1>

            <p className="mt-5 max-w-[54ch] text-base leading-[1.7] text-[#33302B]">
              Whether you are scoping a web platform, a custom ERP, or an applied AI
              workflow, you talk directly with the engineers who build your software. No
              sales fluff, full source ownership.
            </p>

            {/* Matte Desk Relief + Direct Channel Ledger Card */}
            <div className="mt-8 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-5 sm:p-6">
              <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
                <figure className="flex flex-col items-center rounded-lg border border-[#EAE5DA] bg-[#FAF8F4] p-4 sm:col-span-5">
                  <ContactDeskReliefArt />
                  <figcaption className="mt-2 text-center font-mono text-[10px] text-[#525754]">
                    Fig. 01 — Engineering intake desk
                  </figcaption>
                </figure>

                <dl className="space-y-3.5 sm:col-span-7">
                  {CHANNEL_LEDGER.map((item) => (
                    <div key={item.index}>
                      <dt className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D4A2F]">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#9A5B3A]"
                        />
                        <span>
                          {item.index} // {item.label}
                        </span>
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium text-[#181715]">
                        {item.href ? (
                          <a
                            href={item.href}
                            className="transition-colors hover:text-[#2F4F46] hover:underline underline-offset-4"
                          >
                            {item.value}
                          </a>
                        ) : (
                          item.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* 3-Step Inquiry Flow */}
            <ol
              aria-label="Inquiry process"
              className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-[#181715]"
            >
              {INQUIRY_FLOW.map((step, idx) => (
                <li key={step.num} className="inline-flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#7D4A2F]">
                    {step.num}
                  </span>
                  <span>{step.label}</span>
                  {idx < INQUIRY_FLOW.length - 1 && (
                    <ArrowRight
                      className="ml-1 h-3.5 w-3.5 text-[#B8AF9F]"
                      aria-hidden="true"
                    />
                  )}
                </li>
              ))}
            </ol>
          </div>

          {/* Right Column: Elevated Matte Project Inquiry Card */}
          <div className="lg:col-span-6">
            <LeadCaptureForm
              formId="contact-form"
              heading="Project Inquiry"
              subheading="Tell us about your project requirements to get scoped options."
              defaultService="Custom Software & ERP"
              source="CONTACT_PAGE"
              submitLabel="Send Inquiry"
              className="border-[#DDD6C8] bg-[#FFFFFF] shadow-[0_8px_24px_rgba(24,23,21,0.04)]"
            />
          </div>
        </div>
      </section>

      {/* Bottom 4-Column Trust Ledger */}
      <section
        aria-label="Delivery guarantees"
        className="border-y border-[#DFDDD6] bg-[#EFECE4]"
      >
        <div className="mx-auto grid max-w-[90rem] grid-cols-2 gap-6 px-5 py-9 sm:px-8 lg:grid-cols-4 lg:px-10">
          {TRUST_STRIP.map((item) => (
            <div key={item.index}>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#525754]">
                {item.index}
              </p>
              <p className="mt-1 font-heading text-lg font-semibold tracking-[-0.015em] text-[#181715]">
                {item.value}
              </p>
              <p className="mt-0.5 text-xs text-[#525754]">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Published Contact FAQs */}
      {faqs && faqs.length > 0 && <ContactFAQ faqs={faqs} />}
    </div>
  );
}
