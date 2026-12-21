import { serializeJsonLd } from "@/lib/seo/serialize-json-ld";
import { COMPANY } from "@/lib/company";
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE } from "@/lib/seo/config";

/**
 * Organization JSON-LD emitter.
 * Strictly follows Website Growth, SEO & GEO SRS v1.0 Sections 9.4–9.5:
 * - Remote / service-area operating model (no invented PostalAddress storefront)
 * - No self-serving AggregateRating / Review markup
 * - Single WebSite entity lives in WebSiteSchema.tsx to avoid duplicate @type WebSite nodes
 */
export default function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: [...COMPANY.alternateNames],
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      "@id": `${SITE_URL}/#logo`,
      url: DEFAULT_OG_IMAGE,
      caption: SITE_NAME,
    },
    image: DEFAULT_OG_IMAGE,
    description: COMPANY.description,
    areaServed: [...COMPANY.operatingModel.areaServed],
    knowsAbout: [
      "Website Development",
      "Mobile App Development",
      "AI & Machine Learning Solutions",
      "Custom Software Development",
      "Business Automation",
      "Cloud Solutions",
      "IoT Solutions",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${SITE_NAME} Engineering Services`,
      itemListElement: [
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Website Development", url: `${SITE_URL}/services/web-development` } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Mobile App Development", url: `${SITE_URL}/services/mobile-app-development` } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "AI & Machine Learning Solutions", url: `${SITE_URL}/services/ai-solutions` } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Custom Software Development", url: `${SITE_URL}/services/custom-software-development` } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Business Automation", url: `${SITE_URL}/services/automation` } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Cloud Solutions", url: `${SITE_URL}/services/cloud-solutions` } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "IoT Solutions", url: `${SITE_URL}/services/robotics-iot` } },
      ],
    },
    founders: COMPANY.founders.map((founder) => ({
      "@type": "Person",
      "@id": `${SITE_URL}/about#${founder.id}`,
      name: founder.name,
      alternateName: [...founder.alternateNames],
      jobTitle: founder.schemaJobTitle,
      url: `${SITE_URL}${founder.profilePath}`,
    })),
    email: COMPANY.contact.email,
    telephone: COMPANY.contact.phoneDisplay,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: COMPANY.contact.phoneDisplay,
        contactType: "sales",
        email: COMPANY.contact.email,
        areaServed: [...COMPANY.operatingModel.areaServed],
        availableLanguage: [...COMPANY.operatingModel.availableLanguages],
      },
    ],
    sameAs: [COMPANY.social.linkedin, COMPANY.social.instagram],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(schema),
      }}
    />
  );
}
