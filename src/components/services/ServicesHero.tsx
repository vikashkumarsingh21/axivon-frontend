"use client";

import React from "react";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackConsultationClick } from "@/lib/analytics";

export default function ServicesHero() {

  return (
    <section className="relative flex min-h-[32rem] w-full flex-col items-center justify-center px-6 py-20 sm:py-28 text-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/assets/services/hero/services-hero-engineering.jpg"
          alt="Professional software engineering environment"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        {/* Overlay to ensure readability and brand alignment */}
        <div className="absolute inset-0 bg-[#F7F6F2]/85" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#0f0f0f] to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex max-w-4xl flex-col items-center gap-6">
        <div className="rounded-full border border-[#DFDDD6] px-4 py-1.5 bg-studio-panel">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-studio-accent">
            Our Services
          </span>
        </div>

        {/* Headline — STRICT LCP SAFETY: immediate opacity 1 on frame 0 */}
        <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-studio-ink max-w-4xl leading-[1.1] text-balance">
          Technology Built Around Your Business.
        </h1>

        {/* Subcopy — STRICT LCP SAFETY: immediate opacity 1 */}
        <p className="mt-4 max-w-2xl text-base sm:text-lg lg:text-xl text-studio-muted leading-relaxed font-light text-pretty">
          We build digital products, scalable software systems, AI solutions, and intelligent automation designed to solve real business challenges.
        </p>

        {/* Primary & Secondary CTAs — STRICT LCP SAFETY: interactive immediately */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link
            href="#explore-services"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2F4F46] px-8 py-3.5 text-sm font-semibold tracking-tight text-[#0f0f0f] transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f0f] w-full sm:w-auto"
          >
            Explore Services
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/contact"
            onClick={() => trackConsultationClick("services_hero")}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-studio-panel border border-studio-line px-8 py-3.5 text-sm font-semibold tracking-tight text-studio-ink transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f0f] w-full sm:w-auto"
          >
            Discuss a Project
          </Link>
        </div>
      </div>
    </section>
  );
}
