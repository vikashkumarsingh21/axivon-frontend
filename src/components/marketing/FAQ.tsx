"use client";

import { useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { SectionHeader } from "@/components/ui";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: "How long does it take to build a website?",
    answer:
      "Most business websites take between 1–4 weeks depending on complexity, specifications, and client feedback cycles.",
  },
  {
    question: "Do you provide SEO services?",
    answer:
      "Yes, we provide search engine optimization, keyword research, technical SEO audits, and ongoing digital marketing campaigns.",
  },
  {
    question: "Can you build mobile applications?",
    answer:
      "Yes, we develop native iOS and Android apps, as well as cross-platform React Native and Flutter solutions.",
  },
  {
    question: "Do you provide website maintenance?",
    answer:
      "Yes, we offer monthly maintenance plans including hosting management, security updates, regular backups, and technical support.",
  },
  {
    question: "Can you redesign an existing website?",
    answer:
      "Absolutely. We specialize in modernizing outdated sites, improving user experience, site speeds, and conversion rates without losing search engine credibility.",
  },
  {
    question: "What technologies do you use?",
    answer:
      "Our main stack includes Next.js, React, Node.js, TypeScript, Tailwind CSS, MongoDB, and modern cloud hosting environments like Vercel and AWS.",
  },
  {
    question: "Do you provide AI solutions?",
    answer:
      "Yes, we build custom AI-powered integrations, data-processing automation tools, and smart chatbots based on large language models.",
  },
  {
    question: "How can I get a quotation?",
    answer:
      "Simply contact us through our project form, email, or WhatsApp, and we will schedule a brief consultation to provide a tailored quote.",
  },
];

function FAQRow({
  item,
  index,
  isOpen,
  onToggle,
}: {
  item: FAQItem;
  index: number;
  isOpen: boolean;
  onToggle: (index: number) => void;
}) {
  const shouldReduceMotion = useReducedMotion();
  const questionId = `faq-question-${index}`;
  const panelId = `faq-panel-${index}`;

  return (
    <div className="reveal-on-scroll">
      <div
        className={`bg-studio-panel border rounded-xl overflow-hidden transition-all duration-200 ${
          isOpen ? "border-[rgba(232,160,100,0.25)] shadow-md" : "border-studio-line hover:border-[#303030]"
        }`}
      >
        <h3>
          <button
            type="button"
            id={questionId}
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => onToggle(index)}
            className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a064] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] sm:px-7 sm:py-6"
          >
            <span
              className={`text-base font-semibold transition-colors duration-200 sm:text-lg ${
                isOpen ? "text-studio-accent" : "text-[#d4d4d4] hover:text-studio-accent"
              }`}
            >
              {item.question}
            </span>
            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1c1c1e] text-studio-muted border border-studio-line">
              <Plus
                className={`absolute h-4 w-4 transition-transform duration-200 ${
                  isOpen ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
                }`}
              />
              <Minus
                className={`absolute h-4 w-4 transition-transform duration-200 ${
                  isOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
                }`}
              />
            </span>
          </button>
        </h3>

        <AnimatePresence initial={false}>
          {isOpen && (
            <m.div
              key="content"
              id={panelId}
              role="region"
              aria-labelledby={questionId}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: "easeOut" as any }}
              className="overflow-hidden"
            >
              <p className="px-6 pb-6 text-base leading-relaxed text-studio-muted sm:px-7 sm:pb-7">
                {item.answer}
              </p>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export interface FAQProps {
  faqs?: FAQItem[];
}

export default function FAQ({ faqs }: FAQProps = {}) {
  // Defensive filter: only include FAQ items with valid, non-empty questions and answers
  const validFaqs = faqs?.filter(
    (f) => Boolean(f?.question?.trim()) && Boolean(f?.answer?.trim())
  );
  const items = validFaqs && validFaqs.length > 0 ? validFaqs : FAQ_ITEMS;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section className="py-14 sm:py-20 lg:py-32 relative">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section header */}
        <div className="mx-auto mb-10 sm:mb-16 max-w-2xl text-center">
          <SectionHeader
            overline="Got Questions?"
            heading={
              <>
                Frequently Asked <span className="text-studio-accent">Questions</span>
              </>
            }
            body="Everything you need to know about working with Axivon Technologies."
          />
        </div>

        {/* FAQ accordion */}
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          {items.map((item, index) => (
            <FAQRow
              key={item.question}
              item={item}
              index={index}
              isOpen={openIndex === index}
              onToggle={handleToggle}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
