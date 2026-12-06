"use client";

import React from "react";
import { Plus, Trash2, ArrowUp, ArrowDown, HelpCircle, Megaphone, Layers } from "lucide-react";

export interface StructuredSection {
  heading: string;
  body: string;
  bullets: string[];
  note?: string;
}

export interface BlogFaqItem {
  question: string;
  answer: string;
}

interface StructuredBlogBuilderProps {
  sections: StructuredSection[];
  onChangeSections: (next: StructuredSection[]) => void;
  faqs: BlogFaqItem[];
  onChangeFaqs: (next: BlogFaqItem[]) => void;
  ctaLabel: string;
  ctaHref: string;
  onChangeCta: (label: string, href: string) => void;
}

export function StructuredBlogBuilder({
  sections,
  onChangeSections,
  faqs,
  onChangeFaqs,
  ctaLabel,
  ctaHref,
  onChangeCta,
}: StructuredBlogBuilderProps) {
  const addSection = () => {
    onChangeSections([
      ...sections,
      { heading: "", body: "", bullets: [], note: "" },
    ]);
  };

  const updateSection = (idx: number, patch: Partial<StructuredSection>) => {
    onChangeSections(sections.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const removeSection = (idx: number) => {
    onChangeSections(sections.filter((_, i) => i !== idx));
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChangeSections(copy);
  };

  const addFaq = () => {
    onChangeFaqs([...faqs, { question: "", answer: "" }]);
  };

  const updateFaq = (idx: number, patch: Partial<BlogFaqItem>) => {
    onChangeFaqs(faqs.map((f, i) => (i === idx ? { ...f, ...patch } : f)));
  };

  const removeFaq = (idx: number) => {
    onChangeFaqs(faqs.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-5">
      {/* Structured Content Sections */}
      <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#C2A878]" />
              <span>Structured Content Sections</span>
            </h3>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              Ordered sections with heading, body, bullet points, and optional callout note.
            </p>
          </div>
          <button
            type="button"
            onClick={addSection}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs font-medium text-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Section</span>
          </button>
        </div>

        {sections.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#0B0C0F] border border-dashed border-white/[0.08] text-center text-xs text-neutral-500">
            No structured sections yet. Click &ldquo;Add Section&rdquo; to compose block-by-block, or use the Markdown Body below.
          </div>
        ) : (
          <div className="space-y-4">
            {sections.map((sec, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#0B0C0F] border border-white/[0.07] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-neutral-400">
                    Section {idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded hover:bg-white/[0.06] text-neutral-400 hover:text-white disabled:opacity-30 cursor-pointer"
                      title="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === sections.length - 1}
                      className="p-1 rounded hover:bg-white/[0.06] text-neutral-400 hover:text-white disabled:opacity-30 cursor-pointer"
                      title="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSection(idx)}
                      className="p-1 rounded hover:bg-red-500/10 text-neutral-400 hover:text-red-400 cursor-pointer"
                      title="Remove section"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  placeholder="Section Heading *"
                  value={sec.heading}
                  onChange={(e) => updateSection(idx, { heading: e.target.value })}
                  className="w-full bg-[#111215] border border-white/[0.07] rounded-lg px-3 py-2 text-xs font-medium text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                />

                <textarea
                  rows={3}
                  placeholder="Section body paragraph..."
                  value={sec.body}
                  onChange={(e) => updateSection(idx, { body: e.target.value })}
                  className="w-full bg-[#111215] border border-white/[0.07] rounded-lg px-3 py-2 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-white/20 resize-y"
                />

                <div>
                  <label className="block text-[11px] text-neutral-400 mb-1">
                    Bullet Points (one per line, optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder={"First key point\nSecond key point"}
                    value={(sec.bullets || []).join("\n")}
                    onChange={(e) =>
                      updateSection(idx, {
                        bullets: e.target.value
                          .split("\n")
                          .map((line) => line.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full bg-[#111215] border border-white/[0.07] rounded-lg px-3 py-2 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-white/20 resize-y"
                  />
                </div>

                <input
                  type="text"
                  placeholder="Optional callout note (e.g. Production tip or benchmark)"
                  value={sec.note || ""}
                  onChange={(e) => updateSection(idx, { note: e.target.value })}
                  className="w-full bg-[#111215] border border-white/[0.07] rounded-lg px-3 py-1.5 text-xs text-neutral-300 placeholder-neutral-500 focus:outline-none focus:border-white/20"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FAQ Blocks (AEO) */}
      <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-[#C2A878]" />
              <span>FAQ Blocks (AEO / Schema)</span>
            </h3>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              Rendered on the article page and emitted as FAQPage JSON-LD for search engines.
            </p>
          </div>
          <button
            type="button"
            onClick={addFaq}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs font-medium text-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ</span>
          </button>
        </div>

        {faqs.length > 0 && (
          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-[#0B0C0F] border border-white/[0.07] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-neutral-400">FAQ {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeFaq(idx)}
                    className="p-1 rounded hover:bg-red-500/10 text-neutral-400 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Question *"
                  value={faq.question}
                  onChange={(e) => updateFaq(idx, { question: e.target.value })}
                  className="w-full bg-[#111215] border border-white/[0.07] rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                />
                <textarea
                  rows={2}
                  placeholder="Direct, concise answer *"
                  value={faq.answer}
                  onChange={(e) => updateFaq(idx, { answer: e.target.value })}
                  className="w-full bg-[#111215] border border-white/[0.07] rounded-lg px-3 py-1.5 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-white/20 resize-y"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Marketing / Inquiry CTA */}
      <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
          <Megaphone className="w-3.5 h-3.5 text-[#C2A878]" />
          <span>Article Call-to-Action (CTA)</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="CTA Button Label (e.g. Book a Free Consultation)"
            value={ctaLabel}
            onChange={(e) => onChangeCta(e.target.value, ctaHref)}
            className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
          />
          <input
            type="text"
            placeholder="CTA Link (e.g. /contact)"
            value={ctaHref}
            onChange={(e) => onChangeCta(ctaLabel, e.target.value)}
            className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/20 font-mono"
          />
        </div>
      </div>
    </div>
  );
}
