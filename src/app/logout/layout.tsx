import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({ title: "Signing Out" });

export default function LogoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
