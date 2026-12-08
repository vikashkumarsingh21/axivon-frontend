"use client";

import React from "react";

import { Search, PenTool, LayoutTemplate, Terminal, TestTube2, Rocket } from "lucide-react";

const PROCESS_STEPS = [
  {
    icon: Search,
    title: "Discover",
    description: "We understand the business problem and define success metrics.",
  },
  {
    icon: PenTool,
    title: "Define",
    description: "We clarify requirements, architecture, and solution scope.",
  },
  {
    icon: LayoutTemplate,
    title: "Design",
    description: "We create the user experience and technical direction.",
  },
  {
    icon: Terminal,
    title: "Build",
    description: "We engineer and integrate the solution in agile sprints.",
  },
  {
    icon: TestTube2,
    title: "Validate",
    description: "We rigorously test functionality, security, and performance.",
  },
  {
    icon: Rocket,
    title: "Launch & Evolve",
    description: "We deploy the system and monitor for continuous improvement.",
  },
];

export default function HowWeWork() {

  return (
    <section className="py-14 sm:py-20 lg:py-24 border-y border-studio-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 md:mb-24">
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white mb-4">
            How We Work
          </h2>
          <p className="text-studio-muted text-lg">
            A structured, transparent engineering process designed to eliminate risk and deliver predictable outcomes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16 relative">
          {PROCESS_STEPS.map((step, index) => {
            const Icon = step.icon;
            const stepNumber = String(index + 1).padStart(2, "0");

            return (
              <div key={step.title} className="reveal-on-scroll relative flex flex-col items-center text-center">
                <span className="absolute -top-10 left-1/2 -translate-x-1/2 text-[120px] font-bold text-white/5 select-none z-0">
                  {stepNumber}
                </span>
                <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1a1a1a] border border-studio-line mb-6 shadow-xl">
                  <Icon className="h-7 w-7 text-studio-accent" aria-hidden />
                </div>
                <h3 className="relative z-10 text-xl font-semibold text-white mb-3">{step.title}</h3>
                <p className="relative z-10 text-sm text-studio-muted max-w-xs leading-relaxed">{step.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
