import { Metadata } from "next";
import { DownloadClient } from "./DownloadClient";

export const metadata: Metadata = {
  title: "Download Axivon Mobile App (Android Preview APK) | Axivon Technologies",
  description:
    "Download the Axivon Android preview and sign in to your workspace or explore the offline demo.",
  alternates: {
    canonical: "https://axivontech.in/download",
  },
};

export default function DownloadPage() {
  return <DownloadClient />;
}
