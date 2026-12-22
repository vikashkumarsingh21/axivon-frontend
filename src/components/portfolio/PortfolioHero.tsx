"use client";

import React, { useRef } from "react";
import { m, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function PortfolioHero() {
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  return (
    <section 
      ref={containerRef}
      className="relative flex min-h-[85vh] w-full flex-col items-center justify-center bg-[#F7F6F2] px-6 py-24 text-center selection:bg-[#2F4F46] selection:text-white overflow-hidden"
    >
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/assets/portfolio/hero/portfolio-hero-technology-workspace.jpg"
          alt="Technology workspace representing digital product engineering"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        {/* Subtle Dark / Brand Overlay */}
        <div className="absolute inset-0 bg-[#F7F6F2]/88" />
        {/* Gradient fade into the next section */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0f0f0f] to-transparent" />
      </div>


      <div className="relative z-10 flex max-w-4xl flex-col items-center gap-8">
        <m.div 
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-full border border-[#DFDDD6] px-4 py-1.5 bg-[#FFFFFF]/95"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2F4F46]">
            Our Work
          </span>
        </m.div>

        {/* Headline — STRICT LCP SAFETY: immediate opacity 1 on frame 0 */}
        <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#161817] max-w-3xl leading-[1.12] text-balance">
          Projects that solve real problems.
        </h1>

        {/* Subcopy — STRICT LCP SAFETY: immediate opacity 1 */}
        <p className="max-w-2xl text-base sm:text-lg lg:text-xl text-[#525754] leading-relaxed font-light text-pretty">
          We design, build, and ship digital products — from smart agriculture platforms to autonomous environmental systems.
        </p>

        {/* Primary CTA — STRICT LCP SAFETY: interactive immediately */}
        <div className="pt-2">
          <Link 
            href="#featured-work"
            className="inline-flex items-center justify-center rounded-full bg-[#2F4F46] px-8 py-3.5 text-sm font-semibold tracking-tight text-white transition-colors hover:bg-[#EFECE6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f0f]"
          >
            Explore Our Work
          </Link>
        </div>
      </div>

      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-[#525754] z-10">
        <div className={shouldReduceMotion ? "" : "animate-bounce"}>
          <ArrowDown className="h-5 w-5 opacity-50" />
        </div>
      </div>
    </section>
  );
}
