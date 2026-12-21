import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({ title: "Intern Portfolio" });

export default function InternPortfolioPublicLayout({ children }: { children: React.ReactNode }) {
  return children;
}
