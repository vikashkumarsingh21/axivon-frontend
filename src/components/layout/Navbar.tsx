"use client";

import { useMotionPreference } from "@/hooks/useMotionPreference";

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import ServicesMenu from "./ServicesMenu";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  m,
  type Variants,
} from "framer-motion";
import { ChevronDown, Briefcase, Sparkles, ArrowRight } from "lucide-react";
import { isPortalOrStandaloneRoute } from "@/lib/utils";
import { trackCtaClick } from "@/lib/analytics";
import { captureFirstTouchAttribution } from "@/lib/attribution/utm";

const EASE_NAV = [0.22, 1, 0.36, 1] as const;

interface NavLink {
  label: string;
  href: string;
  hasDropdown?: boolean;
}

const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Industries", href: "/industries" },
  { label: "Portfolio", href: "/portfolio", hasDropdown: true },
  { label: "Blog", href: "/blog" },
  { label: "Resources", href: "/resources" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];

const EASE: [number, number, number, number] = [0.4, 0, 0.2, 1];

/* ── Mobile full-screen overlay variants ─────────────────────── */
const overlayVariants: Variants = {
  closed: {
    opacity: 0,
    transition: { duration: 0.3, ease: EASE },
  },
  open: {
    opacity: 1,
    transition: { duration: 0.35, ease: EASE },
  },
};

const mobileLinkListVariants: Variants = {
  closed: {},
  open: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
};

const mobileLinkItemVariants: Variants = {
  closed: { opacity: 0, y: 12 },
  open: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_NAV } },
};

const mobileActionsVariants: Variants = {
  closed: { opacity: 0, y: 16 },
  open: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_NAV, delay: 0.35 } },
};

