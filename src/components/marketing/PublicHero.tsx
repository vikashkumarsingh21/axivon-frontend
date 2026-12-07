import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface HeroAction {
  label: string;
  href: string;
}

interface PublicHeroProps {
  eyebrow?: string;
  title: ReactNode;
  description: string;
  primary: HeroAction;
  secondary: HeroAction;
  image: string;
  imageAlt: string;
  media?: ReactNode;
  children?: ReactNode;
}

export default function PublicHero(props: PublicHeroProps) {
  return (
    <section className="public-hero">
      <div className="public-hero__frame">
        <div className="public-hero__grid">
          <div className="public-hero__copy">
            {props.eyebrow && <p className="public-hero__eyebrow">{props.eyebrow}</p>}
            <h1>{props.title}</h1>
            <p className="public-hero__description">{props.description}</p>
            <div className="public-hero__actions">
              <Link className="public-action public-action--primary" href={props.primary.href}>
                {props.primary.label}<ArrowUpRight aria-hidden="true" size={18} />
              </Link>
              <Link className="public-action public-action--secondary" href={props.secondary.href}>
                {props.secondary.label}<span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <div className="public-hero__media">
            <Image src={props.image} alt={props.imageAlt} fill priority sizes="(min-width: 1280px) 570px, (min-width: 900px) 44vw, 94vw" />
            {props.media}
          </div>
        </div>
        {props.children}
      </div>
    </section>
  );
}
