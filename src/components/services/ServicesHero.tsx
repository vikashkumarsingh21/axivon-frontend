"use client";

import React from "react";
import { m, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import AmbientBackground from "@/components/shared/AmbientBackground";

export default function ServicesHero() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative flex min-h-[80vh] w-full flex-col items-center justify-center bg-[#0f0f0f] px-6 py-32 text-center overflow-hidden">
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
        <div className="absolute inset-0 bg-[#0f0f0f]/85 backdrop-blur-[2px]" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#0f0f0f] to-transparent" />
      </div>

      <AmbientBackground variant="subtle" showParticles={true} />

      {/* Content */}
      <div className="relative z-10 flex max-w-4xl flex-col items-center gap-6">
        <m.div 
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-full border border-white/10 px-4 py-1.5 bg-white/5 backdrop-blur-md"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e8a064]">
            Our Services
          </span>
        </m.div>

        {/* Headline — STRICT LCP SAFETY: immediate opacity 1 on frame 0 */}
        <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F3F5F7] max-w-4xl leading-[1.1] text-balance">
          Technology Built Around Your Business.
        </h1>

        {/* Subcopy — STRICT LCP SAFETY: immediate opacity 1 */}
        <p className="mt-4 max-w-2xl text-base sm:text-lg lg:text-xl text-[#A7B0BC] leading-relaxed font-light text-pretty">
          We build digital products, scalable software systems, AI solutions, and intelligent automation designed to solve real business challenges.
        </p>

        {/* Primary & Secondary CTAs — STRICT LCP SAFETY: interactive immediately */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link 
            href="#explore-services"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#e8a064] px-8 py-3.5 text-sm font-semibold tracking-tight text-[#0f0f0f] transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f0f] w-full sm:w-auto"
          >
            Explore Services
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link 
            href="/contact"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white/5 border border-white/10 px-8 py-3.5 text-sm font-semibold tracking-tight text-[#F3F5F7] transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f0f] w-full sm:w-auto backdrop-blur-sm"
          >
            Discuss a Project
          </Link>
        </div>
      </div>
    </section>
  );
}
