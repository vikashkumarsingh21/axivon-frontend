import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({ title: "Verify Email Change" });

export default function VerifyEmailChangeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
