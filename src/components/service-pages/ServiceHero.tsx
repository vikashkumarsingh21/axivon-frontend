"use client";

import React from "react";
import { m, useReducedMotion } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ServiceData } from "@/data/services";
import AmbientBackground from "@/components/shared/AmbientBackground";

export default function ServiceHero({ service }: { service: ServiceData }) {
  const shouldReduceMotion = useReducedMotion();
  const imageUrl = `/assets/images/services/${service.slug}.jpg`;

  const whatsappHref = `https://wa.me/919473263768?text=${encodeURIComponent(
    `Hi Axivon Technologies, I'm interested in your ${service.title} services.`
  )}`;

  return (
    <section className="relative w-full min-h-[90vh] flex items-center bg-[#0f0f0f] overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src={imageUrl}
          alt={service.title}
          fill
          className="object-cover object-center opacity-30"
          priority
          quality={90}
          onError={(e) => {
            (e.target as HTMLImageElement).src = "/assets/images/services/services-hero-office.jpg";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f0f0f] via-[#0f0f0f]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-[#0f0f0f]/50 to-transparent" />
      </div>

      <AmbientBackground variant="subtle" showParticles={true} />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-3xl">
          <div className="flex flex-col gap-6">
            <m.div 
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-3"
            >
              <span className="inline-flex items-center rounded-full border border-[#e8a064]/30 bg-[#e8a064]/10 px-3.5 py-1 text-xs sm:text-sm font-mono font-semibold tracking-wider text-[#e8a064]">
                <span className="mr-2 h-2 w-2 rounded-full bg-[#e8a064] animate-pulse" />
                {service.badge}
              </span>
            </m.div>

            {/* Headline — STRICT LCP SAFETY: immediate opacity 1 on frame 0 */}
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-heading font-extrabold tracking-tight text-[#F3F5F7] leading-[1.08] text-balance">
              {service.title}
            </h1>

            {/* Subcopy — STRICT LCP SAFETY: immediate opacity 1 */}
            <p className="text-lg md:text-xl text-[#A7B0BC] max-w-2xl leading-relaxed text-pretty font-normal">
              {service.heroDescription}
            </p>

            {/* Primary & Secondary CTAs — STRICT LCP SAFETY: interactive immediately */}
            <div className="flex flex-wrap gap-4 pt-4">
              <Link
                href={`/contact?service=${encodeURIComponent(service.slug)}#contact-form`}
                className="group flex items-center justify-center gap-2 rounded-xl bg-[#e8a064] px-6 py-3.5 text-sm font-semibold tracking-tight text-[#0f0f0f] transition-all hover:bg-[#d4915c] shadow-lg shadow-[#e8a064]/20"
              >
                Get Free Consultation
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              
              <Link
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold tracking-tight text-white transition-all hover:bg-white/10"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" />
                WhatsApp Chat
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
