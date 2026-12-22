import { CONTACT_CONFIG } from "@/config/contact";
import { ArrowRight, Mail } from "lucide-react";

interface CareersCTAProps {
  settings?: {
    ctaHeading?: string;
    ctaDescription?: string;
    ctaButtonText?: string;
  };
}

export default function CareersCTA({ settings }: CareersCTAProps = {}) {
  const heading = settings?.ctaHeading || "We're Always Looking for Thoughtful Builders";
  const description =
    settings?.ctaDescription ||
    "If you care about engineering quality, clear systems, and shipping dependable software, we'd love to hear from you even if a specific vacancy isn't open.";
  const buttonText = settings?.ctaButtonText || "Submit an Application";
  const email = CONTACT_CONFIG.email;

  return (
    <section className="border-t border-[#DFDDD6] bg-[#EFECE4] py-16 sm:py-20">
      <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
        <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-8 text-center sm:p-14">
          <div className="mx-auto max-w-2xl space-y-4">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
              Don&apos;t See Your Role?
            </p>
            <h2
              className="text-2xl font-semibold tracking-[-0.025em] text-[#181715] sm:text-4xl"
              style={{
                fontFamily:
                  'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
              }}
            >
              {heading}
            </h2>
            <p className="text-sm leading-relaxed text-[#33302B] sm:text-base">
              {description}
            </p>

            <div className="flex flex-col items-center justify-center gap-3 pt-4 sm:flex-row">
              <a
                href="#apply-form"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-6 py-2.5 text-sm font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37] sm:w-auto"
              >
                <span>{buttonText}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={`mailto:${email}?subject=Speculative%20Application%20-%20Axivon%20Careers`}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#DDD6C8] bg-[#EFECE4] px-6 py-2.5 text-sm font-semibold text-[#181715] transition-colors hover:border-[#2F4F46] sm:w-auto"
              >
                <Mail className="h-4 w-4 text-[#7D4A2F]" aria-hidden="true" />
                <span>Email Your Resume Directly</span>
              </a>
            </div>

            <p className="pt-2 text-xs text-[#525754]">
              Reach our recruitment desk directly at{" "}
              <a
                href={`mailto:${email}`}
                className="font-semibold text-[#181715] underline underline-offset-4 hover:text-[#2F4F46]"
              >
                {email}
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
