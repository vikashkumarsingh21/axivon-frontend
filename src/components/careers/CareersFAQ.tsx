"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { CAREERS_FAQS } from "@/data/careers";

interface CareersFAQProps {
  faqs?: { question: string; answer: string }[];
}

export default function CareersFAQ({ faqs }: CareersFAQProps = {}) {
  const faqList = faqs && faqs.length > 0 ? faqs : CAREERS_FAQS;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-labelledby="careers-faq-heading"
      className="border-t border-[#DFDDD6] bg-[#EFECE4] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="mb-10 text-center">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
            Candidate FAQs
          </p>
          <h2
            id="careers-faq-heading"
            className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#181715] sm:text-4xl"
            style={{
              fontFamily:
                'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
            }}
          >
            Frequently asked questions
          </h2>
          <p className="mt-2 text-sm text-[#525754] sm:text-base">
            Everything you need to know about applying, remote workflows, and internship
            expectations.
          </p>
        </div>

        <div className="space-y-3">
          {faqList.map((faq, idx) => {
            const isOpen = openIndex === idx;
            const contentId = `faq-content-${idx}`;
            const buttonId = `faq-button-${idx}`;

            return (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-[#DDD6C8] bg-[#FFFFFF]"
              >
                <button
                  id={buttonId}
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={contentId}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-[#FAF8F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46]"
                >
                  <span className="font-heading text-sm font-semibold text-[#181715] sm:text-base">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#525754] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#2F4F46]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    id={contentId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="border-t border-[#EAE5DA] px-5 pt-4 pb-5 text-xs leading-relaxed text-[#33302B] sm:text-sm"
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
