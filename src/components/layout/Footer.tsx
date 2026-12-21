"use client";

import {
  FaLinkedin,
  FaInstagram,
  FaWhatsapp,
} from "react-icons/fa";

import { m, type Variants } from "framer-motion";
import { Mail, Globe, ChevronDown } from "lucide-react";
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
  { label: "Team Login", href: "/login" },
  { label: "Intern Portal", href: "/intern/dashboard" },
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
  {
    label: "LinkedIn",
    href: COMPANY.social.linkedin,
    icon: FaLinkedin,
  },
  {
    label: "Instagram",
    href: COMPANY.social.instagram,
    icon: FaInstagram,
  },
];

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" as any } },
};

/* ── Mobile accordion section ────────────────────────────────── */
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
    <div className="border-b border-[#262626] md:border-none">
      <h2 className="font-heading mb-4 hidden text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F5F7] md:block">{title}</h2>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="font-heading flex w-full items-center justify-between py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F5F7] md:hidden"
        aria-controls={panelId}
        aria-expanded={open}
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 text-[#7E8997] transition-transform duration-200 md:hidden ${
            open ? "rotate-180 text-[#e8a064]" : ""
          }`}
        />
      </button>
      <div
        id={panelId}
        className={`${open ? "block pb-4" : "hidden"} md:block md:pb-0`}
      >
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

  // Do not render global marketing footer on portals, auth screens, or demo projects
  if (isPortalOrStandaloneRoute(pathname)) {
    return null;
  }

  return (
    <footer className="border-t border-[#262626] bg-[#0c0c0d] pt-10 sm:pt-16 pb-28 sm:pb-32 lg:pb-16 text-[#a1a1aa]">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
        <m.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={containerVariants}
        >
          {/* ── Link columns ─────────────────────────────────── */}
          <m.div
            variants={itemVariants}
            className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr] md:gap-10"
          >
            {/* Brand column */}
            <div className="mb-8 md:mb-0">
              <Link href="/" className="inline-block">
                <Image
                  src="/assets/logo/logo-full.png"
                  alt="Axivon Technologies Logo"
                  width={220}
                  height={60}
                  className="h-12 w-auto object-contain brightness-0 invert"
                />
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A7B0BC] font-light text-pretty">
                We craft digital products that help modern businesses look credible, operate efficiently, and grow with confidence.
              </p>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#e8a064]">
                Future-ready technology for modern businesses
              </p>
              <div className="mt-6 flex items-center gap-3">
                {SOCIAL_LINKS.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-[#262626] bg-[#141414] text-[#A7B0BC] transition-colors hover:border-[#e8a064] hover:text-[#F3F5F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064]/40"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Company — accordion on mobile */}
            <FooterAccordion title="Company">
              <ul className="flex flex-col gap-3 md:gap-2.5">
                {companyLinks.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="block py-1 md:py-0 text-sm text-[#A7B0BC] transition-colors hover:text-[#F3F5F7]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterAccordion>

            {/* Services — accordion on mobile */}
            <FooterAccordion title="Services">
              <ul className="flex flex-col gap-3 md:gap-2.5">
                {SERVICE_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="block py-1 md:py-0 text-sm text-[#A7B0BC] transition-colors hover:text-[#F3F5F7]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterAccordion>

            {/* Contact — accordion on mobile */}
            <FooterAccordion title="Contact">
              <ul className="flex flex-col gap-3 md:gap-2.5">
                <li>
                  <a
                    href={`mailto:${COMPANY.contact.email}`}
                    className="inline-flex items-center gap-2 py-1 md:py-0 text-sm text-[#A7B0BC] transition-colors hover:text-[#F3F5F7]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#e8a064]" />
                    {COMPANY.contact.email}
                  </a>
                </li>

                <li>
                  <a
                    href={`https://wa.me/${COMPANY.contact.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppClick("footer")}
                    className="inline-flex items-center gap-2 py-1 md:py-0 text-sm text-[#A7B0BC] transition-colors hover:text-[#F3F5F7]"
                  >
                    <FaWhatsapp className="h-4 w-4 shrink-0 text-[#4ade80]" />
                    {COMPANY.contact.phoneDisplay}
                  </a>
                </li>

                <li>
                  <a
                    href={COMPANY.canonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 py-1 md:py-0 text-sm text-[#A7B0BC] transition-colors hover:text-[#F3F5F7]"
                  >
                    <Globe className="h-4 w-4 shrink-0 text-[#e8a064]" />
                    axivontech.in
                  </a>
                </li>
              </ul>
            </FooterAccordion>
          </m.div>
        </m.div>

        {/* ── Bottom bar ──────────────────────────────────────── */}
        <m.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.4, ease: "easeOut" as any }}
          className="mt-8 sm:mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#1E2530] pt-6 sm:pt-8 text-center text-xs sm:text-sm text-[#7E8997] lg:flex-row lg:text-left"
        >
          <p>© 2026 {COMPANY.brandName}. All Rights Reserved.</p>

          <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
            {LEGAL_LINKS.map((link, index) => (
              <span key={link.label} className="flex items-center gap-x-2.5">
                <Link href={link.href} className="text-xs sm:text-sm text-[#7E8997] transition-colors hover:text-[#F3F5F7]">
                  {link.label}
                </Link>
                {index < LEGAL_LINKS.length - 1 && <span className="text-[#364152]">•</span>}
              </span>
            ))}
          </nav>

          <div className="flex items-center gap-3 text-xs text-[#7E8997]">
            <nav aria-label="Portals" className="flex items-center gap-2.5">
              {PORTAL_UTILITY_LINKS.map((link, index) => (
                <span key={link.label} className="flex items-center gap-2.5">
                  <Link href={link.href} className="text-xs text-[#7E8997] transition-colors hover:text-[#F3F5F7]">
                    {link.label}
                  </Link>
                  {index < PORTAL_UTILITY_LINKS.length - 1 && <span className="text-[#364152]">·</span>}
                </span>
              ))}
            </nav>
            <span className="hidden xl:inline text-[#364152]">|</span>
            <p className="hidden xl:block text-[#7E8997]">Remote-first engineering.</p>
          </div>
        </m.div>
      </div>
    </footer>
  );
}
