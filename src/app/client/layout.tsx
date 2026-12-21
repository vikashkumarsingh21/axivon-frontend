import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";
import ClientLayoutShell from "@/components/client/ClientLayoutShell";

export const metadata: Metadata = createNoIndexMetadata({
  title: "Client Portal",
  description: "Authenticated client workspace for Axivon Technologies.",
});

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return <ClientLayoutShell>{children}</ClientLayoutShell>;
}