export default function Navbar({ careersEnabled = false }: { careersEnabled?: boolean } = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  const [mobilePortfolioOpen, setMobilePortfolioOpen] = useState(false);
  const shouldReduceMotion = useMotionPreference();
  const pathname = usePathname();
  const portfolioContainerRef = useRef<HTMLLIElement>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const navLinks: NavLink[] = useMemo(() => {
    return NAV_LINKS.filter((link: NavLink) => link.href !== "/careers" || careersEnabled);
  }, [careersEnabled]);

  const mobileNavLinks: NavLink[] = useMemo(() => {
    const links = [...NAV_LINKS];
    const servicesIdx = links.findIndex((l) => l.href === "/services");
    if (servicesIdx !== -1) {
      links.splice(servicesIdx + 1, 0, { label: "Pricing & Packages", href: "/pricing" });
    }
    return links.filter((link: NavLink) => link.href !== "/careers" || careersEnabled);
  }, [careersEnabled]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const menuButton = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const desktop = window.matchMedia("(min-width: 1280px)");
    const closeOnDesktop = () => { if (desktop.matches) setIsOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    const panel = drawer.current;
    panel?.querySelector<HTMLButtonElement>('button[aria-label="Close menu"]')?.focus();
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !panel) return;
      const elements = Array.from(panel.querySelectorAll<HTMLElement>("a[href],button:not([disabled])")).filter(el => el.getClientRects().length);
      const first = elements[0], last = elements.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    panel?.addEventListener("keydown", trapFocus);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      panel?.removeEventListener("keydown", trapFocus);
      document.body.style.overflow = previousOverflow;
      if (!desktop.matches) menuButton.current?.focus({preventScroll:true});
    };
  }, [isOpen]);

  // Close menus on route change
  useEffect(() => {
    setIsOpen(false);
    setPortfolioOpen(false);
    setMobilePortfolioOpen(false);
  }, [pathname]);

  // Close on Escape or click outside
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (portfolioOpen) setPortfolioOpen(false);
        if (isOpen) setIsOpen(false);
      }
    },
    [isOpen, portfolioOpen]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Click outside to close desktop dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        portfolioContainerRef.current &&
        !portfolioContainerRef.current.contains(e.target as Node)
      ) {
        setPortfolioOpen(false);
      }
    };

    if (portfolioOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [portfolioOpen]);

  useEffect(() => {
    captureFirstTouchAttribution();
  }, [pathname]);

  const handleMouseEnterPortfolio = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setPortfolioOpen(true);
    setHovered("/portfolio");
  };

  const handleMouseLeavePortfolio = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setPortfolioOpen(false);
      setHovered(null);
    }, 150);
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/portfolio") {
      return pathname.startsWith("/portfolio") || pathname.startsWith("/demo-projects");
    }
    return pathname.startsWith(href);
  };

  // Do not render global marketing navbar on portals, auth screens, or demo projects
  if (isPortalOrStandaloneRoute(pathname)) {
    return null;
  }

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-[#F7F6F2] transition-colors duration-200 ${
        scrolled ? "border-b border-[#DFDDD6]" : "border-b border-[#DFDDD6]/70"
      }`}
    >
      <div className="scroll-progress-bar" aria-hidden="true" />
      <nav className="mx-auto flex max-w-[90rem] items-center justify-between px-4 py-3 sm:px-6 lg:px-10">
        {/* ── Logo ──────────────────────────────────────────────── */}
        <Link
          href="/"
          className="group relative z-[60] flex items-center rounded-md transition-opacity hover:opacity-90"
          aria-label="Axivon Technologies Home"
        >
          <Image
            src="/assets/logo/logo-full.png"
            alt="Axivon Technologies Logo"
            width={220}
            height={60}
            priority
            className="h-10 w-auto sm:h-11 lg:h-12 object-contain"
          />
        </Link>

        {/* ── Desktop Navigation ─────────────────────────────────── */}
        <ul
          className="hidden items-center gap-1 xl:flex"
          onMouseLeave={() => {
            if (!portfolioOpen) setHovered(null);
          }}
        >
          {navLinks.map((link) => {
            if (link.href === "/services") return <ServicesMenu key={pathname + link.href} />;
            if (link.hasDropdown) {
              return (
                <li
                  key={link.href}
                  ref={portfolioContainerRef}
                  className="relative"
                  onMouseEnter={handleMouseEnterPortfolio}
                  onMouseLeave={handleMouseLeavePortfolio}
                >
                  <div className="flex items-center">
                    <Link
                      href={link.href}
                      onClick={() => setPortfolioOpen(false)}
                      className={`relative z-10 flex items-center rounded-l-full pl-4 pr-1 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] ${
                        isActive(link.href)
                          ? "text-[#161817] font-semibold"
                          : "text-[#525754] hover:text-[#161817]"
                      }`}
                    >
                      <span>{link.label}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPortfolioOpen((v) => !v)}
                      aria-expanded={portfolioOpen}
                      aria-haspopup="true"
                      aria-label="Portfolio menu options"
                      className="relative z-10 flex items-center rounded-r-full pr-3 pl-1 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] text-[#525754] hover:text-[#161817]"
                    >
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          portfolioOpen ? "rotate-180 text-[#2F4F46]" : "text-[#525754]"
                        }`}
                      />
                    </button>
                  </div>

                  {hovered === link.href && !portfolioOpen && (
                    <m.span
                      layoutId="nav-hover-pill"
                      className="absolute inset-0 rounded-full bg-[#EFECE6]"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
                      }
                    />
                  )}

                  {/* ── Portfolio Dropdown Card ── */}
                  <AnimatePresence>
                    {portfolioOpen && (
                      <m.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute left-0 top-full mt-2 w-80 rounded-xl border border-[#DFDDD6] bg-[#FFFFFF] p-2.5 z-50"
                        role="menu"
                        aria-orientation="vertical"
                        aria-label="Portfolio submenu"
                      >
                        <div className="space-y-1">
                          {/* Option 1: Selected Work */}
                          <Link
                            href="/portfolio"
                            role="menuitem"
                            onClick={() => setPortfolioOpen(false)}
                            className={`group flex items-start gap-3 rounded-lg p-3 transition-colors ${
                              pathname === "/portfolio"
                                ? "bg-[#EFECE6] text-[#161817]"
                                : "hover:bg-[#EFECE6] text-[#161817]"
                            }`}
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DFDDD6] bg-[#F7F6F2] text-[#2F4F46] group-hover:border-[#2F4F46]/40 transition-colors">
                              <Briefcase className="h-4 w-4" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-semibold text-[#161817] group-hover:text-[#2F4F46] transition-colors">
                                  Selected Work
                                </span>
                                <ArrowRight className="h-3 w-3 text-[#525754] group-hover:text-[#2F4F46] transition-colors" />
                              </div>
                              <p className="mt-0.5 text-xs text-[#525754] leading-relaxed">
                                Explore verified projects and case studies.
                              </p>
                            </div>
                          </Link>

                          {/* Option 2: Demo Projects */}
                          <Link
                            href="/demo-projects"
                            role="menuitem"
                            onClick={() => setPortfolioOpen(false)}
                            className={`group flex items-start gap-3 rounded-lg p-3 transition-colors ${
                              pathname === "/demo-projects"
                                ? "bg-[#EFECE6] text-[#161817]"
                                : "hover:bg-[#EFECE6] text-[#161817]"
                            }`}
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DFDDD6] bg-[#F7F6F2] text-[#2F4F46] group-hover:border-[#2F4F46]/40 transition-colors">
                              <Sparkles className="h-4 w-4" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-semibold text-[#161817] group-hover:text-[#2F4F46] transition-colors flex items-center gap-1.5">
                                  Demo Projects
                                  <span className="rounded-full bg-[#EFECE6] border border-[#D4CEC4] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#5C5346]">
                                    Demo
                                  </span>
                                </span>
                                <ArrowRight className="h-3 w-3 text-[#525754] group-hover:text-[#2F4F46] transition-colors" />
                              </div>
                              <p className="mt-0.5 text-xs text-[#525754] leading-relaxed">
                                Explore interactive concept demonstrations.
                              </p>
                            </div>
                          </Link>
                        </div>
                      </m.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            }

            return (
              <li
                key={link.href}
                className="relative"
                onMouseEnter={() => setHovered(link.href)}
              >
                <Link
                  href={link.href}
                  className={`relative z-10 block whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] ${
                    isActive(link.href)
                      ? "text-[#161817] font-semibold"
                      : "text-[#525754] hover:text-[#161817]"
                  }`}
                >
                  {link.label}
                </Link>
                {hovered === link.href && (
                  <m.span
                    layoutId="nav-hover-pill"
                    className="absolute inset-0 rounded-full bg-[#EFECE6]"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
                    }
                  />
                )}
              </li>
            );
          })}
        </ul>

        {/* ── Desktop Actions (Customer-Focused — Portals moved to Footer) ── */}
        <div className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
          <Link
            href="/pricing"
            className="hidden items-center rounded-full border border-[#DFDDD6] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#161817] transition-colors hover:border-[#2F4F46] hover:text-[#2F4F46] xl:inline-flex"
          >
            Pricing
          </Link>

          <Link
            href="/contact#contact-form"
            onClick={() => trackCtaClick("Start a Project", "header_desktop")}
            className="hidden rounded-full bg-[#2F4F46] px-5 py-2.5 text-sm font-semibold tracking-tight text-[#FFFFFF] transition-colors hover:bg-[#233C35] xl:inline-flex"
          >
            Start a Project
          </Link>

          {/* ── Quick Header CTA (mobile / tablet) ─────────────── */}
          <Link
            href="/contact#contact-form"
            onClick={() => trackCtaClick("Start a Project", "header_mobile")}
            className="inline-flex xl:hidden items-center justify-center rounded-full bg-[#2F4F46] px-4 py-2 text-xs font-semibold tracking-tight text-[#FFFFFF] hover:bg-[#233C35] transition-colors whitespace-nowrap min-h-[40px] sm:min-h-[44px]"
          >
            Start a Project
          </Link>

          {/* ── Hamburger Button (mobile / tablet) ───────────────── */}
          <button
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            ref={menuButton}
            aria-controls="mobile-menu"
            onClick={() => setIsOpen((v) => !v)}
            className="relative z-[60] flex h-11 w-11 items-center justify-center rounded-full border border-[#DFDDD6] bg-[#FFFFFF] text-[#161817] hover:bg-[#EFECE6] xl:hidden"
          >
            <span className="relative flex h-3.5 w-4 flex-col justify-between">
              <m.span
                className="h-[2px] w-full bg-current"
                animate={isOpen ? { rotate: 45, y: 5.5 } : { rotate: 0, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
              />
              <m.span
                className="h-[2px] w-full bg-current"
                animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              />
              <m.span
                className="h-[2px] w-full bg-current"
                animate={isOpen ? { rotate: -45, y: -5.5 } : { rotate: 0, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
              />
            </span>
          </button>
        </div>
      </nav>

      {/* ═══════════════════════════════════════════════════════════
          MOBILE FULL-SCREEN NAVIGATION OVERLAY
          ═══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {isOpen && (
          <m.div
            key="mobile-menu"
            id="mobile-menu"
            ref={drawer}
            aria-modal="true"
            role="dialog"
            aria-label="Mobile navigation"
            initial="closed"
            animate="open"
            exit="closed"
            variants={overlayVariants}
            className="fixed inset-0 top-0 z-[70] overscroll-contain flex flex-col bg-[#F7F6F2] text-[#161817] xl:hidden overflow-y-auto"
            style={{ height: "100dvh" }}
          >
            {/* Top bar inside overlay (matches header) */}
            <div className="flex items-center justify-between border-b border-[#DFDDD6] px-4 py-3 sm:px-6 shrink-0">
              <Link
                href="/"
                onClick={() => setIsOpen(false)}
                className="flex items-center"
                aria-label="Axivon Technologies Home"
              >
                <Image
                  src="/assets/logo/logo-full.png"
                  alt="Axivon Technologies Logo"
                  width={180}
                  height={48}
                  className="h-10 w-auto sm:h-11 object-contain"
                />
              </Link>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setIsOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#DFDDD6] bg-[#FFFFFF] text-[#161817] hover:bg-[#EFECE6]"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="4" y1="4" x2="14" y2="14" />
                  <line x1="14" y1="4" x2="4" y2="14" />
                </svg>
              </button>
            </div>

            {/* Navigation links */}
            <m.ul
              variants={mobileLinkListVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="flex flex-1 flex-col justify-start gap-1 px-6 sm:px-10 py-6"
            >
              {mobileNavLinks.map((link) => {
                if (link.href === "/services") return <ServicesMenu key={link.href} mobile onNavigate={() => setIsOpen(false)} />;
                if (link.hasDropdown) {
                  return (
                    <m.li key={link.href} variants={mobileLinkItemVariants} className="flex flex-col">
                      <div className="flex items-center justify-between rounded-xl px-2">
                        <Link
                          href={link.href}
                          onClick={() => setIsOpen(false)}
                          className={`flex-1 px-2 py-3 text-2xl font-medium transition-colors sm:text-3xl ${
                            isActive(link.href)
                              ? "text-[#2F4F46] font-semibold"
                              : "text-[#161817] hover:text-[#2F4F46]"
                          }`}
                        >
                          {link.label}
                        </Link>
                        <button
                          type="button"
                          onClick={() => setMobilePortfolioOpen((prev) => !prev)}
                          aria-expanded={mobilePortfolioOpen}
                          aria-label="Toggle portfolio submenu"
                          className="p-3 text-[#525754] hover:text-[#161817] rounded-xl"
                        >
                          <ChevronDown
                            className={`h-6 w-6 transition-transform duration-200 ${
                              mobilePortfolioOpen ? "rotate-180 text-[#2F4F46]" : "text-[#525754]"
                            }`}
                          />
                        </button>
                      </div>

                      <AnimatePresence>
                        {mobilePortfolioOpen && (
                          <m.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden pl-4 pr-2 pt-1 pb-3 space-y-2 border-l border-[#DFDDD6] ml-4 mt-1"
                          >
                            <Link
                              href="/portfolio"
                              onClick={() => setIsOpen(false)}
                              className="block rounded-xl bg-[#FFFFFF] p-3 text-base text-[#161817] hover:bg-[#EFECE6] border border-[#DFDDD6]"
                            >
                              <div className="font-semibold text-[#161817]">Selected Work</div>
                              <p className="text-xs text-[#525754] mt-0.5">
                                Explore verified projects and case studies.
                              </p>
                            </Link>
                            <Link
                              href="/demo-projects"
                              onClick={() => setIsOpen(false)}
                              className="block rounded-xl bg-[#FFFFFF] p-3 text-base text-[#161817] hover:bg-[#EFECE6] border border-[#DFDDD6]"
                            >
                              <div className="flex items-center gap-2 font-semibold text-[#161817]">
                                <span>Demo Projects</span>
                                <span className="rounded-full bg-[#EFECE6] border border-[#D4CEC4] px-1.5 py-0.5 text-[9px] text-[#5C5346]">
                                  Demo
                                </span>
                              </div>
                              <p className="text-xs text-[#525754] mt-0.5">
                                Explore interactive concept demonstrations.
                              </p>
                            </Link>
                          </m.div>
                        )}
                      </AnimatePresence>
                    </m.li>
                  );
                }

                return (
                  <m.li key={link.href} variants={mobileLinkItemVariants}>
                    <Link
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      className={`group flex items-center justify-between rounded-xl px-4 py-3 text-2xl font-medium transition-colors sm:text-3xl ${
                        isActive(link.href)
                          ? "text-[#2F4F46] font-semibold"
                          : "text-[#161817] hover:text-[#2F4F46] hover:bg-[#EFECE6]"
                      }`}
                    >
                      <span>{link.label}</span>
                      {isActive(link.href) && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#2F4F46]" />
                      )}
                    </Link>
                  </m.li>
                );
              })}
            </m.ul>

            {/* Bottom actions */}
            <m.div
              variants={mobileActionsVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="border-t border-[#DFDDD6] bg-[#EFECE6] px-6 py-6 sm:px-10 shrink-0"
            >
              <div className="flex flex-col gap-3">
                <Link
                  href="/contact#contact-form"
                  onClick={() => {
                    trackCtaClick("Start a Project", "header_mobile_drawer");
                    setIsOpen(false);
                  }}
                  className="flex items-center justify-center gap-2 rounded-full bg-[#2F4F46] px-6 py-4 text-base font-semibold text-[#FFFFFF] transition-colors hover:bg-[#233C35]"
                >
                  Start a Project
                </Link>
                <div className="flex items-center justify-center gap-6 pt-1 text-xs font-medium text-[#525754]">
                  <a href="https://employee.axivontech.in" className="hover:text-[#2F4F46]">
                    Employee Portal
                  </a>
                  <span aria-hidden="true" className="text-[#C5C1B7]">·</span>
                  <a href="https://intern.axivontech.in" className="hover:text-[#2F4F46]">
                    Intern Portal
                  </a>
                </div>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
