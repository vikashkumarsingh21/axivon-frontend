import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/data/services";
import { getPublishedServiceBySlug } from "@/lib/content/content-db";

import ServiceHero from "@/components/service-pages/ServiceHero";
import ServiceBenefits from "@/components/service-pages/ServiceBenefits";
import ServiceProcess from "@/components/service-pages/ServiceProcess";
import ServiceTechStack from "@/components/service-pages/ServiceTechStack";
import ServiceFAQ from "@/components/service-pages/ServiceFAQ";
import ServiceSchema from "@/components/seo/ServiceSchema";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createServiceMetadata } from "@/lib/seo/metadata";

const SLUG = "robotics-iot";

export async function generateMetadata(): Promise<Metadata> {
  const service = (await getPublishedServiceBySlug(SLUG)) || getServiceBySlug(SLUG);
  if (!service) return {};

  return createServiceMetadata({
    slug: SLUG,
    metaTitle: service.metaTitle,
    metaDescription: service.metaDescription,
    keywords: [
      "IoT Development Company",
      "Robotics Prototyping",
      "IoT Sensor Networks",
      "Embedded Automation",
      "Smart Devices",
      "Axivon Technologies",
    ],
    imageAlt: `${service.title} engineering at Axivon Technologies`,
  });
}

export default async function RoboticsIoTPage() {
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
      
      {/* SEO Cross-link */}
      <section className="bg-[#EFECE4] py-16 border-t border-[#DDD6C8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-2xl font-bold text-[#181715] mb-4">Learn More About Educational Projects</h3>
          <p className="text-[#a1a1aa] mb-6">
            Are you a student looking for robotics and IoT project ideas? Check out our comprehensive guide.
          </p>
          <a 
            href="/blog/robotics-projects-guide-school-college-iot-drones"
            className="inline-flex items-center text-[#e8a064] hover:text-[#d4915c] font-medium transition-colors"
          >
            Read the Student Robotics Guide <span className="ml-2">→</span>
          </a>
        </div>
      </section>
    </main>
  );
}
