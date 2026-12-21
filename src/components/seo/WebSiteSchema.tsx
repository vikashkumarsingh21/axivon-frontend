import { serializeJsonLd } from "@/lib/seo/serialize-json-ld";
import { SITE_URL, SITE_NAME } from "@/lib/seo/config";

export default function WebSiteSchema() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd({
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          name: SITE_NAME,
          url: `${SITE_URL}/`,
        }),
      }}
    />
  );
}
