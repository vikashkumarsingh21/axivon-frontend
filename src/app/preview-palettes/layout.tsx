import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({ title: "Theme Preview" });

export default function PreviewPalettesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
