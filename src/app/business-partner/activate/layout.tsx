import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({
  title: "Activate Partner Account",
});

export default function BusinessPartnerActivateLayout({ children }: { children: React.ReactNode }) {
  return children;
}
