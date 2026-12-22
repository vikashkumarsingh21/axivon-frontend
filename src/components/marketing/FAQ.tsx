"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { DEFAULT_FAQS } from "@/lib/content/content-db";

interface FAQItem {
  question: string;
  answer: string;
}

export interface FAQProps {
  faqs?: FAQItem[];
}

export default function FAQ({ faqs }: FAQProps = {}) {
  const validFaqs = faqs?.filter(
    (f) => Boolean(f?.question?.trim()) && Boolean(f?.answer?.trim())
  );
  const items = validFaqs && validFaqs.length > 0 ? validFaqs : DEFAULT_FAQS;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="border-t border-[var(--home-line)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14 items-start">
          {/* Left Sticky Header */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--home-accent)]">
              Common Questions
            </p>
            <h2
              id="faq-heading"
              className="mt-2 font-heading text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.12] text-[var(--home-ink)]"
            >
              Direct answers{" "}
              <em className="font-serif font-normal text-[var(--home-accent)]">upfront.</em>
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--home-muted)] max-w-[38ch]">
              Timelines, engineering stack, SEO readiness, maintenance, and how quotes are scoped at Axivon Technologies.
            </p>
          </div>

          {/* Right Answer-First Accordion */}
          <div className="lg:col-span-8 divide-y divide-[var(--home-line)] border-y border-[var(--home-line)]">
            {items.map((item, index) => {
              const isOpen = openIndex === index;
              const questionId = `faq-question-${index}`;
              const panelId = `faq-panel-${index}`;

              return (
                <div key={item.question}>
                  <h3>
                    <button
                      type="button"
                      id={questionId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => handleToggle(index)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[var(--home-accent)]"
                    >
                      <span
                        className={`font-heading text-base sm:text-lg font-semibold tracking-[-0.015em] ${
                          isOpen ? "text-[var(--home-accent)]" : "text-[var(--home-ink)]"
                        }`}
                      >
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isOpen
                            ? "border-[var(--home-accent-border)] bg-[var(--home-accent-soft)] text-[var(--home-accent)]"
                            : "border-[var(--home-line)] bg-[var(--home-surface)] text-[var(--home-muted)]"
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
                    <p className="text-sm sm:text-base leading-relaxed text-[var(--home-body)] max-w-[66ch]">
                      {item.answer}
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
