import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";
import ManagerLayoutShell from "@/components/manager/ManagerLayoutShell";

export const metadata: Metadata = createNoIndexMetadata({
  title: "Manager Portal",
  description: "Authenticated department manager workspace for Axivon Technologies.",
});

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return <ManagerLayoutShell>{children}</ManagerLayoutShell>;
}
