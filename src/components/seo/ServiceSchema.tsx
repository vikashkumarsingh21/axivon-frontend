import { serializeJsonLd } from "@/lib/seo/serialize-json-ld";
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
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",

    serviceType: name,

    name,

    description,

    provider: {
      "@type": "Organization",
      "@id": "https://axivontech.in/#organization",
      name: "Axivon Technologies",
      url: "https://axivontech.in",
    },

    areaServed: [
      { "@type": "Country", name: "India" },
      { "@type": "Country", name: "United States" },
    ],

    url,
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
