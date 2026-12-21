import { serializeJsonLd } from "@/lib/seo/serialize-json-ld";
import { COMPANY } from "@/lib/company";
import { buildCanonicalUrl } from "@/lib/seo/canonical";

interface ServiceSchemaProps {
  name: string;
  description: string;
  url: string;
}

export default function ServiceSchema({
  name,
  description,
  url,
}: ServiceSchemaProps) {
  const canonicalUrl = buildCanonicalUrl(url);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: name,
    name,
    description,
    provider: {
      "@type": "Organization",
      "@id": `${COMPANY.canonicalUrl}/#organization`,
      name: COMPANY.brandName,
      url: COMPANY.canonicalUrl,
    },
    areaServed: [...COMPANY.operatingModel.areaServed],
    url: canonicalUrl,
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
