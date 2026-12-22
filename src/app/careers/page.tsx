import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { ReadingProgressHairline } from "@/components/marketing/EditorialMotion";
import { CareersWorkbenchClient } from "@/components/careers/CareersWorkbenchClient";
import CareersFAQ from "@/components/careers/CareersFAQ";
import CareerApplication from "@/components/careers/CareerApplication";
import CareersCTA from "@/components/careers/CareersCTA";
import { getPublishedJobs, getCareersPageSettings } from "@/lib/careers/careers-db";
import { createPageMetadata, createNoIndexMetadata } from "@/lib/seo/metadata";

export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCareersPageSettings();

  if (!settings.careersPageEnabled) {
    return createNoIndexMetadata({ title: "Not Found" });
  }

  // Strip duplicate brand suffix so createPageMetadata adds "| Axivon Technologies" once
  const cleanTitle = (settings.seoTitle || "Careers & Open Positions")
    .replace(/\s*\|\s*Axivon\s+Technologies\s*$/i, "")
    .replace(/\s+at\s+Axivon\s+Technologies\s*/gi, " ")
    .trim();

  return createPageMetadata({
    title: cleanTitle || "Careers & Open Positions",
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

  if (!settings.careersPageEnabled) {
    notFound();
  }

  const jobs = await getPublishedJobs();

  return (
    <div
      className="min-h-screen bg-[#F6F3EC] text-[#181715]"
      style={
        {
          "--home-bg": "#FFFFFF",
          "--home-surface": "#FFFFFF",
          "--home-surface-hover": "#FAF8F4",
          "--home-band": "#EFECE4",
          "--home-ink": "#181715",
          "--home-body": "#33302B",
          "--home-muted": "#525754",
          "--home-line": "#DFDDD6",
          "--home-line-strong": "#C8C0B2",
          "--home-accent": "#2F4F46",
          "--home-accent-hover": "#243E37",
          "--home-accent-ink": "#F7F6F2",
          "--home-accent-soft": "#EBF1EE",
          "--home-accent-border": "#C3D3CD",
        } as React.CSSProperties
      }
    >
      <ReadingProgressHairline />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Careers", url: "/careers" },
        ]}
      />

      {/* 1. Masthead, Filters, Listing Rows, Why Axivon Rail & Application Steps */}
      <CareersWorkbenchClient initialJobs={jobs} />

      {/* 2. Candidate FAQs */}
      <CareersFAQ
        faqs={Array.isArray(settings.faqs) ? (settings.faqs as { question: string; answer: string }[]) : undefined}
      />

      {/* 3. Mandatory postId Application Form (with live retry state) */}
      <CareerApplication initialJobs={jobs} />

      {/* 4. Speculative / Contact CTA */}
      <CareersCTA settings={settings} />
    </div>
  );
}
