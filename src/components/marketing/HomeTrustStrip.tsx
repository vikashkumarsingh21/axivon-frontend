"use client";

import React from "react";
import { UserCheck, MessageSquare, Clock, Code2, Globe } from "lucide-react";
import { COMPANY } from "@/lib/company";
import { getWhatsAppUrl } from "@/config/contact";
import { trackWhatsAppClick } from "@/lib/analytics";

interface TrustPillar {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description: string;
  meta: string;
  href?: string;
}

const leadFounder = COMPANY.founders[0];

const TRUST_PILLARS: TrustPillar[] = [
  {
    icon: UserCheck,
    title: "Founder-Led Delivery",
    description: `Architecture and scope reviews are led directly by ${leadFounder.name} (${leadFounder.role}) — no sales-to-junior handoff.`,
    meta: "Direct Oversight",
  },
  {
    icon: Clock,
    title: "Written Evaluation in 1 Day",
    description: `Share your goals and receive a scoped technical response within ${COMPANY.contact.responseSla.toLowerCase()}.`,
    meta: COMPANY.contact.businessHours.replace("Monday – Saturday:", "Mon–Sat"),
  },
  {
    icon: Code2,
    title: "100% Source Ownership",
    description: `Clean ${COMPANY.frameworkStack.frontend.join(", ")} repositories with documented handover and zero vendor lock-in.`,
    meta: "Clean Handover",
  },
  {
    icon: MessageSquare,
    title: "Direct WhatsApp & Email",
    description: "Speak straight with the engineers building your product across discovery, sprint reviews, and post-launch support.",
    meta: COMPANY.contact.phoneDisplay,
    href: getWhatsAppUrl(COMPANY.contact.whatsappMessage),
  },
];

export default function HomeTrustStrip() {
  return (
    <section
      aria-label="Engineering standards and trust guarantees"
      className="border-t border-[var(--home-line)] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--home-accent)]">
              Engineering Standards
            </p>
            <h2 className="mt-2 font-heading text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[var(--home-ink)]">
              Built for teams that value clarity over agency theater
            </h2>
          </div>
          <p className="inline-flex items-center gap-2 text-xs font-medium text-[var(--home-muted)]">
            <Globe className="h-3.5 w-3.5 text-[var(--home-accent)] shrink-0" aria-hidden="true" />
            <span>{COMPANY.operatingModel.type}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            const inner = (
              <div className="editorial-card flex h-full flex-col justify-between rounded-xl p-5 sm:p-6">
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--home-accent-border)] bg-[var(--home-accent-soft)] text-[var(--home-accent)]">
                      <Icon className="h-4 w-4" strokeWidth={1.85} />
                    </span>
                    <span className="font-mono text-[10px] font-medium text-[var(--home-muted)] text-right">
                      {pillar.meta}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-semibold tracking-tight text-[var(--home-ink)]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--home-muted)]">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );

            if (pillar.href) {
              return (
                <a
                  key={pillar.title}
                  href={pillar.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick("home_trust_strip")}
                  className="block h-full rounded-xl"
                  aria-label={`${pillar.title} — ${pillar.meta}`}
                >
                  {inner}
                </a>
              );
            }

            return (
              <div key={pillar.title} className="h-full">
                {inner}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
