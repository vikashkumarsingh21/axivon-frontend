"use client";

import React, { useRef, useState } from "react";
import {
  Compass,
  Map,
  Wand2,
  Code2,
  Gauge,
  Rocket,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SectionHeader } from "@/components/ui";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export interface StepItem {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
  outcome: string;
  deliverables: string[];
}

export const PROCESS_STEPS: StepItem[] = [
  {
    number: "01",
    title: "Discovery & Consultation",
    description:
      "We start by listening — understanding your business goals, audience, competitive landscape, and real constraints before a single line of code is written.",
    icon: Compass,
    outcome: "Shared clarity on what to build and why",
    deliverables: ["Requirements brief", "Scope document", "Initial timeline"],
  },
  {
    number: "02",
    title: "Planning & Strategy",
    description:
      "A concrete roadmap, technical architecture, and delivery plan aligned with your operational goals and budget. No guesswork — just clear milestones.",
    icon: Map,
    outcome: "Detailed project roadmap with milestones",
    deliverables: ["Tech stack decision", "Sprint plan", "Risk assessment"],
  },
  {
    number: "03",
    title: "Design & Prototyping",
    description:
      "Interactive wireframes and high-fidelity designs that prioritise clear user journeys, fast load experience, and brand alignment — before development begins.",
    icon: Wand2,
    outcome: "Approved designs ready for development",
    deliverables: ["UI/UX wireframes", "Prototype", "Brand alignment check"],
  },
  {
    number: "04",
    title: "Development",
    description:
      "Robust, scalable implementation using modern tech stacks. Clean code, documented, and built for maintainability — not just the launch day.",
    icon: Code2,
    outcome: "Working, tested codebase at every sprint",
    deliverables: ["Feature builds", "API integrations", "Version control"],
  },
  {
    number: "05",
    title: "Testing & Optimization",
    description:
      "Thorough quality checks — functionality, performance, cross-device responsiveness, and accessibility — so the product works in real-world conditions.",
    icon: Gauge,
    outcome: "Rigorous QA testing before go-live",
    deliverables: ["QA testing", "Performance audit", "Accessibility check"],
  },
  {
    number: "06",
    title: "Launch & Support",
    description:
      "Smooth deployment, post-launch monitoring, and ongoing support. We stay with you — so the product improves with your business, not just at delivery.",
    icon: Rocket,
    outcome: "Stable launch with ongoing improvement",
    deliverables: ["Deployment", "Monitoring setup", "Support plan"],
  },
];

