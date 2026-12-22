"use client";

import React from "react";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const BUSINESS_NEEDS = [
  {
    statement: "I need to build a new digital product or platform.",
    solution: "Web & Mobile Development",
    href: "/services/web-development",
  },
  {
    statement: "I want to leverage data and automation in my business.",
    solution: "AI & Machine Learning Solutions",
    href: "/services/ai-solutions",
  },
  {
    statement: "I need to eliminate manual data entry and connect systems.",
    solution: "Business Automation",
    href: "/services/automation",
  },
  {
    statement: "I need custom tools to manage my internal operations.",
    solution: "Custom Software Development",
    href: "/services/custom-software-development",
  },
  {
    statement: "I need to connect physical hardware to a digital dashboard.",
    solution: "Robotics & IoT",
    href: "/services/robotics-iot",
  },
  {
    statement: "I want to drive more organic traffic and leads.",
    solution: "SEO & Digital Marketing",
    href: "/services/seo-services",
  },
];

export default function ServicesByNeed() {

  return (
    <section className="py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#161817] mb-4">
            Not sure what you need?
          </h2>
          <p className="text-studio-muted text-lg">
            Find the right technical approach based on the business problem you're trying to solve.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {BUSINESS_NEEDS.map((need, index) => (
            <div key={index} className="reveal-on-scroll">
              <Link
                href={need.href}
                prefetch={false}
                className="service-depth group flex flex-col sm:flex-row sm:items-center gap-4 justify-between p-6 sm:p-8 rounded-2xl bg-studio-panel border border-studio-line hover:border-[#2F4F46] hover:bg-[#1a1a1a] transition-all duration-300"
              >
                <div className="min-w-0">
                  <p className="text-lg font-medium text-[#161817] mb-1">"{need.statement}"</p>
                </div>
                <div className="flex items-center gap-3 text-studio-accent font-semibold text-sm sm:max-w-[45%]">
                  {need.solution}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
