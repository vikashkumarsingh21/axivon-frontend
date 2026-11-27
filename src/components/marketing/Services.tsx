"use client";

import { m, useReducedMotion } from "framer-motion";
import {
  Code2,
  Smartphone,
  BrainCircuit,
  PenTool,
  ArrowUpRight,
  CheckCircle,
  Search,
  Megaphone,
  Layers,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { SectionHeader } from "@/components/ui";
import type { ServiceData } from "@/lib/content/content-db";
import { SITE_FACTS } from "@/config/siteFacts";

interface FlagshipService {
  id: string;
  title: string;
  badge: string;
  description: string;
  href: string;
  icon: typeof Code2;
  stack: string[];
  deliverables: string[];
  highlight: string;
  image: string;
}

interface ServicesProps {
  services?: ServiceData[];
}

const FLAGSHIP_SERVICES: FlagshipService[] = [
  {
    id: "web-dev",
    title: "Web Platforms & SaaS Engineering",
    badge: "Full-Stack Web",
    description:
      "Engineered from first principles for blistering speed, rigorous type-safety, and seamless conversions. We build modern digital products that rank effortlessly and scale with your company.",
    href: "/services/web-development",
    icon: Code2,
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "Node.js", "PostgreSQL"],
    deliverables: [
      "Optimized Core Web Vitals & high-speed performance",
      "SSR & Edge-rendered dynamic architectures",
      "Full API & database integrations",
    ],
    highlight: "High Availability Web Architecture",
    image: "/assets/images/services/web-development.jpg",
  },
  {
    id: "mobile-dev",
    title: "Native & Cross-Platform Mobile Apps",
    badge: "iOS & Android",
    description:
      "Fluid, responsive mobile applications that look at home on any device. We build production-ready mobile systems designed for real store approvals, fast offline states, and rapid updates.",
    href: "/services/mobile-app-development",
    icon: Smartphone,
    stack: ["React Native", "Flutter", "TypeScript", "Expo", "REST APIs", "Push Services"],
    deliverables: [
      "App Store & Google Play compliance",
      "Native device telemetry & hardware integrations",
      "Offline caching & background synchronization",
    ],
    highlight: "Cross-Platform Codebase Parity",
    image: "/assets/images/services/mobile-development.jpg",
  },
  {
    id: "ai-solutions",
    title: "Enterprise AI & Workflow Systems",
    badge: "AI Automation",
    description:
      "Pragmatic, cost-effective artificial intelligence integrated directly into operational business workflows. Custom AI agents, document processing pipelines, and conversational interfaces.",
    href: "/services/ai-solutions",
    icon: BrainCircuit,
    stack: ["Gemini 2.5", "LLM APIs", "Python", "Vector Databases", "Embeddings", "FastAPI"],
    deliverables: [
      "Enterprise agentic workflows & tooling integration",
      "Custom RAG search over proprietary business data",
      "Production-grade token & cost management",
    ],
    highlight: "Deterministic Enterprise AI Pipelines",
    image: "/assets/images/services/ai-solutions.jpg",
  },
  {
    id: "ui-ux",
    title: "UI/UX Design Systems & Product Strategy",
    badge: "Product Design",
    description:
      "Human-centered user interfaces crafted to eliminate friction and turn visitors into long-term customers. We design scalable design tokens, interaction prototypes, and brand-aligned component libraries.",
    href: "/services/ui-ux-design",
    icon: PenTool,
    stack: ["Figma", "Design Tokens", "Design Systems", "Prototyping", "WCAG 2.1 AA"],
    deliverables: [
      "High-fidelity responsive UI components",
      "Interactive design prototypes & usability reviews",
      "Developer-ready design tokens & specifications",
    ],
    highlight: "WCAG Accessible Design Systems",
    image: "/assets/images/services/ui-ux-design.jpg",
  },
];

const COMPLEMENTARY_SERVICES = [
  {
    title: "Technical SEO & Performance Audits",
    href: "/services/seo-optimization",
    icon: Search,
    desc: "Speed optimization, structured data schemas, crawl budget recovery, and Google Core Web Vitals compliance.",
  },
  {
    title: "Performance Digital Marketing",
    href: "/services/digital-marketing",
    icon: Megaphone,
    desc: "Targeted customer acquisition, conversion rate optimization (CRO), and multichannel tracking funnels.",
  },
  {
    title: "Cloud Infrastructure & DevOps",
    href: "/services/cloud-solutions",
    icon: Layers,
    desc: "Automated CI/CD pipelines, container orchestration, edge caching, and scalable cloud databases.",
  },
  {
    title: "Custom Enterprise Software",
    href: "/services/custom-software-development",
    icon: Terminal,
    desc: "Bespoke internal systems, ERP tooling, and database automation designed for your operations.",
  },
];

