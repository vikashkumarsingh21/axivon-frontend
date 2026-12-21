import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({ title: "Reset Password" });

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
