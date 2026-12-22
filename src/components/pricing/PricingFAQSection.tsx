"use client";

import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { PRICING_FAQS } from "@/config/pricing";

export default function PricingFAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="pricing-faq"
      aria-labelledby="pricing-faq-heading"
      className="border-t border-[#DFDDD6] bg-[#F6F3EC] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Header */}
          <div className="lg:sticky lg:top-28 lg:col-span-4">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
              05 // Pricing FAQs
            </p>
            <h2
              id="pricing-faq-heading"
              className="mt-2 text-3xl font-semibold leading-[1.1] tracking-[-0.025em] text-[#181715] sm:text-4xl"
              style={{
                fontFamily:
                  'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
              }}
            >
              Straightforward terms,{" "}
              <em className="italic font-normal text-[#2F4F46]">no fine print.</em>
            </h2>
            <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-[#33302B] sm:text-base">
              How fixed, starting-from, and quote-based scopes work — plus exclusions,
              milestones, support windows, and IP ownership.
            </p>
          </div>

          {/* Right Accessible Accordion */}
          <div className="divide-y divide-[#DFDDD6] border-y border-[#DFDDD6] lg:col-span-8">
            {PRICING_FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              const questionId = `pricing-faq-q-${idx}`;
              const panelId = `pricing-faq-panel-${idx}`;

              return (
                <div key={faq.question}>
                  <h3>
                    <button
                      type="button"
                      id={questionId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(idx)}
                      className="flex w-full items-center justify-between gap-4 rounded-sm py-5 text-left transition-colors hover:text-[#2F4F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F3EC]"
                    >
                      <span
                        className={`font-heading text-base font-semibold tracking-[-0.015em] sm:text-lg ${
                          isOpen ? "text-[#2F4F46]" : "text-[#181715]"
                        }`}
                      >
                        {faq.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          isOpen
                            ? "border-[#2F4F46] bg-[#2F4F46] text-[#F7F6F2]"
                            : "border-[#DDD6C8] bg-[#FFFFFF] text-[#525754]"
                        }`}
                      >
                        {isOpen ? (
                          <Minus className="h-4 w-4" strokeWidth={1.85} />
                        ) : (
                          <Plus className="h-4 w-4" strokeWidth={1.85} />
                        )}
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={questionId}
                    hidden={!isOpen}
                    className="pb-6 pr-10"
                  >
                    <p className="max-w-[66ch] text-sm leading-relaxed text-[#33302B] sm:text-base">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
