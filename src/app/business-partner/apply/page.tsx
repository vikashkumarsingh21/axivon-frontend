import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createNoIndexMetadata } from "@/lib/seo/metadata";
import PartnerApplicationForm from "@/components/partner-application/PartnerApplicationForm";

export const metadata: Metadata = createNoIndexMetadata({
  title: "Apply - Axivon Business Partner Program",
  description: "Apply to join the Axivon Business Partner Program.",
});

export default function BusinessPartnerApplyPage() {
  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center bg-[#F6F3EC] p-6 py-16 text-[#181715]"
      style={
        {
          "--home-bg": "#FFFFFF",
          "--home-ink": "#181715",
          "--home-muted": "#525754",
          "--home-line-strong": "#C8C0B2",
          "--home-accent": "#2F4F46",
          "--home-accent-soft": "#EBF1EE",
          "--home-accent-border": "#C3D3CD",
        } as React.CSSProperties
      }
    >
      <div className="w-full max-w-3xl rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6 md:p-10">
        <Link
          href="/business-partner"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#525754] transition-colors hover:text-[#181715]"
        >
          <ArrowLeft className="h-4 w-4 text-[#7D4A2F]" aria-hidden="true" />
          <span>Back to Program</span>
        </Link>

        <h1
          className="text-3xl font-semibold text-[#181715]"
          style={{
            fontFamily:
              'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
          }}
        >
          Business Partner Application
        </h1>
        <p className="mt-2 mb-8 text-sm text-[#525754]">
          Please fill out the following sections accurately. All applications are subject
          to Axivon Technologies review.
        </p>

        <PartnerApplicationForm />
      </div>
    </main>
  );
}
