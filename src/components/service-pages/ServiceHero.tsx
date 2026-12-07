import PublicHero from "@/components/marketing/PublicHero";
import type { ServiceData } from "@/data/services";

export default function ServiceHero({ service }: { service: ServiceData }) {
  const message = encodeURIComponent(`Hi Axivon Technologies, I'm interested in your ${service.title} services.`);
  return <PublicHero eyebrow={service.badge} title={service.title} description={service.heroDescription}
    primary={{label: "Get Free Consultation", href: `/contact?service=${encodeURIComponent(service.slug)}#contact-form`}}
    secondary={{label: "WhatsApp Chat", href: `https://wa.me/919473263768?text=${message}`}}
    image={`/assets/images/services/${service.slug}.jpg`} imageAlt="" />;
}
