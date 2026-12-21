import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({
  title: "Contract Review",
});

export default function ContractsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
