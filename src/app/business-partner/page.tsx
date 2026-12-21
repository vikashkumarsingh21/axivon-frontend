import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ChevronDown, GitBranch, Mail, Phone } from "lucide-react";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import PartnerApplicationForm from "@/components/partner-application/PartnerApplicationForm";
import { CONTACT_CONFIG, getEmailMailtoLink, getPhoneTelLink } from "@/config/contact";
import { createPageMetadata } from "@/lib/seo/metadata";

const description = "Learn how to join Axivon as a business partner, register a client referral, qualify for the ₹499 fee refund and earn commission.";

export const metadata: Metadata = createPageMetadata({
  title: "Business Partner Programme",
  description,
  path: "/business-partner",
});

const onboarding = [
  ["Apply and sign in", "Complete the application below. After approval, sign in with the temporary credentials issued to you."],
  ["Set your password", "On your first login, replace the temporary password with your own."],
  ["Verify your identity", "Enter your full name, phone and email. Upload your Aadhaar image in the KYC screen, accept the agreement and submit."],
  ["Pay the ₹499 onboarding fee", "Use the Razorpay checkout in the portal. Your first referred client’s signed contract qualifies this fee for a one-time refund, with no deadline to bring that client."],
  ["Open your dashboard", "Close the welcome confirmation. You can now register leads, follow deals and add your bank account or UPI details for payments."],
];

const services = [
  ["Websites & online stores", "A retailer wants to take orders online. How does the shop manage stock, payments and delivery today?"],
  ["Mobile apps & custom software", "A field team records visits on paper. Who enters the information, on which devices, and who needs it next?"],
  ["Product & UI/UX design", "Customers abandon a booking. On which screen do they stop, and what were they trying to finish?"],
  ["Digital marketing & SEO", "A business wants more enquiries. Which customers does it want to reach, and how does it measure an enquiry?"],
  ["AI & workflow automation", "Staff copy the same records into two systems. Which steps repeat, and where does a person need to check the result?"],
  ["Cloud & connected devices", "A team needs to host an app or collect equipment readings. What is already in place, and who needs access?"],
];

const dealSteps = [
  ["You", "Record the need", "With permission, note the contact, decision-maker, current problem, desired result and existing tools. Record any budget or date as the client’s expectation."],
  ["You", "Register the referral", "Submit the lead through your referral-linked portal form. Your referral ID ties the lead to you so you can track it in the dashboard."],
  ["You + Axivon", "Meet the client", "Arrange and attend the meeting with senior officers. Introduce the client and their priorities. Senior officers confirm scope, price and delivery dates."],
  ["Axivon + client", "Sign and pay", "Axivon emails the contract and official 50% advance link to both registered addresses. The client signs and pays. After the advance clears, Axivon handles delivery."],
];

const frame = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const label = "text-xs font-bold uppercase tracking-[0.16em] text-[#d7bb86]";
const heading = "font-heading text-3xl font-semibold leading-tight tracking-tight sm:text-4xl";
const body = "leading-7 text-[#c6c8c8]";

