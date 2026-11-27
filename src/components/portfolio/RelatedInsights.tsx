"use client";

import React, { useRef } from "react";
import { m, useInView, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { BLOG_POSTS } from "@/data/blog-posts";

const INSIGHTS = BLOG_POSTS.slice(0, 3).map((post) => ({
  id: post.slug,
  title: post.title,
  category: post.category,
  link: `/blog/${post.slug}`,
}));

export default function RelatedInsights() {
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
      id="related-insights"
      className="bg-[#111111] py-20 sm:py-14 sm:py-20 lg:py-32"
      aria-labelledby="related-insights-heading"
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
            id="related-insights-heading"
            variants={fadeUp}
            className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#f4f4f5]"
          >
            Related Insights
          </m.h2>
          <m.p variants={fadeUp} className="mt-4 text-[#a1a1aa] text-lg max-w-xl">
            Articles and thoughts from our engineering team.
          </m.p>
        </m.div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {INSIGHTS.map((item, index) => {
            const delay = Math.min(index * 0.05, 0.2);
            return (
              <m.div
                key={item.id}
                initial="hidden"
                animate={isInView || shouldReduceMotion ? "visible" : "hidden"}
                variants={fadeUp}
                transition={{ delay: shouldReduceMotion ? 0 : delay }}
                className="reveal-on-scroll bg-[#141414] border border-[#1e1e1e] hover:border-[#2a2a2a] transition-colors rounded-xl p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <span className="uppercase text-[11px] font-medium tracking-widest text-[#e8a064]">
                    {item.category}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-[#f4f4f5] leading-snug">
                    {item.title}
                  </h3>
                </div>

                <Link
                  href={item.link}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#e8a064] hover:text-[#f0b07a] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] rounded-sm"
                >
                  Read Article
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </m.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
