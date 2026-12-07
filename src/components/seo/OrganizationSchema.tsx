import { serializeJsonLd } from "@/lib/seo/serialize-json-ld";
import { SITE_URL, SITE_NAME, SHORT_NAME, DEFAULT_OG_IMAGE, SOCIAL_PROFILES, CONTACT_INFO, FOUNDED_YEAR } from "@/lib/seo/config";

export default function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: [SHORT_NAME, "Axivon", "Axivon Technology"],
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          "@id": `${SITE_URL}/#logo`,
          url: DEFAULT_OG_IMAGE,
          caption: SITE_NAME,
        },
        image: DEFAULT_OG_IMAGE,
        description:
          "Axivon Technologies engineers custom software, web platforms, mobile apps, business automation, cloud infrastructure, IoT systems, and AI solutions for startups and growing businesses in India, the USA, and globally.",
        foundingDate: FOUNDED_YEAR,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Patna",
          addressRegion: "Bihar",
          addressCountry: "IN",
        },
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
          name: "Axivon Technologies Engineering Services",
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
        founders: [
          {
            "@type": "Person",
            "@id": `${SITE_URL}/team/vikas-kumar/#person`,
            name: "Vikash Kumar",
            alternateName: ["Vikas Kumar"],
            jobTitle: "Founder & CEO",
            url: `${SITE_URL}/team/vikas-kumar`,
          },
          {
            "@type": "Person",
            "@id": `${SITE_URL}/team/rokhiya-khanam/#person`,
            name: "Rokhiya Khanam",
            alternateName: "P. Rokhiya Khanam",
            jobTitle: "Co-Founder",
            url: `${SITE_URL}/team/rokhiya-khanam`,
          },
        ],
        contactPoint: {
          "@type": "ContactPoint",
          telephone: CONTACT_INFO.phone,
          contactType: "customer service",
          email: CONTACT_INFO.email,
          areaServed: ["US", "IN"],
          availableLanguage: ["English", "Hindi"],
        },
        sameAs: [
          SOCIAL_PROFILES.linkedin,
          SOCIAL_PROFILES.instagram,
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
    ],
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
