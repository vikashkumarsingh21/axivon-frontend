import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({
  title: "Partner Portal",
  description: "Axivon Technologies partner portal workspace.",
});

export default function PartnerPortalLayout({ children }: { children: React.ReactNode }) {
  return children;
}
