import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createPageMetadata } from "@/lib/seo/metadata";
import ServicesCatalogClient from "@/components/services/ServicesCatalogClient";
import { ReadingProgressHairline } from "@/components/marketing/EditorialMotion";

export const metadata: Metadata = createPageMetadata({
  title: "Website Development, Mobile App Development & Software Services",
  description:
    "Explore Axivon Technologies' professional Website Development, Custom Software & ERP, Mobile App Development, AI Solutions, UI/UX Design, Cloud, Automation, and SEO services.",
  path: "/services",
  keywords: [
    "Website Development",
    "Custom Software & ERP",
    "Mobile App Development",
    "AI Solutions",
    "Digital Marketing",
  ],
});

export default function ServicesPage() {
  return (
    <div className="bg-[#F6F3EC] text-[#181715] min-h-screen">
      <ReadingProgressHairline />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "https://axivontech.in" },
          { name: "Services", url: "https://axivontech.in/services" },
        ]}
      />
      <ServicesCatalogClient />
    </div>
  );
}
