import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({
  title: "Project Start Intake",
});

export default function ProjectStartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
