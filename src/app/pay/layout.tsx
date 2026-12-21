import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createNoIndexMetadata({
  title: "Payment Checkout",
});

export default function PayLayout({ children }: { children: React.ReactNode }) {
  return children;
}
