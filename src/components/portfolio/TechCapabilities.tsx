"use client";

import React, { useRef } from "react";
import { m, useInView, useReducedMotion } from "framer-motion";

const TECH_GROUPS = [
  {
    label: "Frontend",
    items: ["Next.js", "React", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind CSS", "Bootstrap"],
  },
  {
    label: "Backend & Cloud",
    items: ["Node.js", "Firebase", "Google Apps Script", "Google Sheets", "Vercel"],
  },
  {
    label: "IoT & Hardware",
    items: ["Arduino", "ESP8266", "IoT"],
  },
  {
    label: "AI & Data",
    items: ["Artificial Intelligence"],
  },
];

export default function TechCapabilities() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });
  const shouldReduceMotion = useReducedMotion();

  const fadeUp = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] as any },
    },
  };

  return (
    <section
      ref={sectionRef}
      id="tech-capabilities"
      className="bg-[#F7F6F2] py-20 sm:py-14 sm:py-20 lg:py-32"
      aria-labelledby="tech-capabilities-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <m.div
          initial="hidden"
          animate={isInView || shouldReduceMotion ? "visible" : "hidden"}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.05 } },
          }}
          className="mb-14 lg:mb-20"
        >
          <m.h2
            id="tech-capabilities-heading"
            variants={fadeUp}
            className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#161817]"
          >
            Technology Capabilities
          </m.h2>
          <m.p variants={fadeUp} className="mt-4 text-[#525754] text-lg max-w-xl">
            Technologies we use across client projects.
          </m.p>
        </m.div>

        {/* Groups */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {TECH_GROUPS.map((group, index) => {
            const delay = Math.min(index * 0.04, 0.2);
            return (
              <m.div
                key={group.label}
                initial="hidden"
                animate={isInView || shouldReduceMotion ? "visible" : "hidden"}
                variants={fadeUp}
                transition={{ delay: shouldReduceMotion ? 0 : delay }}
                className="reveal-on-scroll bg-[#FFFFFF] border border-[#DFDDD6] rounded-xl p-6"
              >
                <h3 className="text-sm font-medium uppercase tracking-widest text-[#2F4F46] mb-4">
                  {group.label}
                </h3>
                <ul className="space-y-2">
                  {group.items.map((item) => (
                    <li key={item} className="text-[#525754] text-sm">
                      {item}
                    </li>
                  ))}
                </ul>
              </m.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
