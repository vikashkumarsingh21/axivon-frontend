import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({ title: "Forgot Password" });

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
