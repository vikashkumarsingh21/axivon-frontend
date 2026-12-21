"use client";

import Image from "next/image";
import Link from "next/link";

import { ArrowRight, Clock, Mail, MessageCircle, Rocket, Shield, Zap } from "lucide-react";
import { Badge } from "@/components/ui";
import { trackConsultationClick, trackWhatsAppClick } from "@/lib/analytics";
import type { HomepageContent } from "@/lib/content/content-db";

const WHATSAPP_LINK = "https://wa.me/919473263768";
const CONSULTATION_LINK = "/contact#contact-form";
const EMAIL = "info@axivontech.in";

const TRUST_SIGNALS = [
  { icon: Shield, label: "No-commitment consultation" },
  { icon: Zap, label: "Response within 24 hours" },
  { icon: Clock, label: "Flexible engagement models" },
];

interface CTAProps {
  content?: HomepageContent["closingCta"];
}

export default function CTA({ content }: CTAProps = {}) {
  return (
    <section
      id="contact-cta"
      className="py-14 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
    >

      <div className="mx-auto max-w-6xl relative">
        <div className="reveal-on-scroll relative overflow-hidden rounded-[2rem] border border-studio-line">
          {/* Background image */}
          <div className="absolute inset-0">
            <Image
              src="/assets/images/team-meeting.jpg"
              alt=""
              fill
              className="object-cover object-center"
              sizes="(max-width: 1280px) 100vw, 1152px"
              aria-hidden
            />
            {/* Dark overlay so text is readable */}
            <div className="absolute inset-0 bg-[#0f0f0f]/85" />

          </div>

          {/* Content */}
          <div className="relative z-10 grid grid-cols-1 gap-10 p-6 sm:p-10 lg:p-16 lg:gap-12 lg:grid-cols-2 items-center">
            {/* Left — text */}
            <div>
              <div className="mb-6 flex">
                <Badge>
                  <Rocket className="h-3.5 w-3.5 text-studio-accent" strokeWidth={2} />
                  <span className="ml-1.5">Ready To Start?</span>
                </Badge>
              </div>

              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-studio-ink sm:text-4xl lg:text-5xl">
                {content?.heading || (
                  <>
                    Let&apos;s build a digital presence that{" "}
                    <span className="text-studio-accent">earns trust.</span>
                  </>
                )}
              </h2>

              <p className="mt-5 max-w-lg text-base leading-7 text-studio-muted sm:text-lg">
                {content?.subheading ||
                  "Whether you need a website, mobile app, AI solution, or digital marketing, Axivon Technologies helps you move from idea to implementation with clarity."}
              </p>

              {/* Trust signals */}
              <ul className="mt-8 space-y-3">
                {TRUST_SIGNALS.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-3 text-sm text-studio-muted">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2a1f14] border border-[#e8a064]/20">
                      <Icon className="h-3.5 w-3.5 text-studio-accent" strokeWidth={2} />
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </div>

            {/* Right — actions */}
            <div className="flex flex-col gap-4">
              <a
                href={content?.primaryButtonLink || CONSULTATION_LINK}
                onClick={() => trackConsultationClick("homepage_closing_cta")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#e8a064] px-7 py-4 text-sm font-semibold text-[#0f0f0f] transition-all hover:bg-[#f0b07a] hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#e8a064]"
              >
                <span>{content?.primaryButtonText || "Get Free Consultation"}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </a>

              <a
                href={content?.secondaryButtonLink || WHATSAPP_LINK}
                target={content?.secondaryButtonLink?.startsWith("http") ? "_blank" : undefined}
                rel={content?.secondaryButtonLink?.startsWith("http") ? "noopener noreferrer" : undefined}
                onClick={() => trackWhatsAppClick("homepage_closing_cta")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#303030] bg-[#292622] px-7 py-4 text-sm font-semibold text-[#d4d4d4] transition-all hover:border-[rgba(232,160,100,0.4)] hover:text-studio-accent hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#e8a064]"
              >
                <MessageCircle className="h-4 w-4 text-studio-accent" strokeWidth={2} />
                <span>{content?.secondaryButtonText || "Chat On WhatsApp"}</span>
              </a>

              {/* Secondary Pricing Link */}
              <div className="pt-1 flex items-center justify-center text-center">
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-studio-accent hover:underline transition-colors"
                >
                  <span>Looking for website packages? View transparent pricing plans</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              <div className="mt-1 flex items-center justify-center gap-2 text-sm text-studio-muted">
                <a
                  href={`mailto:${EMAIL}`}
                  className="flex items-center gap-2 transition-colors hover:text-studio-accent"
                >
                  <Mail className="h-4 w-4 text-studio-accent" strokeWidth={2} />
                  {EMAIL}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
