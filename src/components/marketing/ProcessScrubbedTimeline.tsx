"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Compass,
  FileText,
  Code2,
  ShieldCheck,
  Rocket,
  Check,
  type LucideIcon,
} from "lucide-react";

export interface StepItem {
  number: string;
  title: string;
  phase: string;
  description: string;
  icon: LucideIcon;
  outcome: string;
  deliverables: string[];
}

export const PROCESS_STEPS: StepItem[] = [
  {
    number: "01",
    phase: "Discovery",
    title: "Discovery",
    description:
      "We clarify your business goals, user journeys, existing tools, and real constraints before proposing any architecture or estimate.",
    icon: Compass,
    outcome: "Shared clarity on what to build and why",
    deliverables: ["Requirements brief", "Constraint audit", "Priority list"],
  },
  {
    number: "02",
    phase: "Scope",
    title: "Scope & Architecture",
    description:
      "You receive a written technical scope covering stack choices, data model, milestone schedule, exclusions, and transparent pricing.",
    icon: FileText,
    outcome: "Signed roadmap with fixed deliverables",
    deliverables: ["Written scope", "System design", "UI wireframes"],
  },
  {
    number: "03",
    phase: "Build",
    title: "Build",
    description:
      "Iterative engineering sprints in TypeScript and Next.js or mobile frameworks with live staging previews and direct engineer updates.",
    icon: Code2,
    outcome: "Reviewable working software each sprint",
    deliverables: ["Feature builds", "API integrations", "Staging previews"],
  },
  {
    number: "04",
    phase: "QA",
    title: "QA & Performance",
    description:
      "Structured functional testing, responsive device checks, WCAG 2.2 AA accessibility audits, and Core Web Vitals verification before release.",
    icon: ShieldCheck,
    outcome: "Verified reliability across devices",
    deliverables: ["Functional QA", "A11y review", "Speed audit"],
  },
  {
    number: "05",
    phase: "Launch",
    title: "Launch & Support",
    description:
      "Smooth production deployment, monitoring setup, documentation, and full repository handover — plus optional ongoing maintenance.",
    icon: Rocket,
    outcome: "Stable launch with 100% ownership",
    deliverables: ["Production deploy", "Source handover", "Support plan"],
  },
];

export function ProcessScrubbedTimeline() {
  const stepsContainerRef = useRef<HTMLOListElement>(null);
  const [activeStep, setActiveStep] = useState(1);

  useEffect(() => {
    const steps = stepsContainerRef.current?.querySelectorAll(".process-step-node");
    if (!steps || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveStep(Number((entry.target as HTMLElement).dataset.step));
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px" }
    );
    steps.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, []);

  const current = PROCESS_STEPS[activeStep - 1] ?? PROCESS_STEPS[0];

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14 items-start">
      {/* Left Sticky Editorial Summary */}
      <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--home-accent)]">
            How We Deliver
          </p>
          <h2
            id="process-heading"
            className="mt-2 font-heading text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.12] text-[var(--home-ink)]"
          >
            Five predictable steps from{" "}
            <em className="font-serif font-normal text-[var(--home-accent)]">brief to launch.</em>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--home-muted)] max-w-[44ch]">
            No mystery sprints or vague milestones. You always know what is being built, what is coming next, and what you own at handover.
          </p>
        </div>

        {/* Matte Phase Ledger (Desktop) */}
        <div
          className="hidden lg:block rounded-2xl border border-[var(--home-line)] bg-[var(--home-surface)] p-6"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-4 border-b border-[var(--home-line)] pb-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--home-muted)]">
              Active Step
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {PROCESS_STEPS.map((s, idx) => (
                <span
                  key={s.number}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    activeStep === idx + 1
                      ? "w-6 bg-[var(--home-accent)]"
                      : activeStep > idx + 1
                      ? "w-2 bg-[var(--home-accent-border)]"
                      : "w-2 bg-[var(--home-line)]"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-[var(--home-accent)]">
              {current.number}
            </span>
            <span className="font-mono text-sm text-[var(--home-muted)]">/ 0{PROCESS_STEPS.length}</span>
          </div>

          <p className="mt-1 font-heading text-lg font-bold text-[var(--home-ink)]">
            {current.title}
          </p>
          <p className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-[var(--home-body)]">
            <Check className="h-3.5 w-3.5 shrink-0 text-[var(--home-accent)]" aria-hidden="true" />
            <span>{current.outcome}</span>
          </p>
        </div>

        {/* Horizontal step overview strip (compact) */}
        <ol
          className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs font-medium text-[var(--home-muted)]"
          aria-label="Delivery stages summary"
        >
          {PROCESS_STEPS.map((step, i) => (
            <li key={step.number} className="inline-flex items-center gap-2">
              <span className={activeStep === i + 1 ? "text-[var(--home-accent)] font-semibold" : ""}>
                {step.phase}
              </span>
              {i < PROCESS_STEPS.length - 1 && (
                <span aria-hidden="true" className="text-[var(--home-line-strong)]">
                  →
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>

      {/* Right Timeline Steps */}
      <ol ref={stepsContainerRef} className="lg:col-span-7 space-y-4">
        {PROCESS_STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isCurrent = activeStep === idx + 1;

          return (
            <li
              key={step.number}
              data-step={idx + 1}
              className={`process-step-node relative rounded-2xl border p-5 sm:p-6 transition-colors duration-200 ${
                isCurrent
                  ? "border-[var(--home-accent-border)] bg-[var(--home-surface-hover)]"
                  : "border-[var(--home-line)] bg-[var(--home-surface)]"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full border font-mono text-xs font-bold transition-colors ${
                      isCurrent
                        ? "border-[var(--home-accent)] bg-[var(--home-accent-soft)] text-[var(--home-accent)]"
                        : "border-[var(--home-line)] bg-[var(--home-band)] text-[var(--home-muted)]"
                    }`}
                  >
                    {step.number}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-heading text-lg sm:text-xl font-bold tracking-[-0.02em] text-[var(--home-ink)]">
                      {step.title}
                    </h3>
                    <Icon
                      className="h-4 w-4 shrink-0 text-[var(--home-accent)]"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  </div>

                  <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[var(--home-body)]">
                    {step.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--home-line)] pt-3.5">
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--home-accent)]">
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{step.outcome}</span>
                    </p>
                    <ul className="flex flex-wrap gap-1.5" aria-label={`${step.title} deliverables`}>
                      {step.deliverables.map((d) => (
                        <li
                          key={d}
                          className="rounded border border-[var(--home-line)] bg-[var(--home-band)] px-2 py-0.5 font-mono text-[10px] text-[var(--home-muted)]"
                        >
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default ProcessScrubbedTimeline;
