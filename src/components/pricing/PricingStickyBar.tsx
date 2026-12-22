"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

/**
 * Quiet sticky "Compare Scope" anchor bar that appears smoothly after scrolling past the hero.
 */
export default function PricingStickyBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Quick scope navigation"
      className="sticky top-[72px] z-30 border-b border-[#DFDDD6] bg-[#F7F6F2] transition-opacity duration-200"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2.5 sm:px-8 lg:px-10">
        <div className="flex items-center gap-5 overflow-x-auto text-xs font-medium text-[#525754]">
          <span className="hidden font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5346] sm:inline">
            Rate Sheet
          </span>
          <a href="#packages" className="shrink-0 hover:text-[#2F4F46]">
            01 Packages
          </a>
          <a href="#comparison" className="shrink-0 font-semibold text-[#161817] hover:text-[#2F4F46]">
            02 Compare Scope
          </a>
          <a href="#payment-terms" className="shrink-0 hover:text-[#2F4F46]">
            03 Milestones
          </a>
          <a href="#pricing-faq" className="shrink-0 hover:text-[#2F4F46]">
            04 FAQs
          </a>
        </div>
        <a
          href="/contact?service=web-development#contact-form"
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#2F4F46] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#233C35]"
        >
          <span>Get Quote</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
