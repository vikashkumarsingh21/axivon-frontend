import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createPageMetadata } from "@/lib/seo/metadata";
import { DownloadClient } from "./DownloadClient";

export const metadata: Metadata = createPageMetadata({
  title: "Download Axivon Mobile App (Android Preview)",
  description:
    "Download the Axivon Android preview APK to sign in to your workspace or explore the offline mobile interface.",
  path: "/download",
});

export default function DownloadPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Download App", url: "/download" },
        ]}
      />
      <DownloadClient />
    </>
  );
}
