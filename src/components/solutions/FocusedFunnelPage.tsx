import React from "react";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink, MessageCircle, XCircle } from "lucide-react";
import { FOCUSED_FUNNEL_LIST, type FocusedFunnelConfig } from "@/config/campaigns";
import { getWhatsAppUrl } from "@/config/contact";
import { portfolioProjects } from "@/data/portfolio";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import ServiceSchema from "@/components/seo/ServiceSchema";
import ServiceFAQSchema from "@/components/seo/ServiceFAQSchema";
import { LeadCaptureForm } from "@/components/conversion/LeadCaptureForm";
import { TrackedActionLink } from "@/components/conversion/TrackedCtaLink";

interface FocusedFunnelPageProps {
  funnel: FocusedFunnelConfig;
}

export function FocusedFunnelPage({ funnel }: FocusedFunnelPageProps) {
  const proofProjects = portfolioProjects.filter((p) =>
    funnel.proofSlugs.includes(p.slug)
  );
  const path = `/solutions/${funnel.slug}`;

  return (
    <div className="min-h-screen bg-[#11100e] pt-28 pb-20 text-[#f3f2ef]">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Solutions", url: "/solutions" },
          { name: funnel.title, url: path },
        ]}
      />
      <ServiceSchema
        name={funnel.title}
        description={funnel.metaDescription}
        url={path}
      />
      <ServiceFAQSchema faqs={[...funnel.faqs]} />

      {/* Answer-First Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-[#9c9991]">
          <Link href="/" className="hover:text-[#e8a064]">Home</Link>
          <span>/</span>
          <Link href="/solutions" className="hover:text-[#e8a064]">Solutions</Link>
          <span>/</span>
          <span className="text-[#e8a064]">{funnel.title}</span>
        </nav>

        <div className="rounded-3xl border border-[#2a2721] bg-[#161513] p-8 sm:p-12">
          <span className="inline-flex items-center rounded-full border border-[#3a332a] bg-[#211d17] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#e8a064]">
            {funnel.badge}
          </span>

          <h1 className="mt-5 max-w-4xl text-3xl font-semibold tracking-tight text-[#f3f2ef] sm:text-5xl">
            {funnel.title}
          </h1>

          <p className="mt-5 max-w-3xl text-base leading-7 text-[#b3b0a9] sm:text-lg">
            {funnel.heroSummary}
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 border-y border-[#26231e] py-5 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9c9991]">
                Pricing Indicator
              </p>
              <p className="mt-1 text-base font-semibold text-[#f3f2ef]">
                {funnel.startingPriceLabel}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9c9991]">
                Typical Delivery Window
              </p>
              <p className="mt-1 text-base font-semibold text-[#f3f2ef]">
                {funnel.timelineLabel}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <TrackedActionLink
              href={`#${funnel.slug}-lead-form`}
              eventType="consultation"
              ctaLocation={`${funnel.funnelId}_hero_quote`}
              serviceId={funnel.slug}
              campaignId={funnel.funnelId}
              className="inline-flex items-center gap-2 rounded-full bg-[#e8a064] px-6 py-3 text-sm font-semibold text-[#11100e] transition-colors hover:bg-[#f0b07a]"
            >
              Request Scoped Proposal
              <ArrowRight className="h-4 w-4" />
            </TrackedActionLink>
            <TrackedActionLink
              href={getWhatsAppUrl(funnel.whatsappMessage)}
              eventType="whatsapp"
              ctaLocation={`${funnel.funnelId}_hero_whatsapp`}
              serviceId={funnel.slug}
              campaignId={funnel.funnelId}
              external
              className="inline-flex items-center gap-2 rounded-full border border-[#332e27] bg-[#1e1c18] px-6 py-3 text-sm font-medium text-[#f3f2ef] transition-colors hover:border-[#e8a064]"
            >
              <MessageCircle className="h-4 w-4 text-[#e8a064]" />
              Discuss on WhatsApp
            </TrackedActionLink>
            <TrackedActionLink
              href="/new-year-2027"
              eventType="consultation"
              ctaLocation={`${funnel.funnelId}_hero_campaign`}
              serviceId={funnel.slug}
              campaignId="build_digital_future_2027"
              className="inline-flex items-center gap-2 rounded-full border border-[#2a2620] px-5 py-3 text-sm font-medium text-[#b5b2aa] transition-colors hover:text-[#e8a064]"
            >
              2027 Launch Campaign
            </TrackedActionLink>
          </div>
        </div>
      </section>

      {/* Architecture Highlights + Who This Is For */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {funnel.architectureHighlights.map((highlight) => (
            <div
              key={highlight.title}
              className="rounded-2xl border border-[#26231e] bg-[#151412] p-6"
            >
              <h2 className="text-lg font-semibold text-[#f3f2ef]">{highlight.title}</h2>
              <p className="mt-2.5 text-sm leading-6 text-[#a7a49d]">{highlight.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-[#26231e] bg-[#151412] p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#f3f2ef]">Who This Track Fits Best</h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {funnel.idealFor.map((audience) => (
              <li
                key={audience}
                className="flex items-start gap-2.5 rounded-xl border border-[#221f1b] bg-[#12110f] p-4 text-sm text-[#d4d2cc]"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#e8a064]" />
                <span>{audience}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Scope Inclusions vs Exclusions */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#2a2721] bg-[#151412] p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-[#f3f2ef]">What Is Included</h2>
            <ul className="mt-5 space-y-3 text-sm text-[#d4d2cc]">
              {funnel.includedScope.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#2a2721] bg-[#141311] p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-[#f3f2ef]">Clear Scope Exclusions</h2>
            <ul className="mt-5 space-y-3 text-sm text-[#a7a49d]">
              {funnel.excludedScope.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8a867e]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Verified Proof Showcase */}
      {proofProjects.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-semibold text-[#f3f2ef]">Documented Project Proof</h2>
              <p className="mt-1 text-xs text-[#9c9991]">{funnel.proofDisclaimer}</p>
            </div>
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e8a064] hover:underline"
            >
              Browse Full Portfolio
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {proofProjects.map((project) => (
              <article
                key={project.id}
                className="flex flex-col justify-between rounded-2xl border border-[#26231e] bg-[#161513] p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-full border border-[#3a332a] bg-[#211d17] px-2.5 py-0.5 font-medium text-[#e8a064]">
                      {project.classification}
                    </span>
                    <span className="text-[#9c9991]">{project.industry}</span>
                  </div>
                  <h3 className="mt-3 text-xl font-semibold text-[#f3f2ef]">{project.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#a7a49d]">
                    {project.shortDescription}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.technologies.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-[#29251f] bg-[#11100e] px-2.5 py-1 text-[11px] text-[#b5b2aa]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#24211c] pt-4 text-xs font-medium">
                  <Link
                    href={`/portfolio/${project.slug}`}
                    className="inline-flex items-center gap-1.5 text-[#e8a064] hover:underline"
                  >
                    Read Case Study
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
      )}

      {/* Embedded Lead Capture */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <LeadCaptureForm
          formId={`${funnel.slug}-lead-form`}
          heading={`Start Your ${funnel.title} Project`}
          subheading="Receive a milestone plan, pricing estimate, and timeline directly from our engineering team."
          defaultService={funnel.serviceInterest}
          campaignId={funnel.funnelId}
          source={`SOLUTION_${funnel.slug.toUpperCase()}`}
          submitLabel="Request Free Project Estimate"
          whatsappMessage={funnel.whatsappMessage}
        />
      </section>

      {/* FAQs & Internal Hub Cross-Links */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="text-2xl font-semibold text-[#f3f2ef]">Frequently Asked Questions</h2>
            <div className="mt-5 space-y-4">
              {funnel.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-[#26231e] bg-[#151412] p-5"
                >
                  <h3 className="text-base font-semibold text-[#f3f2ef]">{faq.question}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#a7a49d]">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-[#26231e] bg-[#151412] p-6">
              <h2 className="text-base font-semibold text-[#f3f2ef]">Related Pages &amp; Pricing</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {funnel.evergreenLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex items-center justify-between rounded-xl border border-[#24211c] bg-[#11100e] px-4 py-3 text-[#d4d2cc] transition-colors hover:border-[#e8a064]/50 hover:text-[#e8a064]"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#26231e] bg-[#151412] p-6">
              <h2 className="text-base font-semibold text-[#f3f2ef]">Compare Other 2027 Tracks</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {FOCUSED_FUNNEL_LIST.filter((other) => other.slug !== funnel.slug).map((other) => (
                  <li key={other.slug}>
                    <TrackedActionLink
                      href={`/solutions/${other.slug}`}
                      eventType="service"
                      serviceId={other.slug}
                      ctaLocation="funnel_sidebar_crosslink"
                      className="flex items-center justify-between rounded-xl border border-[#24211c] bg-[#11100e] px-4 py-3 text-[#d4d2cc] transition-colors hover:border-[#e8a064]/50 hover:text-[#e8a064]"
                    >
                      <span>{other.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </TrackedActionLink>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
