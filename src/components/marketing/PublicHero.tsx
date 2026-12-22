import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { TrackedActionLink } from "@/components/conversion/TrackedCtaLink";

interface HeroAction {
  label: string;
  href: string;
  eventType?: "whatsapp" | "consultation" | "phone" | "service";
}

interface PublicHeroProps {
  eyebrow?: string;
  title: ReactNode;
  description: string;
  primary: HeroAction;
  secondary: HeroAction;
  tertiary?: HeroAction;
  serviceId?: string;
  ctaLocation?: string;
  image: string;
  imageAlt: string;
  mediaAspect?: "editorial" | "wide";
  mediaFit?: "cover" | "contain";
  media?: ReactNode;
  children?: ReactNode;
}

export default function PublicHero(props: PublicHeroProps) {
  const mediaClasses = [
    "public-hero__media",
    props.mediaAspect === "wide" ? "public-hero__media--wide" : "",
    props.mediaFit === "contain" ? "public-hero__media--contain" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const isExternal = (href: string) => /^https?:\/\//.test(href);

  return (
    <section className="public-hero">
      <div className="public-hero__frame">
        <div className="public-hero__grid">
          <div className="public-hero__copy">
            {props.eyebrow && <p className="public-hero__eyebrow">{props.eyebrow}</p>}
            <h1>{props.title}</h1>
            <p className="public-hero__description">{props.description}</p>
            <div className="public-hero__actions">
              {props.primary.eventType ? (
                <TrackedActionLink
                  className="public-action public-action--primary"
                  href={props.primary.href}
                  eventType={props.primary.eventType}
                  ctaLocation={`${props.ctaLocation || "hero"}_primary`}
                  serviceId={props.serviceId}
                >
                  {props.primary.label}<ArrowUpRight aria-hidden="true" size={18} />
                </TrackedActionLink>
              ) : (
                <Link className="public-action public-action--primary" href={props.primary.href}>
                  {props.primary.label}<ArrowUpRight aria-hidden="true" size={18} />
                </Link>
              )}
              {props.secondary.eventType ? (
                <TrackedActionLink
                  className="public-action public-action--secondary"
                  href={props.secondary.href}
                  eventType={props.secondary.eventType}
                  ctaLocation={`${props.ctaLocation || "hero"}_secondary`}
                  serviceId={props.serviceId}
                  {...(isExternal(props.secondary.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {props.secondary.label}<span aria-hidden="true">→</span>
                </TrackedActionLink>
              ) : (
                <Link
                  className="public-action public-action--secondary"
                  href={props.secondary.href}
                  {...(isExternal(props.secondary.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {props.secondary.label}<span aria-hidden="true">→</span>
                </Link>
              )}
              {props.tertiary && (
                <Link
                  className="public-action text-[var(--home-muted,#ccc3b7)] hover:text-[var(--home-accent,#e4aa86)] transition-colors text-sm font-medium underline underline-offset-4 decoration-[var(--home-line-strong,#6b6257)]"
                  href={props.tertiary.href}
                >
                  {props.tertiary.label}
                </Link>
              )}
            </div>
          </div>
          <div className={mediaClasses}>
            <Image
              src={props.image}
              alt={props.imageAlt}
              fill
              priority
              sizes="(min-width: 1280px) 580px, (min-width: 900px) 45vw, 94vw"
              className="object-cover object-center"
            />
            {props.media}
          </div>
        </div>
        {props.children}
      </div>
    </section>
  );
}
