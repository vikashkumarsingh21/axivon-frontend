import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";
import BrokerLayoutShell from "@/components/broker/BrokerLayoutShell";

export const metadata: Metadata = createNoIndexMetadata({
  title: "Partner Portal",
  description: "Authenticated business partner portal for Axivon Technologies.",
});

export default function BrokerLayout({ children }: { children: React.ReactNode }) {
  return <BrokerLayoutShell>{children}</BrokerLayoutShell>;
}
