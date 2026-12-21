import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({ title: "Account Security" });

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
