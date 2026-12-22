import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/data/services";
import { getPublishedServiceBySlug } from "@/lib/content/content-db";

import ServiceHero from "@/components/service-pages/ServiceHero";
import ServiceBenefits from "@/components/service-pages/ServiceBenefits";
import ServiceProcess from "@/components/service-pages/ServiceProcess";
import ServiceTechStack from "@/components/service-pages/ServiceTechStack";
import ServiceFAQ from "@/components/service-pages/ServiceFAQ";
import { FocusedSolutionCallout } from "@/components/solutions/FocusedSolutionCallout";
import CTA from "@/components/marketing/CTA";
import ServiceSchema from "@/components/seo/ServiceSchema";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createServiceMetadata } from "@/lib/seo/metadata";

const SLUG = "ai-solutions";

export async function generateMetadata(): Promise<Metadata> {
  const service = (await getPublishedServiceBySlug(SLUG)) || getServiceBySlug(SLUG);
  if (!service) return {};

  return createServiceMetadata({
    slug: SLUG,
    metaTitle: service.metaTitle,
    metaDescription: service.metaDescription,
    keywords: [
      "AI Solutions",
      "Artificial Intelligence",
      "Machine Learning",
      "AI Automation",
      "AI Chatbot Development",
      "Generative AI",
      "Business Automation",
      "Axivon Technologies",
    ],
    imageAlt: `${service.title} engineering at Axivon Technologies`,
  });
}

export default async function AISolutionsPage() {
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

      {/* Benefits Section */}
      <ServiceBenefits service={service} />

      {/* Process Section */}
      <ServiceProcess service={service} />

      {/* Technology Stack */}
      <ServiceTechStack service={service} />

      {/* FAQ Section */}
      <ServiceFAQ service={service} />

      <FocusedSolutionCallout
        title="Looking for practical AI & Business Automation?"
        description="Explore structured lead triage, CRM/WhatsApp workflow automation, human-in-the-loop safeguards, and realistic pilot timelines."
        funnelHref="/solutions/ai-business-automation"
        funnelLabel="AI & Automation Funnel"
      />

      {/* CTA Section */}
      <CTA />
    </main>
  );
}