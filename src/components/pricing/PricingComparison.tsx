"use client";

import React from "react";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { PRICING_COMPARISON_MATRIX } from "@/config/pricing";

export default function PricingComparison() {
  const renderCellContent = (val: string | boolean) => {
    if (val === true) {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#181715]">
          <Check
            className="h-4 w-4 shrink-0 text-[#2F4F46]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span className="sr-only">Included</span>
        </span>
      );
    }
    if (val === false) {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs text-[#525754]">
          <Minus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="sr-only">Not included</span>
        </span>
      );
    }
    const isExcludedText = /^excluded/i.test(val);
    return (
      <span
        className={`text-xs leading-snug ${
          isExcludedText ? "text-[#525754]" : "text-[#33302B]"
        }`}
      >
        {val}
      </span>
    );
  };

  return (
    <section
      id="comparison"
      aria-labelledby="comparison-heading"
      className="overflow-x-clip border-t border-[#DFDDD6] bg-[#F6F3EC] py-16 sm:py-20"
    >
      <div className="mx-auto min-w-0 max-w-[90rem] px-5 sm:px-8 lg:px-10">
        {/* Section Header */}
        <div className="mb-10 max-w-2xl">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
            03 // Full Feature &amp; Scope Matrix
          </p>
          <h2
            id="comparison-heading"
            className="mt-2 text-3xl font-semibold leading-[1.1] tracking-[-0.025em] text-[#181715] sm:text-4xl"
            style={{
              fontFamily:
                'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
            }}
          >
            Every inclusion, exclusion, and{" "}
            <em className="italic font-normal text-[#2F4F46]">support window.</em>
          </h2>
          <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-[#33302B]">
            Side-by-side breakdown covering pages, RBAC, payment gateway, domain,
            hosting, third-party API fees, taxes, and post-launch support.
          </p>
        </div>

        {/* Mobile Stacked Comparison Cards (zero horizontal overflow) */}
        <div className="space-y-4 md:hidden">
          {PRICING_COMPARISON_MATRIX.map((section) => (
            <div
              key={section.category}
              className="overflow-hidden rounded-xl border border-[#DDD6C8] bg-[#FFFFFF]"
            >
              <h3 className="border-b border-[#DDD6C8] bg-[#EFECE4] px-4 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
                {section.category}
              </h3>
              <dl className="divide-y divide-[#EAE5DA]">
                {section.rows.map((row) => (
                  <div key={row.feature} className="space-y-1.5 p-4 text-xs">
                    <dt className="font-semibold text-[#181715]">{row.feature}</dt>
                    <dd className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                      <div className="rounded border border-[#EAE5DA] bg-[#FAF8F4] p-2">
                        <span className="block font-mono text-[9px] uppercase text-[#525754]">T1 · ₹7,999</span>
                        <div className="mt-0.5">{renderCellContent(row.starter)}</div>
                      </div>
                      <div className="rounded border border-[#C3D3CD] bg-[#EBF1EE]/60 p-2">
                        <span className="block font-mono text-[9px] uppercase text-[#2F4F46]">T2 · ₹15,000</span>
                        <div className="mt-0.5">{renderCellContent(row.business)}</div>
                      </div>
                      <div className="rounded border border-[#EAE5DA] bg-[#FAF8F4] p-2">
                        <span className="block font-mono text-[9px] uppercase text-[#525754]">T3 · ₹27,999</span>
                        <div className="mt-0.5">{renderCellContent(row.growth)}</div>
                      </div>
                      <div className="rounded border border-[#EAE5DA] bg-[#FAF8F4] p-2">
                        <span className="block font-mono text-[9px] uppercase text-[#525754]">T4 · ₹50,000+</span>
                        <div className="mt-0.5">{renderCellContent(row.custom)}</div>
                      </div>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        {/* Accessible Responsive Table (md+) */}
        <div
          className="hidden w-full min-w-0 max-w-full overflow-x-auto rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] md:block"
          tabIndex={0}
          role="region"
          aria-label="Pricing package feature and exclusion comparison table"
        >
          <table className="w-full min-w-[760px] border-collapse text-left">
            <caption className="sr-only">
              Comparison of Axivon Technologies four website and software development tiers including inclusions, exclusions, revisions, and support windows.
            </caption>
            <thead>
              <tr className="border-b border-[#DDD6C8] bg-[#EFECE4]">
                <th
                  scope="col"
                  className="w-[30%] px-5 py-4 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#525754]"
                >
                  Feature / Term
                </th>
                <th
                  scope="col"
                  className="w-[17.5%] px-4 py-4 font-heading text-xs font-semibold text-[#181715]"
                >
                  Tier 1 · Starter
                  <span className="mt-0.5 block font-mono text-[11px] font-normal text-[#525754]">
                    ₹7,999
                  </span>
                </th>
                <th
                  scope="col"
                  className="w-[17.5%] border-x border-[#C3D3CD] bg-[#EBF1EE] px-4 py-4 font-heading text-xs font-semibold text-[#181715]"
                >
                  Tier 2 · Business
                  <span className="mt-0.5 block font-mono text-[11px] font-medium text-[#2F4F46]">
                    ₹15,000 · Popular
                  </span>
                </th>
                <th
                  scope="col"
                  className="w-[17.5%] px-4 py-4 font-heading text-xs font-semibold text-[#181715]"
                >
                  Tier 3 · E-Commerce
                  <span className="mt-0.5 block font-mono text-[11px] font-normal text-[#525754]">
                    ₹27,999
                  </span>
                </th>
                <th
                  scope="col"
                  className="w-[17.5%] px-4 py-4 font-heading text-xs font-semibold text-[#181715]"
                >
                  Tier 4 · Custom / SaaS
                  <span className="mt-0.5 block font-mono text-[11px] font-normal text-[#525754]">
                    ₹50,000+
                  </span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#EAE5DA]">
              {PRICING_COMPARISON_MATRIX.map((section) => (
                <React.Fragment key={section.category}>
                  <tr className="bg-[#FAF8F4]">
                    <th
                      scope="colgroup"
                      colSpan={5}
                      className="px-5 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]"
                    >
                      {section.category}
                    </th>
                  </tr>

                  {section.rows.map((row) => (
                    <tr key={row.feature} className="transition-colors hover:bg-[#FAF8F4]">
                      <th
                        scope="row"
                        className="px-5 py-3.5 text-xs font-medium text-[#181715] sm:text-[13px]"
                      >
                        {row.feature}
                      </th>
                      <td className="px-4 py-3.5 align-top">{renderCellContent(row.starter)}</td>
                      <td className="border-x border-[#C3D3CD] bg-[#EBF1EE]/50 px-4 py-3.5 align-top">
                        {renderCellContent(row.business)}
                      </td>
                      <td className="px-4 py-3.5 align-top">{renderCellContent(row.growth)}</td>
                      <td className="px-4 py-3.5 align-top">{renderCellContent(row.custom)}</td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>

            <tfoot>
              <tr className="border-t border-[#DDD6C8] bg-[#EFECE4]">
                <td className="px-5 py-4 text-xs font-medium text-[#525754]">
                  Start with a written scope
                </td>
                <td className="px-4 py-4">
                  <Link
                    href="/contact?service=web-development&package=starter#contact-form"
                    className="text-xs font-semibold text-[#181715] underline underline-offset-4 transition-colors hover:text-[#2F4F46]"
                  >
                    Select Tier 1 →
                  </Link>
                </td>
                <td className="border-x border-[#C3D3CD] bg-[#EBF1EE] px-4 py-4">
                  <Link
                    href="/contact?service=web-development&package=business#contact-form"
                    className="text-xs font-semibold text-[#2F4F46] underline underline-offset-4 transition-colors hover:text-[#181715]"
                  >
                    Select Tier 2 →
                  </Link>
                </td>
                <td className="px-4 py-4">
                  <Link
                    href="/contact?service=web-development&package=ecommerce#contact-form"
                    className="text-xs font-semibold text-[#181715] underline underline-offset-4 transition-colors hover:text-[#2F4F46]"
                  >
                    Select Tier 3 →
                  </Link>
                </td>
                <td className="px-4 py-4">
                  <Link
                    href="/contact?service=web-development&package=custom#contact-form"
                    className="text-xs font-semibold text-[#181715] underline underline-offset-4 transition-colors hover:text-[#2F4F46]"
                  >
                    Select Tier 4 →
                  </Link>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}
