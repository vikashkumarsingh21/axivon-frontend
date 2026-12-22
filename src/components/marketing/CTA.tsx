"use client";

import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { COMPANY } from "@/lib/company";
import { getEmailMailtoLink, getPhoneTelLink, getWhatsAppUrl } from "@/config/contact";
import { trackConsultationClick, trackWhatsAppClick } from "@/lib/analytics";
import type { HomepageContent } from "@/lib/content/content-db";

interface CTAProps {
  content?: HomepageContent["closingCta"];
}

export default function CTA({ content }: CTAProps = {}) {
  const consultationHref = content?.primaryButtonLink || "/contact#contact-form";
  const whatsappHref =
    content?.secondaryButtonLink && content.secondaryButtonLink.startsWith("http")
      ? content.secondaryButtonLink
      : getWhatsAppUrl(COMPANY.contact.whatsappMessage);

  return (
    <section
      id="contact-cta"
      aria-labelledby="cta-heading"
      className="border-t border-[var(--home-line,#3b352e)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="rounded-2xl border border-[var(--home-line,#3b352e)] bg-[var(--home-surface,#25221e)] p-7 sm:p-12 lg:p-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--home-accent,#e09c6f)]">
                Start a Conversation
              </p>
              <h2
                id="cta-heading"
                className="mt-2 font-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.035em] leading-[1.1] text-[var(--home-ink,#f4efe6)]"
              >
                {content?.heading || (
                  <>
                    Let&apos;s scope your next{" "}
                    <em className="font-serif font-normal text-[var(--home-accent,#e09c6f)]">
                      digital product.
                    </em>
                  </>
                )}
              </h2>
              <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-[var(--home-body,#d6cec1)]">
                {content?.subheading ||
                  `Share your goals with ${COMPANY.brandName} and receive a written technical evaluation within ${COMPANY.contact.responseSla.toLowerCase()}.`}
              </p>

              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-[var(--home-muted,#b8ad9d)]">
                <li className="inline-flex items-center gap-2">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-[var(--home-accent,#e09c6f)]"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                  <span>No-commitment scope call</span>
                </li>
                <li className="inline-flex items-center gap-2">
                  <Clock
                    className="h-4 w-4 shrink-0 text-[var(--home-accent,#e09c6f)]"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                  <span>{COMPANY.contact.businessHours}</span>
                </li>
              </ul>
            </div>

            {/* Right Actions */}
            <div className="lg:col-span-5 flex flex-col gap-3.5">
              <Link
                href={consultationHref}
                onClick={() => trackConsultationClick("homepage_closing_cta")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--home-accent,#e09c6f)] px-7 py-3.5 text-sm font-semibold text-[var(--home-accent-ink,#181614)] transition-colors hover:bg-[var(--home-accent-hover,#eca87a)]"
              >
                <span>{content?.primaryButtonText || "Start a Project"}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick("homepage_closing_cta")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--home-line-strong,#584e43)] bg-[var(--home-band,#1f1c19)] px-7 py-3.5 text-sm font-semibold text-[var(--home-ink,#f4efe6)] transition-colors hover:border-[var(--home-accent,#e09c6f)] hover:text-[var(--home-accent,#e09c6f)]"
              >
                <MessageCircle
                  className="h-4 w-4 text-[var(--home-accent,#e09c6f)]"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
                <span>{content?.secondaryButtonText || "Chat on WhatsApp"}</span>
              </a>

              <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-[var(--home-line,#3b352e)] pt-4 text-xs sm:text-sm text-[var(--home-muted,#b8ad9d)]">
                <a
                  href={getEmailMailtoLink()}
                  className="inline-flex items-center gap-1.5 hover:text-[var(--home-accent,#e09c6f)] transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-[var(--home-accent,#e09c6f)]" aria-hidden="true" />
                  <span>{COMPANY.contact.email}</span>
                </a>
                <a
                  href={getPhoneTelLink()}
                  className="inline-flex items-center gap-1.5 hover:text-[var(--home-accent,#e09c6f)] transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-[var(--home-accent,#e09c6f)]" aria-hidden="true" />
                  <span>{COMPANY.contact.phoneDisplay}</span>
                </a>
              </div>

              <p className="text-center text-xs text-[var(--home-muted,#b8ad9d)]">
                {COMPANY.operatingModel.serviceAreaHeadline} ·{" "}
                <Link
                  href="/pricing"
                  className="underline underline-offset-4 hover:text-[var(--home-accent,#e09c6f)] transition-colors"
                >
                  View transparent pricing
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
