"use client";

import React from "react";
import { m, useReducedMotion } from "framer-motion";
import Image from "next/image";
import AmbientBackground from "@/components/shared/AmbientBackground";

export default function ContactHero() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative flex min-h-[75vh] w-full flex-col items-center justify-center bg-[#0f0f0f] px-6 py-24 text-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/assets/contact/hero/contact-hero-collaboration.jpg"
          alt="Professional team collaborating on a digital product"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        {/* Subtle Overlay to ensure readability and brand alignment */}
        <div className="absolute inset-0 bg-[#0f0f0f]/80 backdrop-blur-sm" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#0f0f0f] to-transparent" />
      </div>

      <AmbientBackground variant="subtle" showParticles={true} />

      {/* Content - LCP Protected: Renders immediately at opacity: 1 on Frame 0 */}
      <div className="relative z-10 flex max-w-4xl flex-col items-center gap-6">
        <m.div 
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-full border border-white/10 px-4 py-1.5 bg-[#0f0f0f]/60 backdrop-blur-md"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e8a064]">
            Get In Touch
          </span>
        </m.div>

        <h1 
          className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F3F5F7] max-w-3xl leading-[1.12] text-balance opacity-100"
        >
          Let's Build Something That Matters.
        </h1>

        <p 
          className="mt-2 max-w-2xl text-base sm:text-lg lg:text-xl text-[#A7B0BC] leading-relaxed font-light text-pretty opacity-100"
        >
          We work with businesses, organizations, and teams to build digital products, software, AI systems, automation, and powerful technology solutions.
        </p>
      </div>
    </section>
  );
}
