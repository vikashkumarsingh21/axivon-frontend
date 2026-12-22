import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/data/services";
import { getPublishedServiceBySlug } from "@/lib/content/content-db";

import ServiceHero from "@/components/service-pages/ServiceHero";
import ServiceBenefits from "@/components/service-pages/ServiceBenefits";
import ServiceProcess from "@/components/service-pages/ServiceProcess";
import ServiceTechStack from "@/components/service-pages/ServiceTechStack";
import ServiceFAQ from "@/components/service-pages/ServiceFAQ";
import CTA from "@/components/marketing/CTA";
import ServiceSchema from "@/components/seo/ServiceSchema";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createServiceMetadata } from "@/lib/seo/metadata";

const SLUG = "seo-services";

export async function generateMetadata(): Promise<Metadata> {
  const service = (await getPublishedServiceBySlug(SLUG)) || getServiceBySlug(SLUG);
  if (!service) return {};

  return createServiceMetadata({
    slug: SLUG,
    metaTitle: service.metaTitle,
    metaDescription: service.metaDescription,
    keywords: [
      "SEO Services",
      "Search Engine Optimization",
      "Technical SEO",
      "On Page SEO",
      "Local SEO",
      "Website SEO",
      "SEO Agency India",
      "Axivon Technologies",
    ],
    imageAlt: `${service.title} at Axivon Technologies`,
  });
}

export default async function SEOServicesPage() {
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

      {/* Hero */}
      <ServiceHero service={service} />

      {/* Benefits */}
      <ServiceBenefits service={service} />

      {/* Process */}
      <ServiceProcess service={service} />

      {/* Technology Stack */}
      <ServiceTechStack service={service} />

      {/* FAQ */}
      <ServiceFAQ service={service} />

      {/* CTA */}
      <CTA />
    </main>
  );
}