import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown, GitBranch, Mail, Phone } from "lucide-react";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { ReadingProgressHairline } from "@/components/marketing/EditorialMotion";
import PartnerApplicationForm from "@/components/partner-application/PartnerApplicationForm";
import { CONTACT_CONFIG, getEmailMailtoLink, getPhoneTelLink } from "@/config/contact";
import { createPageMetadata } from "@/lib/seo/metadata";

const description =
  "Join Axivon Technologies as a Business Partner: refer qualified clients, qualify for the ₹499 onboarding fee refund on the first signed contract, and earn 20% commission.";

export const metadata: Metadata = createPageMetadata({
  title: "Business Partner Programme",
  description,
  path: "/business-partner",
});

const BENEFITS = [
  {
    index: "01",
    title: "20% Commission on Full Project Value",
    detail:
      "Once your referred client signs and the 50% advance clears, earn 20% commission calculated on the full agreed project value with no minimum withdrawal.",
  },
  {
    index: "02",
    title: "Refundable ₹499 Onboarding Fee",
    detail:
      "Complete KYC and pay the ₹499 onboarding fee via Razorpay. Your first referred client's signed contract qualifies this fee for a one-time refund — with no deadline.",
  },
  {
    index: "03",
    title: "Senior Scoping & Engineering Delivery",
    detail:
      "Introduce the client and join the discovery call. Axivon's senior team confirms scope, pricing, contracts, and production delivery directly.",
  },
] as const;

const ONBOARDING_STEPS = [
  { num: "1", title: "Apply & sign in", detail: "Complete the form and receive approval credentials." },
  { num: "2", title: "Set password", detail: "Replace the temporary password on first login." },
  { num: "3", title: "Verify identity", detail: "Complete KYC details and accept the agreement." },
  { num: "4", title: "Pay ₹499 fee", detail: "Settle via Razorpay (refundable on first signed deal)." },
  { num: "5", title: "Open dashboard", detail: "Register referrals, track deals, and add bank/UPI." },
] as const;

const SERVICES = [
  ["Websites & online stores", "A retailer wants to take orders online. How does the shop manage stock, payments, and delivery today?"],
  ["Mobile apps & custom software", "A field team records visits on paper. Who enters the information, on which devices, and who needs it next?"],
  ["Product & UI/UX design", "Customers abandon a booking. On which screen do they stop, and what were they trying to finish?"],
  ["Digital marketing & SEO", "A business wants more enquiries. Which customers does it want to reach, and how does it measure an enquiry?"],
  ["AI & workflow automation", "Staff copy the same records into two systems. Which steps repeat, and where does a person need to check the result?"],
  ["Cloud & connected devices", "A team needs to host an app or collect equipment readings. What is already in place, and who needs access?"],
] as const;

const DEAL_STEPS = [
  ["You", "Record the need", "With permission, note the contact, decision-maker, current problem, desired result, and existing tools."],
  ["You", "Register the referral", "Submit the lead through your referral-linked portal form so your partner ID tracks the deal automatically."],
  ["You + Axivon", "Meet the client", "Introduce the client and their priorities. Senior officers confirm scope, pricing, and realistic delivery dates."],
  ["Axivon + client", "Sign and pay", "Axivon sends the contract and official 50% advance link. After advance settlement, engineering delivers."],
] as const;

