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

const SLUG = "automation";

export async function generateMetadata(): Promise<Metadata> {
  const service = (await getPublishedServiceBySlug(SLUG)) || getServiceBySlug(SLUG);
  if (!service) return {};

  return createServiceMetadata({
    slug: SLUG,
    metaTitle: service.metaTitle,
    metaDescription: service.metaDescription,
    keywords: [
      "Business Process Automation",
      "Workflow Automation",
      "API Integrations",
      "Data Pipelines",
      "Custom Integrations",
      "Axivon Technologies",
    ],
    imageAlt: `${service.title} engineering at Axivon Technologies`,
  });
}

export default async function AutomationPage() {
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
          { name: "Home", url: "https://axivontech.in" },
          { name: "Services", url: "https://axivontech.in/services" },
          { name: service.title, url: `https://axivontech.in/services/${SLUG}` },
        ]}
      />
      <ServiceHero service={service} />
      <ServiceBenefits service={service} />
      <ServiceProcess service={service} />
      <ServiceTechStack service={service} />
      <ServiceFAQ service={service} />
      <FocusedSolutionCallout
        title="Automate Lead Triage, Notifications & Internal Ops"
        description="See exact webhook, email, WhatsApp, and AI safety boundaries on our dedicated AI & Business Automation track."
        funnelHref="/solutions/ai-business-automation"
        funnelLabel="AI & Automation Funnel"
      />
      <CTA />
    </main>
  );
}
