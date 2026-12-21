import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({
  title: "Referral Lead Registration",
});

export default function LeadReferralLayout({ children }: { children: React.ReactNode }) {
  return children;
}
