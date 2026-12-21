import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({
  title: "Business Partner Dashboard",
});

export default function BusinessPartnerDashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
