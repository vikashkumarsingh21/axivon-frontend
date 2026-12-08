"use client";

import Image from "next/image";
import Link from "next/link";

import {
  School,
  GraduationCap,
  Landmark,
  Hospital,
  HeartPulse,
  Hotel,
  UtensilsCrossed,
  BookOpenCheck,
  Store,
  ShoppingBag,
  Building2,
  Lightbulb,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { SectionHeader } from "@/components/ui";
import type { IndustryItem } from "@/lib/content/content-db";
import { SITE_FACTS } from "@/config/siteFacts";

interface Industry {
  icon: LucideIcon;
  label: string;
  description: string;
}

const ICON_MAP: Record<string, LucideIcon> = {
  School,
  GraduationCap,
  Landmark,
  Hospital,
  HeartPulse,
  Hotel,
  UtensilsCrossed,
  BookOpenCheck,
  Store,
  ShoppingBag,
  Building2,
  Lightbulb,
};

interface IndustriesWeServeProps {
  industries?: IndustryItem[];
}

const INDUSTRIES: Industry[] = [
  { icon: School, label: "Schools", description: "Digital platforms for K-12 institutions" },
  { icon: GraduationCap, label: "Colleges", description: "Campus portals and learning systems" },
  { icon: Landmark, label: "Universities", description: "Enterprise education infrastructure" },
  { icon: Hospital, label: "Hospitals", description: "Patient portals and health systems" },
  { icon: HeartPulse, label: "Healthcare", description: "Clinic and wellness digital tools" },
  { icon: Hotel, label: "Hotels", description: "Booking and hospitality platforms" },
  { icon: UtensilsCrossed, label: "Restaurants", description: "Online ordering and menus" },
  { icon: BookOpenCheck, label: "Coaching Centers", description: "Batch management and apps" },
  { icon: Store, label: "Retail Shops", description: "E-commerce and inventory tools" },
  { icon: ShoppingBag, label: "Shopping Malls", description: "Digital directories and promotions" },
  { icon: Building2, label: "Real Estate", description: "Property listing and CRM systems" },
  { icon: Lightbulb, label: "Startups", description: "MVPs and growth-ready products" },
];

export default function IndustriesWeServe({ industries }: IndustriesWeServeProps = {}) {

  const displayIndustries: Industry[] =
    industries && industries.length > 0
      ? industries.map((ind) => ({
          icon: ICON_MAP[ind.icon] || Building2,
          label: ind.title,
          description: ind.description,
        }))
      : INDUSTRIES;

  return (
    <section className="py-14 sm:py-20 lg:py-28 relative">

      <div className="mx-auto max-w-7xl px-6 lg:px-10 relative">
        {/* Two-column layout: industries grid + editorial image */}
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-12 xl:gap-16 items-start">
          {/* Left — section header + industry grid */}
          <div>
            <div className="mb-12">
              <SectionHeader
                overline="Where We Work"
                heading={
                  <>
                    Industries We <span className="text-studio-accent">Serve</span>
                  </>
                }
                body="Delivering future-ready digital solutions across key sectors to build growth, trust, and operational efficiency."
              />
            </div>

            {/* Industry cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {displayIndustries.map((industry) => {
                const Icon = industry.icon;
                return (
                  <div
                    key={industry.label}
                    className="reveal-on-scroll group flex flex-col gap-3 rounded-xl border border-studio-line bg-studio-panel p-4 transition-all duration-200 hover:border-[rgba(232,160,100,0.25)] hover:bg-[#1c1c1e]"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1c1c1e] text-studio-muted transition-all duration-200 group-hover:scale-110 group-hover:bg-[#2a1f14] group-hover:text-studio-accent">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-studio-ink group-hover:text-studio-accent transition-colors leading-snug">
                        {industry.label}
                      </p>
                      <p className="mt-0.5 text-xs text-studio-muted leading-relaxed">
                        {industry.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right — editorial workplace image + callout */}
          <div className="reveal-on-scroll relative lg:sticky lg:top-28">

            {/* Image */}
            <div className="relative overflow-hidden rounded-[1.75rem] border border-studio-line">
              <Image
                src="/assets/images/agency/team-collaboration.jpg"
                alt="Cross-industry technology collaboration"
                width={640}
                height={520}
                className="w-full object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f]/75 via-transparent to-transparent" />

              {/* Bottom callout on image */}
              <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-studio-line/80 bg-[#292622] p-4">
                <p className="text-sm font-semibold text-studio-ink">
                  {displayIndustries.length} Industry Verticals
                </p>
                <p className="mt-1 text-xs text-studio-muted leading-relaxed">
                  From education to healthcare, retail to real estate — we build digital products that fit your sector.
                </p>
              </div>
            </div>

            {/* Below-image stat strip */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                { value: `${displayIndustries.length}`, label: "Industries" },
                { value: SITE_FACTS.projects.display, label: SITE_FACTS.projects.label },
                { value: SITE_FACTS.support.display, label: SITE_FACTS.support.label },
              ].map(({ value, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-1 rounded-xl border border-studio-line bg-studio-panel py-4 text-center"
                >
                  <span className="text-xl font-bold text-studio-ink">{value}</span>
                  <span className="text-[10px] uppercase tracking-wide text-studio-muted">{label}</span>
                </div>
              ))}
            </div>

            {/* View All Industries CTA */}
            <div className="mt-6 flex justify-center lg:justify-start">
               <Link
                 href="/industries"
                 className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1c1c1e] border border-[#303030] text-studio-ink text-sm font-semibold hover:border-[#e8a064]/50 hover:text-studio-accent transition-all duration-200"
               >
                 View All Industry Solutions
                 <ArrowRight className="w-4 h-4" />
               </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
