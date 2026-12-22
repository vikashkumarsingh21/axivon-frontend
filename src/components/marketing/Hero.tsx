import PublicHero from "./PublicHero";
import HeroFilm from "./HeroFilm";
import { HOMEPAGE_STATS } from "@/data/company-stats";
import { COMPANY } from "@/lib/company";
import { getWhatsAppUrl } from "@/config/contact";

export interface HeroProps {
  content?: {
    eyebrow?: string;
    headline?: string;
    highlight?: string;
    subcopy?: string;
    primaryCtaText?: string;
    primaryCtaLink?: string;
    secondaryCtaText?: string;
    secondaryCtaLink?: string;
    capabilityBadges?: string[];
  };
}

export default function Hero({ content }: HeroProps = {}) {
  const capabilities = content?.capabilityBadges ?? [
    "Web Platforms",
    "Custom Software & ERP",
    "Mobile Apps",
    "AI Automation",
    "Technical SEO",
  ];

  const eyebrow = content?.eyebrow || COMPANY.operatingModel.serviceAreaHeadline;
  const whatsappHref = getWhatsAppUrl(COMPANY.contact.whatsappMessage);

  return (
    <PublicHero
      eyebrow={eyebrow}
      title={
        <>
          {content?.headline || "Production software built for"}{" "}
          <em>{content?.highlight || "startups & growing businesses."}</em>
        </>
      }
      description={
        content?.subcopy ||
        `${COMPANY.brandName} engineers high-performance websites, custom software and ERP systems, mobile apps, and practical AI automation — with direct engineer collaboration and full source ownership.`
      }
      ctaLocation="homepage_hero"
      primary={{
        label: content?.primaryCtaText || "Start a Project",
        href: content?.primaryCtaLink || "/contact#contact-form",
        eventType: "consultation",
      }}
      secondary={{
        label: "Chat on WhatsApp",
        href: whatsappHref,
        eventType: "whatsapp",
      }}
      tertiary={{
        label: content?.secondaryCtaText || "View Selected Work",
        href: content?.secondaryCtaLink || "/portfolio",
      }}
      image="/assets/images/why-choose-us/engineering-team-workspace.jpg"
      imageAlt={`${COMPANY.brandName} engineers collaborating on web and software systems`}
      mediaAspect="wide"
      media={<HeroFilm />}
    >
      <dl className="public-stats" aria-label="Verified company facts">
        {HOMEPAGE_STATS.map((stat) => (
          <div key={stat.id}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>
      {capabilities.length > 0 && (
        <ul className="public-capabilities" aria-label="Core engineering disciplines">
          {capabilities.map((label) => (
            <li key={label} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-1 w-1 rounded-full bg-[var(--home-accent)]"
              />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      )}
    </PublicHero>
  );
}
