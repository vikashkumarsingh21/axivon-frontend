import type { Metadata } from "next";
import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import CareersHero from "@/components/careers/CareersHero";
import WhyWorkWithUs from "@/components/careers/WhyWorkWithUs";
import HiringProcess from "@/components/careers/HiringProcess";
import CareersCTA from "@/components/careers/CareersCTA";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { getPublishedJobs, getCareersPageSettings } from "@/lib/careers/careers-db";
import { createPageMetadata, createNoIndexMetadata } from "@/lib/seo/metadata";

// Client interactive components
const OpenPositions = dynamic(() => import("@/components/careers/OpenPositions"), {
  loading: () => (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading open positions"
      className="mx-auto max-w-5xl px-4 py-16 bg-[#0B0D10]"
    >
      <span className="sr-only">Loading open positions</span>
      <div className="space-y-4 animate-pulse">
        <div className="h-24 rounded-xl border border-white/[0.06] bg-[#141414]" />
        <div className="h-24 rounded-xl border border-white/[0.06] bg-[#141414]" />
      </div>
    </div>
  ),
});

const CareersFAQ = dynamic(() => import("@/components/careers/CareersFAQ"));
const CareerApplication = dynamic(() => import("@/components/careers/CareerApplication"), {
  loading: () => (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading application form"
      className="mx-auto max-w-3xl px-4 py-16 bg-[#0B0D10]"
    >
      <span className="sr-only">Loading application form</span>
      <div className="h-64 rounded-xl border border-white/[0.06] bg-[#141414] animate-pulse" />
    </div>
  ),
});

export const revalidate = 0; // Immediate revalidation for administrator toggles

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCareersPageSettings();

  // If the administrator has turned the Careers page OFF, do not index or expose metadata
  if (!settings.careersPageEnabled) {
    return createNoIndexMetadata({ title: "Not Found" });
  }

  return createPageMetadata({
    title: settings.seoTitle || "Careers & Open Positions",
    description:
      settings.seoDescription ||
      "Join Axivon Technologies. Explore engineering, AI, and design opportunities. 100% remote-first.",
    path: "/careers",
    keywords: [
      "Axivon Careers",
      "Technology Careers",
      "Remote Engineering Jobs",
      "Software Development Opportunities",
      "Axivon Technologies",
    ],
  });
}

export default async function CareersPage() {
  const settings = await getCareersPageSettings();

  // SERVER-SIDE GUARD: If Careers page is disabled by Admin, trigger 404 immediately
  if (!settings.careersPageEnabled) {
    notFound();
  }

  const jobs = await getPublishedJobs();

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F3F5F7]">
      <BreadcrumbSchema
        items={[
          {
            name: "Home",
            url: "https://axivontech.in",
          },
          {
            name: "Careers",
            url: "https://axivontech.in/careers",
          },
        ]}
      />

      {/* 1. Careers Hero with Dynamic Content & Live Openings Count */}
      <CareersHero settings={settings} openingsCount={jobs.length} />

      {/* 2. Why Work With Axivon */}
      <WhyWorkWithUs />

      {/* 3. Open Positions with Dynamic Jobs strictly from Database */}
      <OpenPositions initialJobs={jobs} />

      {/* 4. Transparent 4-Stage Hiring Process */}
      <HiringProcess />

      {/* 5. Frequently Asked Questions with Dynamic FAQs */}
      <CareersFAQ faqs={Array.isArray(settings.faqs) ? (settings.faqs as any) : undefined} />

      {/* 6. Career Application Submission Form connected to DB */}
      <CareerApplication initialJobs={jobs} />

      {/* 7. Speculative Application & Contact CTA */}
      <CareersCTA settings={settings} />
    </div>
  );
}