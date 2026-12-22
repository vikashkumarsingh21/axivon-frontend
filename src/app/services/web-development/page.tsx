import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/data/services";
import { getPublishedServiceBySlug } from "@/lib/content/content-db";

import ServiceHero from "@/components/service-pages/ServiceHero";
import WebDevelopmentPackages from "@/components/service-pages/WebDevelopmentPackages";
import ServiceBenefits from "@/components/service-pages/ServiceBenefits";
import ServiceProcess from "@/components/service-pages/ServiceProcess";
import ServiceTechStack from "@/components/service-pages/ServiceTechStack";
import ServiceFAQ from "@/components/service-pages/ServiceFAQ";
import { FocusedSolutionCallout } from "@/components/solutions/FocusedSolutionCallout";
import CTA from "@/components/marketing/CTA";
import ServiceSchema from "@/components/seo/ServiceSchema";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createServiceMetadata } from "@/lib/seo/metadata";

const SLUG = "web-development";

export async function generateMetadata(): Promise<Metadata> {
  const service = (await getPublishedServiceBySlug(SLUG)) || getServiceBySlug(SLUG);
  if (!service) return {};

  return createServiceMetadata({
    slug: SLUG,
    metaTitle: service.metaTitle,
    metaDescription: service.metaDescription,
    keywords: [
      "Website Development Company",
      "Web Development Company",
      "Custom Website Development",
      "Business Website Development",
      "E-Commerce Store Development",
      "Next.js Development",
      "React Development",
      "SEO Friendly Website",
      "Axivon Technologies",
    ],
    imageAlt: "Axivon Technologies Web Development & Tiered Packages",
  });
}

export default async function WebDevelopmentPage() {
  const service = (await getPublishedServiceBySlug(SLUG)) || getServiceBySlug(SLUG);
  if (!service) notFound();

  return (
    <main className="overflow-hidden bg-[#F6F3EC] text-[#181715]">
      <ServiceSchema
        name={service.title}
        description={service.metaDescription}
        url={`https://axivontech.in/services/${SLUG}`}
      />

      <BreadcrumbSchema
        items={[
          {
            name: "Home",
            url: "https://axivontech.in",
          },
          {
            name: "Services",
            url: "https://axivontech.in/services",
          },
          {
            name: service.title,
            url: `https://axivontech.in/services/${SLUG}`,
          },
        ]}
      />

      {/* Hero Section */}
      <ServiceHero service={service} />

      {/* Branded Overview & Tier 1–4 Packages */}
      <WebDevelopmentPackages variant="full" />

      {/* Benefits Section */}
      <ServiceBenefits service={service} />

      {/* Process Section */}
      <ServiceProcess service={service} />

      {/* Technology Stack */}
      <ServiceTechStack service={service} />

      {/* FAQ Section */}
      <ServiceFAQ service={service} />

      <FocusedSolutionCallout
        title="Ready to scope a conversion-focused Business Website?"
        description="See exact Starter/Business deliverables, scope exclusions, live Indian hospitality and retail builds, and request an estimate in under 2 minutes."
        funnelHref="/solutions/business-website-development"
        funnelLabel="Business Website Funnel"
      />

      {/* Consultation CTA */}
      <CTA />
    </main>
  );
}
