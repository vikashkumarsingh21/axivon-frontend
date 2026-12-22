"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { servicesData } from "@/data/services";
import { trackSelectService } from "@/lib/analytics";

const CATEGORIES = ["All", "Engineering", "Design", "Marketing", "Cloud & IoT"];

const CATEGORY_MAP: Record<string, string[]> = {
  All: servicesData.map((s) => s.slug),
  Engineering: [
    "web-development",
    "mobile-app-development",
    "ai-solutions",
    "custom-software-development",
    "automation",
  ],
  Design: ["ui-ux-design"],
  Marketing: ["digital-marketing", "seo-services"],
  "Cloud & IoT": ["cloud-solutions", "robotics-iot"],
};

export default function ServiceExplorer() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredSlugs = CATEGORY_MAP[activeCategory] || CATEGORY_MAP["All"];
  const filteredServices = servicesData.filter((s) =>
    filteredSlugs.includes(s.slug)
  );

  return (
    <section
      id="explore-services"
      className="py-14 sm:py-20 lg:py-24 border-y border-studio-line"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#161817] mb-4">
            Explore All Services
          </h2>
          <p className="text-studio-muted text-lg">
            A comprehensive view of our technical capabilities and professional services.
          </p>
        </div>

        {/* Filters */}
        <div
          className="flex flex-wrap justify-center gap-2 mb-12"
          role="group"
          aria-label="Service categories"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveCategory(category)}
                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064] ${
                  isActive
                    ? "bg-[#2F4F46] text-[#0f0f0f]"
                    : "bg-[#1a1a1a] text-studio-muted border border-studio-line hover:bg-[#222] hover:text-white"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Results Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => {
            const isWebDev = service.slug === "web-development";

            return (
              <article
                key={service.slug}
                className="reveal-on-scroll group flex flex-col h-full rounded-2xl border border-studio-line bg-studio-panel overflow-hidden hover:border-[#3f3f46] transition-colors"
              >
                {/* 16:9 Visual Card Header */}
                <Link
                  href={`/services/${service.slug}`}
                  prefetch={false}
                  className={`relative block w-full aspect-[16/9] border-b border-studio-line overflow-hidden ${
                    isWebDev ? "bg-[#f5f4ef]" : "bg-[#141311]"
                  }`}
                >
                  <Image
                    src={`/assets/images/services/${service.slug}.jpg`}
                    alt={`${service.title} — Axivon Technologies`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                    className={
                      isWebDev
                        ? "object-contain p-1"
                        : "object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    }
                  />
                </Link>

                <div className="flex flex-col flex-grow p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#1a1a1a] border border-studio-line text-xs font-medium text-[#d4d4d4]">
                      {service.badge}
                    </span>
                    {isWebDev && (
                      <span className="text-[11px] font-mono font-semibold text-[#2F4F46]">
                        From ₹7,999
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-semibold text-[#161817] mb-2.5 group-hover:text-studio-accent transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-studio-muted text-sm leading-relaxed mb-6 flex-grow">
                    {service.shortDescription}
                  </p>

                  <Link
                    href={`/services/${service.slug}`}
                    prefetch={false}
                    onClick={() =>
                      trackSelectService({
                        service_id: service.slug,
                        cta_location: "services_explorer_grid",
                      })
                    }
                    className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-white transition-all duration-300 group-hover:text-studio-accent min-h-[44px] whitespace-nowrap"
                    aria-label={`View Details for ${service.title}`}
                  >
                    View Details
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden
                    />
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
