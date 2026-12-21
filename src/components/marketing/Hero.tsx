import PublicHero from "./PublicHero";
import HeroFilm from "./HeroFilm";
import { HOMEPAGE_STATS } from "@/data/company-stats";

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
  const capabilities = content?.capabilityBadges ?? ["Web Architecture", "Mobile Systems", "AI Automation", "UI/UX Design", "Technical SEO"];
  return (
    <PublicHero eyebrow={content?.eyebrow || "Technology & Digital Agency — India"}
      title={<>{content?.headline || "We build digital products that"} <em>{content?.highlight || "move businesses forward."}</em></>}
      description={content?.subcopy || "Axivon Technologies designs and engineers high-performance websites, mobile apps, AI systems, and custom software for startups, healthcare teams, educational platforms, and ambitious businesses."}
      ctaLocation="homepage_hero"
      primary={{label: content?.primaryCtaText || "Start a Project", href: content?.primaryCtaLink || "/contact#contact-form", eventType: "consultation"}}
      secondary={{label: content?.secondaryCtaText || "View Selected Work", href: content?.secondaryCtaLink || "/portfolio"}}
      image="/assets/images/why-choose-us/engineering-team-workspace.jpg" imageAlt="The Axivon team working together in the studio" media={<HeroFilm />}>
      <dl className="public-stats">{HOMEPAGE_STATS.map(stat => <div key={stat.id}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}</dl>
      {capabilities.length > 0 && <ul className="public-capabilities" aria-label="Capabilities">{capabilities.map(label => <li key={label}>{label}</li>)}</ul>}
    </PublicHero>
  );
}