export default function Services({ services }: ServicesProps = {}) {
  const shouldReduceMotion = useReducedMotion();

  // If dynamic services are provided from DB, overlay updated fields
  const displayedFlagship: FlagshipService[] = services && services.length > 0
    ? FLAGSHIP_SERVICES.map((staticSrv) => {
        const match = services.find(
          (s) =>
            s.slug === staticSrv.id ||
            (s.slug === "web-development" && staticSrv.id === "web-dev") ||
            (s.slug === "mobile-app-development" && staticSrv.id === "mobile-dev") ||
            staticSrv.href.endsWith(s.slug)
        );
        if (!match) return staticSrv;
        return {
          ...staticSrv,
          title: match.title || staticSrv.title,
          badge: match.badge || staticSrv.badge,
          description: match.shortDescription || staticSrv.description,
          stack: match.technologies && match.technologies.length > 0
            ? match.technologies.map((t: any) => (typeof t === "string" ? t : t.name || ""))
            : staticSrv.stack,
          deliverables:
            match.benefits && match.benefits.length > 0
              ? match.benefits.map((b: any) => (typeof b === "string" ? b : (b.title || b.description || "")))
              : staticSrv.deliverables,
        };
      })
    : FLAGSHIP_SERVICES;

  return (
    <section id="services" className="relative bg-[#0a0a0a] py-14 sm:py-20 lg:py-28 border-t border-[#1f1f1f]">
      {/* Background radial accent */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-0 top-1/4 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,_rgba(232,160,100,0.04),_transparent_70%)]"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* ── Desktop Sticky Layout: Sticky Heading Column on Left, 4 Discipline Cards Scrolling on Right ───── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Sticky Header on Desktop */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <SectionHeader
              overline="Agency Capabilities"
              heading={
                <>
                  Engineered with precision.{" "}
                  <span className="text-gradient-amber">Built for real business impact.</span>
                </>
              }
              body="We combine creative design intuition with rigorous software engineering. Explore our core disciplines below."
              align="left"
            />
            <div className="hidden lg:flex flex-col gap-3 pt-2">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#e8a064] hover:text-[#f0b07a] transition-colors"
              >
                <span>Explore All {SITE_FACTS.services.count} Services</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <div className="flex flex-wrap gap-2 pt-2">
                {["Next.js 16", "React 19", "AI Telemetry", "TypeScript", "Cloud Systems"].map((p) => (
                  <span key={p} className="rounded-full border border-[#262626] bg-[#141414] px-3 py-1 text-xs text-[#8e8e93]">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: 4 Flagship Discipline Cards Scrolling */}
          <div className="lg:col-span-7 flex flex-col gap-6 sm:gap-8">
            {displayedFlagship.map((srv, idx) => {
              const Icon = srv.icon;
              return (
                <m.div
                  key={srv.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="reveal-on-scroll group relative flex flex-col justify-between rounded-2xl border border-[#222222] bg-[#121212] p-7 transition-all duration-300 hover:border-[#383838] hover:bg-[#161616] hover:shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
                >
                  <div>
                    {/* Top Bar: Icon + Badge */}
                    <div className="mb-6 flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[rgba(232,160,100,0.2)] bg-[#21180f] text-[#e8a064]">
                        <Icon className="h-6 w-6" strokeWidth={1.8} />
                      </div>
                      <span className="rounded-full border border-[#29313B] bg-[#151A21] px-3 py-1 font-mono text-[11px] font-medium text-[#A7B0BC]">
                        {srv.badge}
                      </span>
                    </div>

                    {/* Feature Image */}
                    <div className="relative mb-6 w-full overflow-hidden rounded-xl border border-[#262626] aspect-[16/9]">
                      <Image
                        src={srv.image}
                        alt={srv.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 700px"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-transparent to-transparent opacity-80" />
                    </div>

                    {/* Title & Description */}
                    <h3 className="mb-3 font-heading text-2xl font-bold tracking-tight text-[#F3F5F7] group-hover:text-[#e8a064] transition-colors">
                      {srv.title}
                    </h3>
                    <p className="mb-6 text-sm leading-relaxed text-[#A7B0BC] font-light">
                      {srv.description}
                    </p>

                    {/* Deliverables Checklist */}
                    <div className="mb-6 space-y-2 border-y border-[#1e1e1e] py-4">
                      {srv.deliverables.map((d) => (
                        <div key={d} className="flex items-center gap-2.5 text-xs text-[#d4d4d8]">
                          <CheckCircle className="h-3.5 w-3.5 text-[#e8a064] shrink-0" />
                          <span>{d}</span>
                        </div>
                      ))}
                    </div>

                    {/* Tech Stack Pills */}
                    <div className="mb-6 flex flex-wrap gap-1.5">
                      {srv.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-[#262626] bg-[#171717] px-2.5 py-1 font-mono text-[11px] text-[#8e8e93]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Bottom CTA Link */}
                  <Link
                    href={srv.href}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-tight text-[#e8a064] transition-transform group-hover:translate-x-1"
                  >
                    <span>Explore Service Details</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </m.div>
              );
            })}
          </div>
        </div>

        {/* ── Complementary Specialized Disciplines ─────────────── */}
        <div className="mt-14 sm:mt-20 border-t border-[#1f1f1f] pt-10 sm:pt-14">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h4 className="font-heading text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#7E8997]">
              Additional Specialized Capabilities
            </h4>
            <Link
              href="/services"
              className="text-xs sm:text-sm font-semibold text-[#e8a064] hover:underline"
            >
              View All {SITE_FACTS.services.count} Services →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COMPLEMENTARY_SERVICES.map((comp) => {
              const CompIcon = comp.icon;
              return (
                <Link
                  key={comp.title}
                  href={comp.href}
                  className="reveal-on-scroll group rounded-xl border border-[#222222] bg-[#121212] p-5 transition-all hover:border-[#383838] hover:bg-[#161616]"
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#1c1c1e] text-[#a1a1aa] transition-colors group-hover:text-[#e8a064]">
                    <CompIcon className="h-4 w-4" />
                  </div>
                  <h5 className="font-heading mb-1.5 text-sm sm:text-base font-semibold text-[#F3F5F7] group-hover:text-[#e8a064] transition-colors">
                    {comp.title}
                  </h5>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#A7B0BC] font-light">
                    {comp.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
