import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({ title: "Account Inactive" });

export default function AccountInactiveLayout({ children }: { children: React.ReactNode }) {
  return children;
}
