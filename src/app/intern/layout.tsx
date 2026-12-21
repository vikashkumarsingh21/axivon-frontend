import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({
  title: "Intern Portal",
  description: "Authenticated intern onboarding and workspace portal for Axivon Technologies.",
});

export default function InternLayout({ children }: { children: React.ReactNode }) {
  return children;
}
