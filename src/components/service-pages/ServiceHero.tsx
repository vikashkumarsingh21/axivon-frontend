import PublicHero from "@/components/marketing/PublicHero";
import { WEB_DEVELOPMENT_OVERVIEW } from "@/config/pricing";
import type { ServiceData } from "@/data/services";

export default function ServiceHero({ service }: { service: ServiceData }) {
  const message = encodeURIComponent(
    `Hi Axivon Technologies, I'm interested in your ${service.title} services.`
  );
  const isWebDev = service.slug === "web-development";

  return (
    <PublicHero
      eyebrow={service.badge}
      title={service.title}
      description={service.heroDescription}
      serviceId={service.slug}
      ctaLocation="service_hero"
      primary={{
        label: isWebDev ? "Explore Tiers & Packages" : "Get Free Consultation",
        href: isWebDev
          ? "#web-packages"
          : `/contact?service=${encodeURIComponent(service.slug)}#contact-form`,
        eventType: isWebDev ? "service" : "consultation",
      }}
      secondary={{
        label: isWebDev ? "Get Free Consultation" : "WhatsApp Chat",
        href: isWebDev
          ? `/contact?service=${encodeURIComponent(service.slug)}#contact-form`
          : `https://wa.me/919473263768?text=${message}`,
        eventType: isWebDev ? "consultation" : "whatsapp",
      }}
      image={`/assets/images/services/${service.slug}.jpg`}
      imageAlt={
        isWebDev
          ? WEB_DEVELOPMENT_OVERVIEW.imageAlt
          : `${service.title} engineering showcase at Axivon Technologies`
      }
      mediaAspect={isWebDev ? "wide" : "editorial"}
      mediaFit={isWebDev ? "contain" : "cover"}
    />
  );
}