export function ProcessScrubbedTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const stepsContainerRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(1);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        // 1. Scrub progress rail line
        if (progressLineRef.current && stepsContainerRef.current) {
          gsap.fromTo(
            progressLineRef.current,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: stepsContainerRef.current,
                start: "top 70%",
                end: "bottom 75%",
                scrub: 0.4,
              },
            }
          );
        }

        // 2. Step Activation triggers
        const stepElements = gsap.utils.toArray<HTMLElement>(".process-step-node");
        stepElements.forEach((el, index) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 60%",
            end: "bottom 60%",
            onEnter: () => setActiveStep(index + 1),
            onEnterBack: () => setActiveStep(index + 1),
          });
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="relative">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left Column: Sticky Title + Live Counter */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8">
          <SectionHeader
            overline="How We Work"
            heading={
              <>
                A clear process{" "}
                <span className="text-gradient-amber">from idea to launch.</span>
              </>
            }
            body="We keep the process practical, transparent, and focused on delivering real, usable outcomes — not just deliverables."
          />

          {/* Live Active Step Counter (Desktop) */}
          <div className="hidden lg:block rounded-2xl border border-[#262626] bg-[#141414] p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs uppercase tracking-widest font-mono text-[#8e8e93]">
                Current Phase
              </span>
              <div className="flex items-center gap-1.5">
                {PROCESS_STEPS.map((s, idx) => (
                  <span
                    key={s.number}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      activeStep === idx + 1
                        ? "w-6 bg-[#e8a064]"
                        : activeStep > idx + 1
                        ? "w-2 bg-[#e8a064]/50"
                        : "w-2 bg-[#2a2a2a]"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-mono text-4xl font-extrabold text-[#e8a064]">
                {String(activeStep).padStart(2, "0")}
              </span>
              <span className="font-mono text-xl font-bold text-neutral-600">/ 06</span>
            </div>

            <p className="mt-2 text-base font-bold text-[#f4f4f5] transition-colors">
              {PROCESS_STEPS[activeStep - 1]?.title}
            </p>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#e8a064]/20 bg-[#2a1f14]/50 px-3.5 py-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#e8a064]" strokeWidth={2} />
              <p className="text-xs font-medium text-[#e8a064]">
                {PROCESS_STEPS[activeStep - 1]?.outcome}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: 6-Step Process Cards with Vertical Progress Rail */}
        <div ref={stepsContainerRef} className="lg:col-span-7 relative">
          {/* Vertical Progress Rail (Desktop) */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-6 top-8 bottom-8 w-0.5 bg-[#262626] z-0"
          >
            <div
              ref={progressLineRef}
              style={{ transformOrigin: "top center" }}
              className="w-full h-full bg-gradient-to-b from-[#e8a064] via-[#f59e0b] to-[#10b981]"
            />
          </div>

          {/* Steps List */}
          <div className="flex flex-col gap-8 sm:gap-10">
            {PROCESS_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isCurrent = activeStep === idx + 1;
              const isPassed = activeStep > idx + 1;

              return (
                <div
                  key={step.number}
                  className="process-step-node relative flex gap-5 sm:gap-6 items-start"
                >
                  {/* Step Number Node */}
                  <div
                    className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border text-sm font-bold transition-all duration-300 shadow-md ${
                      isCurrent
                        ? "border-[#e8a064] bg-[#2a1f14] text-[#e8a064] ring-4 ring-[#e8a064]/20 scale-105"
                        : isPassed
                        ? "border-[#e8a064]/50 bg-[#1a1612] text-[#e8a064]"
                        : "border-[#262626] bg-[#141414] text-[#71717a]"
                    }`}
                  >
                    {step.number}
                  </div>

                  {/* Step Card Body */}
                  <div
                    className={`flex-1 rounded-2xl border p-6 sm:p-7 transition-all duration-300 ${
                      isCurrent
                        ? "border-[rgba(232,160,100,0.35)] bg-[#171717] shadow-[0_12px_32px_rgba(0,0,0,0.6)]"
                        : "border-[#262626] bg-[#141414] hover:border-[#333333] hover:bg-[#161616]"
                    }`}
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isCurrent
                            ? "bg-[#2a1f14] text-[#e8a064]"
                            : "bg-[#1c1c1e] text-[#71717a]"
                        }`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={2} />
                      </div>
                      <div>
                        <h3
                          className={`text-lg sm:text-xl font-bold tracking-tight transition-colors ${
                            isCurrent ? "text-[#e8a064]" : "text-[#f4f4f5]"
                          }`}
                        >
                          {step.title}
                        </h3>
                        <p className="mt-1 text-sm sm:text-base leading-relaxed text-[#a1a1aa]">
                          {step.description}
                        </p>
                      </div>
                    </div>

                    {/* Outcome Callout */}
                    <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#e8a064]/15 bg-[#2a1f14]/60 px-3.5 py-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#e8a064]" strokeWidth={2} />
                      <p className="text-xs font-medium text-[#e8a064]">{step.outcome}</p>
                    </div>

                    {/* Deliverables Tags */}
                    <div className="flex flex-wrap gap-2">
                      {step.deliverables.map((d) => (
                        <span
                          key={d}
                          className="rounded-full border border-[#303030] bg-[#1c1c1e] px-2.5 py-1 text-[11px] font-medium text-[#8e8e93]"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Static SSR Fallback for Process Timeline (Zero CLS Guarantee)
 */
export function ProcessStaticFallback() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
      <div className="lg:col-span-5 space-y-8">
        <SectionHeader
          overline="How We Work"
          heading={
            <>
              A clear process{" "}
              <span className="text-gradient-amber">from idea to launch.</span>
            </>
          }
          body="We keep the process practical, transparent, and focused on delivering real, usable outcomes — not just deliverables."
        />
      </div>

      <div className="lg:col-span-7 flex flex-col gap-8">
        {PROCESS_STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.number} className="relative flex gap-5 sm:gap-6 items-start">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#262626] bg-[#141414] text-sm font-bold text-[#e8a064]">
                {step.number}
              </div>
              <div className="flex-1 rounded-2xl border border-[#262626] bg-[#141414] p-6 sm:p-7">
                <div className="flex items-start gap-4 mb-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1c1c1e] text-[#71717a]">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#f4f4f5]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm sm:text-base leading-relaxed text-[#a1a1aa]">
                      {step.description}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {step.deliverables.map((d) => (
                    <span
                      key={d}
                      className="rounded-full border border-[#303030] bg-[#1c1c1e] px-2.5 py-1 text-[11px] font-medium text-[#8e8e93]"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ProcessScrubbedTimeline;
