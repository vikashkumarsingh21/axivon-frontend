import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronDown, PlayCircle, Shield, Code, Cpu, Target, Briefcase, ChevronRight } from "lucide-react";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "About Axivon Technologies | Website & Software Development Company",
  description:
    "Learn about Axivon Technologies, founded by Vikash Kumar and P. Rokhiya Khanam. Remote-first web development, mobile apps, AI solutions, UI/UX design, and custom software.",
  path: "/about",
  absoluteTitle: true,
});

import { getAboutPageContent, DEFAULT_ABOUT_CONTENT } from "@/lib/content/content-db";
import ScrollReveal from "@/components/shared/ScrollReveal";
import { getStaggerDelay } from "@/lib/utils";
import { COMPANY } from "@/lib/company";
import { SITE_FACTS } from "@/config/siteFacts";

export default async function AboutPage() {
  const content = (await getAboutPageContent()) || DEFAULT_ABOUT_CONTENT;
  const hero = content.hero || DEFAULT_ABOUT_CONTENT.hero;
  const founder = content.founder || DEFAULT_ABOUT_CONTENT.founder;
  const values = content.values && content.values.length > 0 ? content.values : DEFAULT_ABOUT_CONTENT.values;
  const milestones = content.milestones && content.milestones.length > 0 ? content.milestones : DEFAULT_ABOUT_CONTENT.milestones;

  return (
    <div className="bg-[#0a0a0a] text-white selection:bg-[#e8a064] selection:text-[#0a0a0a] min-h-screen font-sans">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "About", url: "/about" },
        ]}
      />
      
      {/* 01 — ABOUT HERO */}
      <section className="relative w-full h-[90vh] min-h-[600px] flex items-center pt-24 overflow-hidden border-b border-white/[0.05]">
        {/* Video Background Layer */}
        <div className="absolute inset-0 z-0 bg-black">
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="/assets/images/team/vikas-kumar-founder.jpg"
            className="absolute inset-0 w-full h-full object-cover opacity-[0.35]"
          >
            <source src="/assets/about/hero/axivon-about-hero-team.mp4" type="video/mp4" />
          </video>
          {/* Subtle gradient overlay to ensure text contrast */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/50 to-transparent" />
        </div>

        {/* Content */}
        <div className="container relative z-10 mx-auto px-6 lg:px-12">
          <div className="max-w-4xl">
            <p className="text-[#e8a064] font-semibold tracking-widest text-xs uppercase mb-6 flex items-center gap-3">
              <span className="w-8 h-px bg-[#e8a064]/50" />
              {hero.eyebrow || DEFAULT_ABOUT_CONTENT.hero.eyebrow}
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[4.5rem] font-bold leading-[1.08] tracking-tight text-[#F3F5F7] mb-8 text-balance">
              {hero.headline || DEFAULT_ABOUT_CONTENT.hero.headline}
            </h1>
            <p className="text-lg md:text-xl text-[#A7B0BC] max-w-2xl leading-relaxed font-light mb-10 text-pretty">
              {hero.subcopy || DEFAULT_ABOUT_CONTENT.hero.subcopy}
            </p>
            <div className="flex items-center gap-5 flex-wrap">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full bg-[#e8a064] px-8 py-3.5 text-sm font-semibold tracking-tight text-[#0f0f0f] shadow-[0_4px_16px_rgba(232,160,100,0.25)] transition-all hover:bg-white"
              >
                Start a Conversation
              </Link>
              <Link
                href="#story"
                className="text-[#A7B0BC] hover:text-white flex items-center gap-2 transition-colors duration-200 uppercase tracking-widest text-xs font-semibold"
              >
                Our Story <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — COMPANY INTRODUCTION */}
      <section id="story" className="py-14 sm:py-20 lg:py-32 border-b border-white/[0.05] bg-[#0a0a0a]">
        <ScrollReveal className="container mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
            <div className="lg:col-span-4">
              <h2 className="text-[#e8a064] font-semibold tracking-widest text-xs uppercase mb-4 sticky top-32">
                Who We Are
              </h2>
            </div>
            <div className="lg:col-span-8">
              <h3 className="font-heading text-2xl sm:text-3xl md:text-4xl font-semibold leading-snug mb-8 text-[#F3F5F7] text-balance">
                We are a technology company focused on delivering resilient architecture and intuitive user experiences.
              </h3>
              <div className="text-[#A7B0BC] space-y-6 text-base sm:text-lg leading-relaxed max-w-3xl font-light text-pretty">
                {content.mission && (
                  <p>
                    <strong className="text-white font-medium block text-xs uppercase tracking-wider text-[#e8a064] mb-1">Our Mission</strong>
                    {content.mission}
                  </p>
                )}
                {content.vision && (
                  <p>
                    <strong className="text-white font-medium block text-xs uppercase tracking-wider text-[#e8a064] mb-1">Our Vision</strong>
                    {content.vision}
                  </p>
                )}
                {!content.mission && !content.vision && (
                  <>
                    <p>
                      Axivon Technologies was founded with a vision to help businesses embrace digital transformation through modern technology solutions. We believe every business deserves access to enterprise-grade infrastructure.
                    </p>
                    <p>
                      Whether we are engineering complex custom software, developing consumer mobile applications, or implementing machine learning automation, our focus remains on outcomes rather than just deliverables.
                    </p>
                  </>
                )}
              </div>

              {/* Verified Operating Model & Portfolio Summary */}
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/[0.08] pt-8">
                <div className="rounded-xl border border-white/[0.08] bg-[#141414] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e8a064]">
                    Operating Model
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-white">
                    {COMPANY.operatingModel.serviceAreaHeadline}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                    Online consultations & remote sprints (no walk-in storefront).
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#141414] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e8a064]">
                    {SITE_FACTS.projects.display} Case Studies
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-white">
                    {SITE_FACTS.projects.clientCount} Client Projects · 1 Internal · 2 IoT Prototypes
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                    Every portfolio work labeled by scope and status.
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#141414] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e8a064]">
                    Direct Contact
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-white">
                    {COMPANY.contact.email}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                    {COMPANY.contact.phoneDisplay} · {COMPANY.contact.responseSla}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 03 — WHAT WE BELIEVE / OUR APPROACH */}
      <section className="py-14 sm:py-20 lg:py-32 border-b border-white/[0.05] bg-[#0e0e0e]">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
            <div className="lg:col-span-4">
              <ScrollReveal>
                <h2 className="text-[#e8a064] font-semibold tracking-widest text-xs uppercase mb-4 sticky top-32">
                  Our Approach
                </h2>
                <p className="text-gray-400 text-sm max-w-xs mt-6">
                  The core principles that guide how we engineer software and design digital products.
                </p>
              </ScrollReveal>
            </div>
            <div className="lg:col-span-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">
                {values.map((val, idx) => (
                  <ScrollReveal key={val.title || idx} delay={getStaggerDelay(idx, 0.05, 0.2)}>
                    <div className="w-10 h-10 border border-white/10 rounded-sm flex items-center justify-center mb-6">
                      <span className="text-[#e8a064] font-mono text-sm">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h4 className="text-xl font-medium mb-3">{val.title}</h4>
                    <p className="text-gray-400 font-light leading-relaxed">{val.description}</p>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 & 05 — WHAT WE BUILD & CAPABILITIES */}
      <section className="py-14 sm:py-20 lg:py-32 border-b border-white/[0.05] bg-[#0a0a0a]">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="mb-20">
            <h2 className="text-[#e8a064] font-semibold tracking-widest text-xs uppercase mb-6">
              What We Build
            </h2>
            <h3 className="text-3xl md:text-5xl font-medium leading-tight max-w-3xl">
              From robust enterprise architecture to precise consumer experiences.
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 border-b border-white/10 pb-20 mb-20">
            <div className="space-y-4">
              <Code className="w-6 h-6 text-[#e8a064]" />
              <h4 className="text-xl font-medium">Digital Products & Apps</h4>
              <p className="text-gray-400 text-sm font-light leading-relaxed">
                Full-cycle development of Web Applications, SaaS platforms, and native Mobile Applications designed for scale and performance.
              </p>
            </div>
            <div className="space-y-4">
              <Cpu className="w-6 h-6 text-[#e8a064]" />
              <h4 className="text-xl font-medium">AI & ML Systems</h4>
              <p className="text-gray-400 text-sm font-light leading-relaxed">
                Intelligent automation, predictive models, data processing pipelines, and integration of Large Language Models into existing workflows.
              </p>
            </div>
            <div className="space-y-4">
              <Shield className="w-6 h-6 text-[#e8a064]" />
              <h4 className="text-xl font-medium">Custom Enterprise Software</h4>
              <p className="text-gray-400 text-sm font-light leading-relaxed">
                Internal portals, CRM systems, secure databases, and cloud infrastructure modernization tailored to complex operational needs.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            <div className="lg:col-span-1">
              <h4 className="text-sm uppercase tracking-widest text-neutral-400 font-semibold mb-6">Technology Stack</h4>
            </div>
            <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-8">
              <div className="space-y-3">
                <span className="block text-white font-medium border-b border-white/10 pb-2">Frontend</span>
                <ul className="text-gray-400 text-sm space-y-2 font-light">
                  <li>Next.js</li>
                  <li>React</li>
                  <li>TypeScript</li>
                  <li>Tailwind CSS</li>
                </ul>
              </div>
              <div className="space-y-3">
                <span className="block text-white font-medium border-b border-white/10 pb-2">Backend</span>
                <ul className="text-gray-400 text-sm space-y-2 font-light">
                  <li>Node.js</li>
                  <li>Python</li>
                  <li>Express</li>
                  <li>REST & GraphQL</li>
                </ul>
              </div>
              <div className="space-y-3">
                <span className="block text-white font-medium border-b border-white/10 pb-2">Database</span>
                <ul className="text-gray-400 text-sm space-y-2 font-light">
                  <li>PostgreSQL</li>
                  <li>Prisma ORM</li>
                  <li>Firebase</li>
                  <li>Redis</li>
                </ul>
              </div>
              <div className="space-y-3">
                <span className="block text-white font-medium border-b border-white/10 pb-2">Cloud & AI</span>
                <ul className="text-gray-400 text-sm space-y-2 font-light">
                  <li>AWS / Vercel</li>
                  <li>Docker</li>
                  <li>Machine Learning</li>
                  <li>IoT Integration</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06 — HOW WE WORK */}
      <section className="py-14 sm:py-20 lg:py-32 border-b border-white/[0.05] bg-[#0e0e0e]">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
            <div className="lg:col-span-4">
              <h2 className="text-[#e8a064] font-semibold tracking-widest text-xs uppercase mb-4 sticky top-32">
                Process
              </h2>
            </div>
            <div className="lg:col-span-8">
              <div className="relative border-l border-white/10 ml-4 md:ml-6 space-y-16 pb-8">
                
                <div className="relative pl-10">
                  <span className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-[#0e0e0e] border-2 border-[#e8a064]" />
                  <h4 className="text-xl font-medium text-white mb-2">01. Understand & Plan</h4>
                  <p className="text-gray-400 font-light leading-relaxed">
                    We align on business objectives, user needs, and technical constraints. We define the project scope, architecture, and timeline before writing a single line of code.
                  </p>
                </div>
                
                <div className="relative pl-10">
                  <span className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-[#0e0e0e] border-2 border-white/20" />
                  <h4 className="text-xl font-medium text-white mb-2">02. Design & Prototype</h4>
                  <p className="text-gray-400 font-light leading-relaxed">
                    We map out user journeys and create intuitive interfaces. Prototypes ensure we validate usability and visual direction early.
                  </p>
                </div>

                <div className="relative pl-10">
                  <span className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-[#0e0e0e] border-2 border-white/20" />
                  <h4 className="text-xl font-medium text-white mb-2">03. Build & Validate</h4>
                  <p className="text-gray-400 font-light leading-relaxed">
                    Our engineering team develops the product using modern, scalable practices. Continuous testing ensures security, performance, and reliability.
                  </p>
                </div>

                <div className="relative pl-10">
                  <span className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-[#0e0e0e] border-2 border-white/20" />
                  <h4 className="text-xl font-medium text-white mb-2">04. Launch & Improve</h4>
                  <p className="text-gray-400 font-light leading-relaxed">
                    We handle deployment and infrastructure. Post-launch, we monitor analytics and user feedback to iterate and optimize the system.
                  </p>
                </div>

              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 08 — HUMAN / FOUNDER SECTION */}
      <section id="leadership" className="py-14 sm:py-20 lg:py-32 border-b border-white/[0.05] bg-[#0a0a0a]">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="mb-16 md:mb-24 max-w-2xl">
            <h2 className="text-[#e8a064] font-semibold tracking-widest text-xs uppercase mb-4">
              Our Leadership
            </h2>
            <h3 className="text-3xl md:text-5xl font-medium leading-tight">
              The people behind Axivon Technologies.
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
            {/* Founder Profile */}
            <ScrollReveal delay={0}>
              <div className="flex flex-col group">
                <div className="relative aspect-[4/5] w-full max-w-[280px] mb-8 overflow-hidden bg-[#111] border border-white/10 rounded-sm">
                  <Image
                    src={founder.image || COMPANY.founders[0].image}
                    alt={`${founder.name || COMPANY.founders[0].name}, ${founder.role || COMPANY.founders[0].role} of Axivon Technologies`}
                    fill
                    className="object-cover object-top"
                  />
                </div>
                <h4 className="text-2xl font-medium text-white mb-1">{founder.name || COMPANY.founders[0].name}</h4>
                <p className="text-[#e8a064] text-sm font-semibold mb-4">{founder.role || COMPANY.founders[0].role}</p>
                <div className="text-gray-400 font-light leading-relaxed space-y-4 max-w-sm">
                  <p>
                    <strong className="text-gray-300 font-medium">Focus:</strong> {founder.bio || "Strategic Direction, Software Architecture & AI Innovation"}
                  </p>
                  {founder.quote && (
                    <p className="italic text-neutral-400 border-l-2 border-[#e8a064]/30 pl-4 py-1">
                      "{founder.quote}"
                    </p>
                  )}
                </div>
              </div>
            </ScrollReveal>

            {/* Co-Founder Profile */}
            <ScrollReveal delay={0.08}>
              <div className="flex flex-col group">
                <div className="relative aspect-[4/5] w-full max-w-[280px] mb-8 overflow-hidden bg-[#111] border border-white/10 rounded-sm">
                  <Image
                    src="/assets/images/team/rokhiya-khanam-cofounder.jpg"
                    alt="P. Rokhiya Khanam, Co-Founder of Axivon Technologies"
                    fill
                    className="object-cover object-top"
                  />
                </div>
                <h4 className="text-2xl font-medium text-white mb-1">P. Rokhiya Khanam</h4>
                <p className="text-[#e8a064] text-sm font-semibold mb-4">Co-Founder</p>
                <div className="text-gray-400 font-light leading-relaxed space-y-4 max-w-sm">
                  <p>
                    <strong className="text-gray-300 font-medium">Focus:</strong> Operational Excellence, Client Experience & Business Growth
                  </p>
                  <p className="italic text-neutral-400 border-l-2 border-[#e8a064]/30 pl-4 py-1">
                    "Ensuring every client engagement achieves real business results and flawless execution."
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 09 — COMPANY JOURNEY / MILESTONES */}
      <section className="py-14 sm:py-20 lg:py-32 border-b border-white/[0.05] bg-[#0e0e0e]">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <h2 className="text-[#e8a064] font-semibold tracking-widest text-xs uppercase mb-4">
                Milestones
              </h2>
              <h3 className="text-3xl font-medium">The Journey</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/5 border border-white/5">
            {milestones.map((m, idx) => (
              <ScrollReveal key={idx} delay={getStaggerDelay(idx, 0.06, 0.2)} className="bg-[#0e0e0e] p-8">
                <span className="text-[#e8a064] font-mono text-xl mb-4 block">{m.year}</span>
                <h4 className="text-lg font-medium text-white mb-3">{m.title}</h4>
                <p className="text-neutral-400 text-sm font-light leading-relaxed">{m.description}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 11 — FAQ */}
      <section className="py-14 sm:py-20 lg:py-32 border-b border-white/[0.05] bg-[#0a0a0a]">
        <ScrollReveal className="container mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
            <div className="lg:col-span-4">
              <h2 className="text-[#e8a064] font-semibold tracking-widest text-xs uppercase mb-4 sticky top-32">
                Frequently Asked
              </h2>
            </div>
            <div className="lg:col-span-8 space-y-2">
              
              <details className="group border-b border-white/10 pb-4 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between py-4 text-lg font-medium text-white">
                  What types of businesses do you work with?
                  <span className="transition duration-300 group-open:-rotate-180 text-neutral-400">
                    <ChevronDown className="w-5 h-5" />
                  </span>
                </summary>
                <div className="text-gray-400 font-light leading-relaxed pb-4 pr-8">
                  We partner with ambitious startups, growing mid-market companies, and established enterprises across industries like healthcare, education, retail, and manufacturing who need reliable digital solutions.
                </div>
              </details>

              <details className="group border-b border-white/10 pb-4 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between py-4 text-lg font-medium text-white">
                  Do you build custom software?
                  <span className="transition duration-300 group-open:-rotate-180 text-neutral-400">
                    <ChevronDown className="w-5 h-5" />
                  </span>
                </summary>
                <div className="text-gray-400 font-light leading-relaxed pb-4 pr-8">
                  Yes. A significant portion of our work involves architecting and developing bespoke software, internal tools, and CRM systems that out-of-the-box solutions cannot support.
                </div>
              </details>

              <details className="group border-b border-white/10 pb-4 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between py-4 text-lg font-medium text-white">
                  How does a typical project start?
                  <span className="transition duration-300 group-open:-rotate-180 text-neutral-400">
                    <ChevronDown className="w-5 h-5" />
                  </span>
                </summary>
                <div className="text-gray-400 font-light leading-relaxed pb-4 pr-8">
                  Every engagement begins with a discovery conversation. We discuss your business goals, technical challenges, and timeline. From there, we provide a structured proposal outlining architecture, scope, and deliverables.
                </div>
              </details>

            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 12 — FINAL CTA */}
      <section className="py-20 sm:py-14 sm:py-20 lg:py-32 bg-[#e8a064] text-[#0a0a0a]">
        <ScrollReveal className="container mx-auto px-6 lg:px-12 text-center">
          <h2 className="text-4xl md:text-5xl font-medium mb-8 max-w-2xl mx-auto">
            Have a problem worth solving? Let's talk about what you're building.
          </h2>
          <Link
            href="/contact"
            className="inline-flex items-center gap-3 bg-[#0a0a0a] text-white px-8 py-4 rounded-sm font-semibold hover:bg-[#1a1a1a] transition-colors duration-300"
          >
            Start a Conversation <ArrowRight className="w-4 h-4" />
          </Link>
        </ScrollReveal>
      </section>

    </div>
  );
}

