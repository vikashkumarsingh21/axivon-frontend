"use client";

import {
  FaLinkedin,
  FaInstagram,
  FaWhatsapp,
} from "react-icons/fa";
import { m, type Variants } from "framer-motion";
import { Mail, Globe, ChevronDown, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { isPortalOrStandaloneRoute } from "@/lib/utils";
import { COMPANY } from "@/lib/company";
import { trackWhatsAppClick } from "@/lib/analytics";

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

const COMPANY_LINKS: FooterLink[] = [
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Pricing & Packages", href: "/pricing" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Client Reviews", href: "/reviews" },
  { label: "Blog", href: "/blog" },
  { label: "Tech Stack & Resources", href: "/resources" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
  { label: "Business Partner", href: "/business-partner" },
  { label: "Download Application", href: "/download" },
];

const PORTAL_UTILITY_LINKS: FooterLink[] = [
  { label: "Employee Portal", href: "https://employee.axivontech.in", external: true },
  { label: "Intern Portal", href: "https://intern.axivontech.in", external: true },
];

const LEGAL_LINKS: FooterLink[] = [
  { label: "Legal Center", href: "/legal" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Cookie Policy", href: "/cookie-policy" },
  { label: "Refund Policy", href: "/refund-cancellation-policy" },
  { label: "Security", href: "/security-policy" },
  { label: "Privacy Rights", href: "/privacy-requests" },
  { label: "Cookie Settings", href: "/cookie-preferences" },
];

const SERVICE_LINKS: FooterLink[] = [
  { label: "Web Development", href: "/services/web-development" },
  { label: "Focused Engineering Tracks", href: "/solutions" },
  { label: "Mobile App Development", href: "/services/mobile-app-development" },
  { label: "AI Solutions", href: "/services/ai-solutions" },
  { label: "Digital Marketing", href: "/services/digital-marketing" },
  { label: "SEO & SEM", href: "/services/seo-services" },
];

const SOCIAL_LINKS = [
  { label: "LinkedIn", href: COMPANY.social.linkedin, icon: FaLinkedin },
  { label: "Instagram", href: COMPANY.social.instagram, icon: FaInstagram },
];

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

function FooterAccordion({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-[#DFDDD6] md:border-none">
      <h2 className="font-mono mb-4 hidden text-[11px] font-semibold uppercase tracking-[0.14em] text-[#161817] md:block">
        {title}
      </h2>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="font-mono flex w-full items-center justify-between py-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#161817] md:hidden"
        aria-controls={panelId}
        aria-expanded={open}
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 text-[#525754] transition-transform duration-200 md:hidden ${
            open ? "rotate-180 text-[#2F4F46]" : ""
          }`}
        />
      </button>
      <div id={panelId} className={`${open ? "block pb-4" : "hidden"} md:block md:pb-0`}>
        {children}
      </div>
    </div>
  );
}

export default function Footer({ careersEnabled = false }: { careersEnabled?: boolean } = {}) {
  const pathname = usePathname();
  const companyLinks = COMPANY_LINKS.filter(
    (link) => link.href !== "/careers" || careersEnabled
  );

  if (isPortalOrStandaloneRoute(pathname)) {
    return null;
  }

  return (
    <footer className="border-t border-[#DFDDD6] bg-[#EFECE6] pt-12 sm:pt-16 pb-28 sm:pb-24 lg:pb-14 text-[#525754]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <m.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          variants={containerVariants}
        >
          <m.div
            variants={itemVariants}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr] md:gap-10"
          >
            {/* Brand column */}
            <div className="mb-8 md:mb-0">
              <Link href="/" className="inline-block" aria-label={`${COMPANY.brandName} Home`}>
                <Image
                  src="/assets/logo/logo-full.png"
                  alt={`${COMPANY.brandName} Logo`}
                  width={220}
                  height={60}
                  className="h-12 w-auto object-contain"
                />
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#525754] text-pretty">
                We design and engineer calm, dependable digital products that help modern businesses look credible, operate cleanly, and grow with confidence.
              </p>
              <p className="mt-3 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#5C5346]">
                {COMPANY.operatingModel.serviceAreaHeadline}
              </p>
              <div className="mt-6 flex items-center gap-2.5">
                {SOCIAL_LINKS.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DFDDD6] bg-[#FFFFFF] text-[#525754] transition-colors hover:border-[#2F4F46] hover:text-[#2F4F46]"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Company */}
            <FooterAccordion title="Company">
              <ul className="flex flex-col gap-2">
                {companyLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-[28px] items-center text-sm text-[#525754] transition-colors hover:text-[#2F4F46]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterAccordion>

            {/* Services */}
            <FooterAccordion title="Services">
              <ul className="flex flex-col gap-2">
                {SERVICE_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-[28px] items-center text-sm text-[#525754] transition-colors hover:text-[#2F4F46]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterAccordion>

            {/* Contact & Portals */}
            <FooterAccordion title="Contact">
              <ul className="flex flex-col gap-2">
                <li>
                  <a
                    href={`mailto:${COMPANY.contact.email}`}
                    className="inline-flex min-h-[28px] items-center gap-2 text-sm text-[#525754] transition-colors hover:text-[#2F4F46]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#2F4F46]" aria-hidden="true" />
                    <span>{COMPANY.contact.email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${COMPANY.contact.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppClick("footer")}
                    className="inline-flex min-h-[28px] items-center gap-2 text-sm text-[#525754] transition-colors hover:text-[#2F4F46]"
                  >
                    <FaWhatsapp className="h-4 w-4 shrink-0 text-[#2F4F46]" aria-hidden="true" />
                    <span>{COMPANY.contact.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={COMPANY.canonicalUrl}
                    className="inline-flex min-h-[28px] items-center gap-2 text-sm text-[#525754] transition-colors hover:text-[#2F4F46]"
                  >
                    <Globe className="h-4 w-4 shrink-0 text-[#2F4F46]" aria-hidden="true" />
                    <span>axivontech.in</span>
                  </a>
                </li>
              </ul>

              <div className="mt-6 border-t border-[#DFDDD6] pt-4">
                <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5346]">
                  Team Portals
                </p>
                <ul className="flex flex-col gap-1">
                  {PORTAL_UTILITY_LINKS.map((portal) => (
                    <li key={portal.label}>
                      <a
                        href={portal.href}
                        className="inline-flex min-h-[28px] items-center gap-1 text-xs font-medium text-[#525754] transition-colors hover:text-[#2F4F46]"
                      >
                        <span>{portal.label}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </FooterAccordion>
          </m.div>
        </m.div>

        {/* Bottom Legal Bar with accessible ≥28px tap targets */}
        <m.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 sm:mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#DFDDD6] pt-6 sm:pt-8 text-center text-xs text-[#525754] lg:flex-row lg:text-left"
        >
          <p className="shrink-0">© 2026 {COMPANY.brandName}. All Rights Reserved.</p>

          <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="inline-flex min-h-[28px] items-center px-1 text-xs text-[#525754] transition-colors hover:text-[#2F4F46]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <p className="shrink-0 text-xs text-[#5C5346]">Remote-first engineering.</p>
        </m.div>
      </div>
    </footer>
  );
}
