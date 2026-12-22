"use client";

import React, { useRef, useState } from "react";
import { m, useInView, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/lib/content/content-db";

const FAQS = [
  {
    question: "How do I start a project with Axivon?",
    answer: "Simply fill out the inquiry form above with your basic requirements, or reach out to us via email or WhatsApp. We'll schedule an initial discovery call to understand your needs and discuss how we can help.",
  },
  {
    question: "What information should I include in my inquiry?",
    answer: "The more context you can provide, the better. Briefly describe the problem you're trying to solve, any specific technologies you prefer, your estimated timeline, and your budget if you have one.",
  },
  {
    question: "What type of projects does Axivon work on?",
    answer: "We specialize in modern web applications, mobile app development, custom business software, AI/ML integrations, and IoT platforms.",
  },
  {
    question: "Can Axivon work with startups and established businesses?",
    answer: "Yes. We work with early-stage startups to build MVPs, as well as established enterprises looking to automate processes or scale their existing technology infrastructure.",
  },
  {
    question: "How does the initial discussion work?",
    answer: "Our first meeting is a free, no-obligation technical consultation. We listen to your requirements, ask clarifying questions, and outline a high-level approach to solving your technical challenges.",
  },
];

interface ContactFAQProps {
  faqs?: FaqItem[];
}

export default function ContactFAQ({ faqs }: ContactFAQProps = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-50px" });
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  // Defensive filter: only keep FAQ items that contain non-empty questions and answers
  const validFaqs = faqs?.filter(
    (f) => Boolean(f?.question?.trim()) && Boolean(f?.answer?.trim())
  );
  const displayedFaqs =
    validFaqs && validFaqs.length > 0
      ? validFaqs.map((f) => ({ question: f.question, answer: f.answer }))
      : FAQS;

  return (
    <section ref={sectionRef} className="bg-[#F6F3EC] py-16 sm:py-20 border-t border-[#DFDDD6]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <m.div
          initial={{ opacity: 0, y: 12 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="text-center mb-10"
        >
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F] mb-2">
            Common Questions
          </p>
          <h2
            className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#181715]"
            style={{
              fontFamily:
                'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
            }}
          >
            Frequently Asked Questions
          </h2>
        </m.div>

        <div className="space-y-3">
          {displayedFaqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <m.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{ duration: 0.24, delay: Math.min(index * 0.04, 0.24), ease: "easeOut" }}
                className="border border-[#DDD6C8] bg-[#FFFFFF] rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between p-5 text-left transition-colors hover:bg-[#FAF8F4] focus:outline-none focus-visible:bg-[#EFECE4]"
                  aria-expanded={isOpen}
                >
                  <span className="text-base font-medium text-[#161817] pr-8">{faq.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 text-[#525754] transition-transform duration-200 shrink-0 ${isOpen ? "rotate-180 text-[#2F4F46]" : ""}`}
                    aria-hidden
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <m.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                    >
                      <div className="px-5 pb-5 text-sm text-[#525754] leading-relaxed border-t border-[#2a2a2a] pt-4">
                        {faq.answer}
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>
              </m.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
