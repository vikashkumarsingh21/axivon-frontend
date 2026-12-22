"use client";

import React from "react";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackConsultationClick } from "@/lib/analytics";

export default function ServicesCTA() {

  return (
    <section className="py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="reveal-on-scroll relative rounded-[2rem] overflow-hidden border border-studio-line bg-studio-panel">
          {/* Background Image */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/assets/services/cta/services-collaboration.jpg"
              alt="Professional team collaboration"
              fill
              className="object-cover object-center opacity-40"
              sizes="(max-width: 1280px) 100vw, 1280px"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0f0f0f] via-[#0f0f0f]/90 to-[#0f0f0f]/30" />
          </div>

          {/* Content */}
          <div className="relative z-10 p-10 sm:p-16 lg:p-24 max-w-3xl">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#161817] leading-tight">
              Not sure what you need yet?
            </h2>

            <p className="mt-6 text-lg text-studio-muted leading-relaxed max-w-xl">
              Tell us about the problem you're trying to solve. We can help define the right technology approach and architecture before you commit.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/contact"
                onClick={() => trackConsultationClick("services_page_cta")}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2F4F46] px-8 py-4 text-sm font-semibold text-[#0f0f0f] transition-colors hover:bg-[#d4915c] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414]"
              >
                Start a Conversation
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-studio-panel border border-studio-line px-8 py-4 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414]"
              >
                Explore Packages &amp; Pricing
              </Link>
              <Link
                href="/portfolio"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DFDDD6] bg-transparent px-6 py-4 text-sm font-medium text-studio-muted transition-colors hover:text-white hover:border-[#C5C1B7]"
              >
                View Our Work
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
