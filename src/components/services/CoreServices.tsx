"use client";

import React from "react";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { servicesData } from "@/data/services";
import type { ServiceData } from "@/lib/content/content-db";

interface CoreServicesProps {
  services?: ServiceData[];
}

export default function CoreServices({ services }: CoreServicesProps = {}) {

  // Select the top 4 pillar services for this editorial section
  const source = services && services.length > 0 ? services : servicesData;
  const PILLAR_SLUGS = ["web-development", "mobile-app-development", "ai-solutions", "custom-software-development"];
  const pillarServices = source.filter((s) => PILLAR_SLUGS.includes(s.slug));

  return (
    <section className="py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 md:mb-24 reveal-on-scroll">
          <h2 className="text-3xl sm:text-4xl font-heading font-bold tracking-tight text-studio-ink mb-4 text-balance">
            Core Engineering Services
          </h2>
          <p className="text-studio-muted text-base sm:text-lg max-w-2xl leading-relaxed text-pretty">
            Our primary technology disciplines. We build robust, scalable solutions across these core domains to support ambitious businesses.
          </p>
        </div>

        <div className="flex flex-col gap-12 sm:gap-16">
          {pillarServices.map((service, index) => {
            const number = String(index + 1).padStart(2, "0");

            return (
              <article key={service.slug} className="service-depth group grid gap-5 p-6 sm:p-8 md:grid-cols-[1fr_1.6fr]">
                {/* Number & Title */}
                <div className="min-w-0">
                  <span className="block text-sm font-mono font-bold text-studio-accent mb-4 tracking-widest">{number}</span>
                  <h3 className="text-2xl sm:text-3xl font-heading font-bold text-studio-ink group-hover:text-studio-accent transition-colors duration-300">
                    {service.title}
                  </h3>
                </div>

                {/* Description & Action */}
                <div className="min-w-0 flex flex-col items-start">
                  <p className="text-base sm:text-lg text-studio-muted leading-relaxed mb-8 text-pretty">
                    {service.shortDescription}
                  </p>

                  {/* Key Benefits List */}
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 mb-10 w-full">
                    {service.benefits.slice(0, 4).map((benefit: any) => (
                      <li key={benefit.title || benefit} className="flex items-start gap-3">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e8a064]" aria-hidden />
                        <span className="text-sm font-medium text-studio-muted">{benefit.title || benefit}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    prefetch={false} href={`/services/${service.slug}`}
                    className="service-detail-action inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-studio-ink transition-all duration-300 hover:text-studio-accent hover:gap-3"
                  >
                    Explore {service.title}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
