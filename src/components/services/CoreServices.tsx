"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { servicesData } from "@/data/services";
import type { ServiceData } from "@/lib/content/content-db";
import { trackSelectService } from "@/lib/analytics";

interface CoreServicesProps {
  services?: ServiceData[];
}

export default function CoreServices({ services }: CoreServicesProps = {}) {
  const source = services && services.length > 0 ? services : servicesData;
  const PILLAR_SLUGS = [
    "web-development",
    "mobile-app-development",
    "ai-solutions",
    "custom-software-development",
  ];
  const pillarServices = source.filter((s) => PILLAR_SLUGS.includes(s.slug));

  return (
    <section className="py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 md:mb-20 reveal-on-scroll">
          <h2 className="text-3xl sm:text-4xl font-heading font-bold tracking-tight text-studio-ink mb-4 text-balance">
            Core Engineering Services
          </h2>
          <p className="text-studio-muted text-base sm:text-lg max-w-2xl leading-relaxed text-pretty">
            Our primary technology disciplines. We build robust, scalable solutions across these core domains to support ambitious businesses.
          </p>
        </div>

        <div className="flex flex-col gap-10 sm:gap-12">
          {pillarServices.map((service, index) => {
            const number = String(index + 1).padStart(2, "0");
            const isWebDev = service.slug === "web-development";

            return (
              <article
                key={service.slug}
                className="service-depth group grid items-center gap-6 sm:gap-8 p-6 sm:p-8 lg:grid-cols-[1.05fr_1.35fr]"
              >
                {/* Visual Preview */}
                <Link
                  prefetch={false}
                  href={`/services/${service.slug}`}
                  className={`relative block w-full overflow-hidden rounded-xl border border-studio-line aspect-[16/9] ${
                    isWebDev ? "bg-[#f5f4ef]" : "bg-[#151412]"
                  }`}
                >
                  <Image
                    src={`/assets/images/services/${service.slug}.jpg`}
                    alt={`${service.title} — Axivon Technologies engineering overview`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className={
                      isWebDev
                        ? "object-contain p-1"
                        : "object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    }
                  />
                </Link>

                {/* Description & Deliverables */}
                <div className="min-w-0 flex flex-col items-start">
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <span className="text-xs font-mono font-bold text-studio-accent tracking-widest">
                      {number}
                    </span>
                    <span className="rounded-full border border-studio-line bg-[#181715] px-3 py-0.5 text-[11px] font-mono text-studio-muted">
                      {service.badge}
                    </span>
                    {isWebDev && (
                      <span className="rounded-full border border-[#2F4F46]/35 bg-[#241c14] px-3 py-0.5 text-[11px] font-mono font-semibold text-[#2F4F46]">
                        Packages from ₹7,999
                      </span>
                    )}
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-heading font-bold text-studio-ink group-hover:text-studio-accent transition-colors duration-300 mb-3">
                    {service.title}
                  </h3>

                  <p className="text-sm sm:text-base text-studio-muted leading-relaxed mb-6 text-pretty">
                    {service.shortDescription}
                  </p>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 mb-7 w-full">
                    {service.benefits.slice(0, 4).map((benefit: any) => (
                      <li key={benefit.title || benefit} className="flex items-start gap-2.5">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2F4F46]"
                          aria-hidden
                        />
                        <span className="text-xs sm:text-sm font-medium text-studio-muted">
                          {benefit.title || benefit}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-5">
                    <Link
                      prefetch={false}
                      href={`/services/${service.slug}`}
                      onClick={() =>
                        trackSelectService({
                          service_id: service.slug,
                          cta_location: "services_core_list",
                        })
                      }
                      className="service-detail-action inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-studio-ink transition-all duration-300 hover:text-studio-accent hover:gap-3"
                    >
                      Explore {service.title}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>

                    {isWebDev && (
                      <Link
                        prefetch={false}
                        href="#web-packages"
                        className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#2F4F46] hover:underline"
                      >
                        View Tier 1–4 Packages ↓
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
