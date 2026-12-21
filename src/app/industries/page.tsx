import type { Metadata } from "next";
import dynamic from "next/dynamic";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import IndustriesHero from "@/components/industries/IndustriesHero";
import { getPublishedIndustries } from "@/lib/content/content-db";
import { createPageMetadata } from "@/lib/seo/metadata";

const IndustriesGrid = dynamic(() => import("@/components/industries/IndustriesGrid"));
const CTA = dynamic(() => import("@/components/marketing/CTA"));

export const metadata: Metadata = createPageMetadata({
  title: "Industries We Serve",
  description:
    "Discover how Axivon Technologies delivers custom software, AI, and cloud solutions for Education, Healthcare, Retail, Real Estate, Hospitality, and SaaS.",
  path: "/industries",
  keywords: [
    "Industries We Serve",
    "Education Software Development",
    "Healthcare Portal Development",
    "Retail E-commerce Solutions",
    "B2B SaaS Engineering",
  ],
});

export default async function IndustriesPage() {
  const industries = await getPublishedIndustries();

  return (
    <main className="bg-[#0f0f0f] overflow-hidden">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Industries", url: "/industries" },
        ]}
      />
      {/* 1. Hero */}
      <IndustriesHero />

      {/* 2. Grid */}
      <IndustriesGrid industries={industries} />

      {/* 3. CTA */}
      <CTA />
    </main>
  );
}