export default function BusinessPartnerPage() {
  return (
    <main className="min-h-screen bg-[#141615] text-[#faf8f3]">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Business Partner Programme", url: "/business-partner" },
        ]}
      />
      <section className="border-b border-white/10">
        <div className={`${frame} grid items-center gap-9 pb-12 pt-24 sm:pb-16 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pt-28`}>
          <div>
            <p className={label}>Business partner programme</p>
            <h1 className="mt-5 max-w-xl font-heading text-4xl font-semibold leading-[1.06] tracking-tight sm:text-6xl">Bring a client to Axivon. Earn on the project.</h1>
            <p className={`${body} mt-6 max-w-xl text-lg`}>Know a business that needs a website, app or better software? Introduce the client and join the conversation. Axivon’s senior team agrees the terms and our engineers deliver the work.</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a href="#apply" className="inline-flex items-center gap-3 rounded-lg bg-[#e4c793] px-5 py-3 font-semibold text-[#201d16] hover:bg-[#efd9b0]">Apply to join <ArrowRight size={17} aria-hidden /></a>
              <a href="#how-it-works" className="inline-flex items-center gap-2 py-2 font-medium underline decoration-white/40 underline-offset-4">See the steps <ArrowDown size={16} aria-hidden /></a>
            </div>
          </div>
          <figure className="overflow-hidden rounded-2xl border border-white/15 bg-[#202420]">
            <div className="relative aspect-[16/9]">
              <Image src="/assets/contact/cta/contact-client-discussion.jpg" alt="" fill priority sizes="(min-width: 1024px) 490px, (min-width: 640px) 85vw, 95vw" className="object-cover" />
            </div>
            <figcaption className="px-5 py-5 sm:px-7">
              <p className={label}>Your first client conversation</p>
              <p className="mt-2 text-xl leading-snug">“Can you show me how you handle this today?”</p>
              <p className="mt-2 text-sm leading-6 text-[#c6c8c8]">One real example gives the team a starting point for the meeting.</p>
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-16 bg-[#f4f1e9] text-[#232721]">
        <div className={`${frame} grid gap-9 py-14 md:grid-cols-[0.8fr_1.2fr] md:gap-16 sm:py-20`}>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#68532c]">Getting started</p>
            <h2 className={`${heading} mt-3`}>From application to dashboard</h2>
            <p className="mt-5 max-w-sm leading-7 text-[#50564f]">Password setup, KYC with agreement acceptance, and payment are required for access. If you leave partway through, your next login opens the pending step.</p>
          </div>
          <ol aria-label="Partner onboarding steps">
            {onboarding.map(([title, detail], i) => (
              <li key={title} className="relative flex gap-4 pb-7 last:pb-0 after:absolute after:bottom-0 after:left-[17px] after:top-9 after:w-px after:bg-[#b9b9a6] last:after:hidden">
                <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#26372c] font-mono text-sm text-white">{i + 1}</span>
                <div><h3 className="pt-1 text-lg font-semibold">{title}</h3><p className="mt-1 leading-6 text-[#50564f]">{detail}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${frame} py-14 sm:py-20`}>
        <p className={label}>Finding a referral</p>
        <h2 className={`${heading} mt-3`}>What does your client want to change?</h2>
        <p className={`${body} mt-4 max-w-2xl`}>Use your own phone and email for outreach. Introduce yourself as an Axivon partner and ask permission before sharing someone’s details. Choose a service below for a question to ask.</p>
        <div className="mt-8 grid items-start gap-x-10 md:grid-cols-2">
          {services.map(([title, example]) => (
            <details key={title} className="group border-b border-white/20">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold [&::-webkit-details-marker]:hidden">{title}<ChevronDown size={18} aria-hidden className="shrink-0 text-[#d7bb86] group-open:rotate-180" /></summary>
              <p className={`${body} pb-5 pr-6`}>{example}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#1d211e]">
        <div className={`${frame} py-14 sm:py-20`}>
          <p className={label}>The referral process</p>
          <h2 className={`${heading} mb-9 mt-3`}>Who does what on a deal?</h2>
          <ol className="grid gap-3 lg:grid-cols-4">
            {dealSteps.map(([owner, title, detail], i) => (
              <li key={title} className="relative rounded-xl border border-white/15 bg-[#171a17] p-5">
                <div className="mb-4 flex items-center justify-between text-[#dfc498]"><span className="text-xs font-bold uppercase tracking-wide">{i + 1} / {owner}</span>{i < dealSteps.length - 1 && <ArrowRight aria-hidden size={17} className="rotate-90 lg:rotate-0" />}</div>
                <h3 className="text-xl font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-[#c6c8c8]">{detail}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex items-center gap-3"><GitBranch aria-hidden size={20} className="text-[#d7bb86]" /><h3 className="text-lg font-semibold">Two payment milestones</h3></div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="border-l-2 border-[#d7bb86] pl-4"><p className="font-semibold">First referred client signs → ₹499 refund</p><p className="mt-1 text-sm leading-6 text-[#c6c8c8]">The first signature qualifies your onboarding fee for refund, even if the advance is still pending.</p></div>
            <div className="border-l-2 border-[#93baa1] pl-4"><p className="font-semibold">Client signs + 50% advance clears → 20% commission</p><p className="mt-1 text-sm leading-6 text-[#c6c8c8]">Commission is calculated on the full agreed project value.</p></div>
          </div>
        </div>
      </section>

      <section className={`${frame} grid gap-10 py-14 sm:py-20 lg:grid-cols-2`}>
        <div>
          <p className={label}>Worked example</p>
          <h2 className={`${heading} mt-3`}>A ₹1,00,000 project</h2>
          <dl className="mt-6 divide-y divide-white/15 rounded-xl border border-white/15 px-5">
            {[["Signed project value", "₹1,00,000"], ["Client’s 50% advance", "₹50,000"], ["Your 20% commission", "₹20,000"]].map(([name, value]) => (
              <div key={name} className="flex items-baseline justify-between gap-4 py-4 last:text-[#e4c793]"><dt>{name}</dt><dd className="font-mono text-lg font-semibold">{value}</dd></div>
            ))}
          </dl>
        </div>
        <div className="self-end">
          <h3 className="text-2xl font-semibold">How to withdraw</h3>
          <p className={`${body} mt-3`}>Save your own bank account or UPI details in your partner profile. Request any part of your available commission balance at any time. There is no minimum withdrawal.</p>
          <p className={`${body} mt-3`}>Commission is credited within <strong className="text-white">48 hours of your withdrawal request</strong>. The ₹499 refund is separate and goes to the payment destination in your profile.</p>
        </div>
      </section>

      <aside className="border-y border-white/10 bg-[#202420]">
        <div className={`${frame} grid gap-6 py-9 md:grid-cols-[1.4fr_1fr]`}>
          <div><h2 className="text-xl font-semibold">Questions before you join?</h2><p className={`${body} mt-2 max-w-xl`}>For a payment query, include the project or withdrawal reference and date. Keep passwords and OTPs private, and upload Aadhaar only through the KYC screen.</p></div>
          <div className="flex flex-col items-start justify-center gap-3">
            <a href={getEmailMailtoLink()} className="inline-flex items-center gap-3 underline underline-offset-4"><Mail size={17} aria-hidden />{CONTACT_CONFIG.email}</a>
            <a href={getPhoneTelLink()} className="inline-flex items-center gap-3 underline underline-offset-4"><Phone size={17} aria-hidden />{CONTACT_CONFIG.phoneDisplay}</a>
          </div>
        </div>
      </aside>

      {/* BP-0105 — APPLICATION FORM & POLICY LINKS */}
      <section id="apply" className="scroll-mt-20 py-16 sm:py-24 bg-[#121212] border-t border-white/10">
        <div className="container mx-auto px-6 lg:px-12 max-w-4xl">
          <div className="mb-10">
            <p className="text-[#C2A878] font-mono font-semibold tracking-widest text-xs uppercase mb-3">
              Partner Onboarding
            </p>
            <h2 className="text-3xl md:text-4xl font-heading font-extrabold text-white mb-3">
              Apply to Become an AXIVON Business Partner
            </h2>
            <p className="text-[#A7B0BC] text-sm leading-relaxed">
              Submit your application below. Our team reviews each application. If approved, you will receive temporary login details to start onboarding.
            </p>
          </div>

          <div className="border border-white/10 bg-[#0c0c0c] rounded-xl p-6 md:p-10">
            <PartnerApplicationForm />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-[#A7B0BC] mt-10">
            <Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
            <span>•</span>
            <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <span>•</span>
            <Link href="/business-partner/policy" className="hover:text-white transition-colors">Partner &amp; Referral Policy</Link>
            <span>•</span>
            <Link href="/login" className="hover:text-white transition-colors">Approved Partner Sign-In</Link>
          </div>
        </div>
      </section>

    </main>
  );
}