export default function BusinessPartnerPage() {
  return (
    <div
      className="min-h-screen bg-[#F6F3EC] text-[#181715]"
      style={
        {
          "--home-bg": "#FFFFFF",
          "--home-surface": "#FFFFFF",
          "--home-surface-hover": "#FAF8F4",
          "--home-band": "#EFECE4",
          "--home-ink": "#181715",
          "--home-body": "#33302B",
          "--home-muted": "#525754",
          "--home-line": "#DFDDD6",
          "--home-line-strong": "#C8C0B2",
          "--home-accent": "#2F4F46",
          "--home-accent-hover": "#243E37",
          "--home-accent-ink": "#F7F6F2",
          "--home-accent-soft": "#EBF1EE",
          "--home-accent-border": "#C3D3CD",
        } as React.CSSProperties
      }
    >
      <ReadingProgressHairline />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Business Partner Programme", url: "/business-partner" },
        ]}
      />

      {/* Two-Column Prospectus Hero + Application Card */}
      <section className="mx-auto max-w-[90rem] px-5 pt-12 pb-16 sm:px-8 sm:pt-16 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Prospectus Column */}
          <div className="space-y-8 lg:col-span-6">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                01 · Business Partner Programme — Commission &amp; Referral Track
              </p>

              <h1
                className="mt-4 text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.025em] text-[#181715] sm:text-5xl lg:text-[3.4rem]"
                style={{
                  fontFamily:
                    'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                }}
              >
                Bring a client to Axivon.{" "}
                <em className="italic font-normal text-[#2F4F46]">Earn on the project.</em>
              </h1>

              <p className="mt-4 max-w-[58ch] text-base leading-[1.7] text-[#33302B]">
                Know a business that needs a website, custom software, ERP, or automation?
                Introduce the client and join the conversation. Axivon&apos;s senior team
                scopes and closes the contract while our engineers deliver the build.
              </p>
            </div>

            {/* 3 Numbered Benefit Cards */}
            <div className="space-y-3">
              {BENEFITS.map((benefit) => (
                <article
                  key={benefit.index}
                  className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-5 transition-colors hover:border-[#B8AF9F]"
                >
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
                    {benefit.index} // Benefit
                  </p>
                  <h2 className="mt-1.5 font-heading text-base font-semibold text-[#181715]">
                    {benefit.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#33302B]">
                    {benefit.detail}
                  </p>
                </article>
              ))}
            </div>

            {/* Compact 5-Step Onboarding Strip */}
            <div className="rounded-xl border border-[#DDD6C8] bg-[#EFECE4] p-5 sm:p-6">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#525754]">
                02 // Five-Step Onboarding
              </p>
              <ol className="mt-4 space-y-3">
                {ONBOARDING_STEPS.map((step) => (
                  <li key={step.num} className="flex items-start gap-3 text-xs sm:text-sm">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2F4F46] font-mono text-[11px] font-semibold text-[#F7F6F2]">
                      {step.num}
                    </span>
                    <div>
                      <span className="font-semibold text-[#181715]">{step.title}</span>
                      <span className="text-[#525754]"> — {step.detail}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Direct Contact Line (Zero Street Address) */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#DFDDD6] pt-5 text-xs text-[#525754] sm:text-sm">
              <a
                href={getEmailMailtoLink()}
                className="inline-flex items-center gap-2 transition-colors hover:text-[#181715]"
              >
                <Mail className="h-4 w-4 text-[#7D4A2F]" aria-hidden="true" />
                <span>{CONTACT_CONFIG.email}</span>
              </a>
              <a
                href={getPhoneTelLink()}
                className="inline-flex items-center gap-2 transition-colors hover:text-[#181715]"
              >
                <Phone className="h-4 w-4 text-[#7D4A2F]" aria-hidden="true" />
                <span>{CONTACT_CONFIG.phoneDisplay}</span>
              </a>
            </div>
          </div>

          {/* Right Sticky Partner Application Card */}
          <aside
            id="apply"
            aria-labelledby="partner-apply-heading"
            className="scroll-mt-24 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6 sm:p-8 lg:sticky lg:top-24 lg:col-span-6"
          >
            <div className="mb-6 border-b border-[#EAE5DA] pb-5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
                Partner Application
              </p>
              <h2
                id="partner-apply-heading"
                className="mt-1.5 font-heading text-2xl font-semibold tracking-[-0.02em] text-[#181715]"
              >
                Apply to become a Business Partner
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#525754] sm:text-sm">
                Submit your details below. Our team reviews each application and emails
                onboarding credentials upon approval.
              </p>
            </div>

            <PartnerApplicationForm />

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-[#EAE5DA] pt-5 text-xs text-[#525754]">
              <Link href="/terms-and-conditions" className="underline underline-offset-4 hover:text-[#181715]">
                Terms &amp; Conditions
              </Link>
              <Link href="/privacy-policy" className="underline underline-offset-4 hover:text-[#181715]">
                Privacy Policy
              </Link>
              <Link href="/business-partner/policy" className="underline underline-offset-4 hover:text-[#181715]">
                Partner Policy
              </Link>
              <Link href="/login" className="font-semibold text-[#2F4F46] underline underline-offset-4 hover:text-[#181715]">
                Partner Sign-In
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Referral Process & Worked Example */}
      <section className="border-t border-[#DFDDD6] bg-[#EFECE4] py-16 sm:py-20">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
            03 // The Referral Process
          </p>
          <h2
            className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#181715] sm:text-4xl"
            style={{
              fontFamily:
                'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
            }}
          >
            Who does what on a deal?
          </h2>

          <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {DEAL_STEPS.map(([owner, title, detail], idx) => (
              <li
                key={title}
                className="flex h-full flex-col rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-5"
              >
                <div className="mb-3 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D4A2F]">
                  <span>
                    {idx + 1} / {owner}
                  </span>
                  {idx < DEAL_STEPS.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 text-[#B8AF9F]" aria-hidden="true" />
                  )}
                </div>
                <h3 className="font-heading text-base font-semibold text-[#181715]">{title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#33302B] sm:text-sm">
                  {detail}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6">
              <div className="flex items-center gap-2 text-[#2F4F46]">
                <GitBranch className="h-4 w-4" aria-hidden="true" />
                <h3 className="font-heading text-base font-semibold text-[#181715]">
                  Worked example: ₹1,00,000 project
                </h3>
              </div>
              <dl className="mt-4 divide-y divide-[#EAE5DA] text-sm">
                {[
                  ["Signed project value", "₹1,00,000"],
                  ["Client's 50% advance", "₹50,000"],
                  ["Your 20% commission", "₹20,000"],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="text-[#33302B]">{label}</dt>
                    <dd className="font-mono font-semibold text-[#181715]">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6">
              <h3 className="font-heading text-base font-semibold text-[#181715]">
                Finding a referral — quick discovery prompts
              </h3>
              <div className="mt-3 divide-y divide-[#EAE5DA]">
                {SERVICES.map(([title, example]) => (
                  <details key={title} className="group py-2.5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold text-[#181715] sm:text-sm [&::-webkit-details-marker]:hidden">
                      <span>{title}</span>
                      <ChevronDown
                        className="h-4 w-4 shrink-0 text-[#525754] transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="mt-2 pr-4 text-xs leading-relaxed text-[#525754]">
                      {example}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
