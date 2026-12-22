"use client";

import React from "react";

import { Globe, BrainCircuit, Zap, Cpu, Code2 } from "lucide-react";

const SOLUTION_AREAS = [
  {
    title: "Digital Products",
    description: "Websites, mobile applications, and digital experiences that delight users and drive conversions.",
    icon: Globe,
  },
  {
    title: "Intelligent Systems",
    description: "AI and ML-powered applications that automate decision-making and surface hidden insights.",
    icon: BrainCircuit,
  },
  {
    title: "Business Automation",
    description: "Workflow, chatbot, and process automation to eliminate manual tasks and reduce operational friction.",
    icon: Zap,
  },
  {
    title: "Connected Technology",
    description: "IoT, hardware integration, and smart solutions bridging the physical and digital worlds.",
    icon: Cpu,
  },
  {
    title: "Custom Software",
    description: "Bespoke business platforms, ERPs, and APIs engineered precisely for your operational workflows.",
    icon: Code2,
  },
];

export default function SolutionAreas() {

  return (
    <section className="py-14 sm:py-20 lg:py-24 border-b border-studio-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Header Column */}
          <div className="lg:col-span-4 flex flex-col justify-start">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#161817] mb-6">
              What We Help Businesses Build
            </h2>
            <p className="text-studio-muted text-lg leading-relaxed max-w-md">
              Before we talk about specific technologies, we focus on outcomes. Our engineering teams specialize in five core solution areas designed to modernize and scale your operations.
            </p>
          </div>

          {/* Solutions Column */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8">
            {SOLUTION_AREAS.map((area, idx) => {
              const Icon = area.icon;
              return (
                <div
                  key={area.title}
                  className={`reveal-on-scroll flex flex-col rounded-2xl border border-studio-line bg-studio-panel p-8 transition-colors hover:border-[#3f3f46] ${
                    idx === SOLUTION_AREAS.length - 1 && SOLUTION_AREAS.length % 2 !== 0 ? "sm:col-span-2" : ""
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F7F6F2] border border-studio-line mb-6">
                    <Icon className="h-5 w-5 text-studio-accent" aria-hidden />
                  </div>
                  <h3 className="text-xl font-semibold text-[#161817] mb-3">{area.title}</h3>
                  <p className="text-studio-muted leading-relaxed">{area.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
