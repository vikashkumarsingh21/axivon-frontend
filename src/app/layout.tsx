import type { Metadata, Viewport } from "next";

import "./globals.css";

import { isPortalOrStandaloneRoute } from "@/lib/utils";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import OrganizationSchema from "@/components/seo/OrganizationSchema";
import LocalBusinessSchema from "@/components/seo/LocalBusinessSchema";
import WebSiteSchema from "@/components/seo/WebSiteSchema";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import AttributionCapture from "@/components/analytics/AttributionCapture";
import dynamic from 'next/dynamic';
import CookieConsentBanner from "@/components/legal/CookieConsentBanner";
import CookieSettingsButton from "@/components/legal/CookieSettingsButton";
import { ToastProvider } from "@/components/notifications/ToastProvider";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { headers } from "next/headers";
import { AppModeInit, PortalAppPromptWrapper, isAppModeEnvEnabled } from "@/features/app-mode";

const ChatWidget = dynamic(() => import('@/components/ai/ChatWidget'));
const FloatingWhatsAppButton = dynamic(() => import('@/components/conversion/FloatingWhatsAppButton'));

import { Inter, Manrope, JetBrains_Mono } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

import { SITE_URL, SITE_NAME, DEFAULT_TITLE, DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE } from "@/lib/seo/config";
import { buildCanonicalUrl } from "@/lib/seo/canonical";
import { isCareersPageEnabled } from "@/lib/careers/careers-db";
import { getSeoSettings } from "@/lib/content/content-db";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0B0D10",
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoSettings();
  const canonicalUrl = buildCanonicalUrl(
    seo.canonicalBase && !seo.canonicalBase.includes("www.axivontech.in") ? "/" : "/"
  );
  const title = seo.defaultTitle || DEFAULT_TITLE;
  const description = seo.defaultDescription || DEFAULT_DESCRIPTION;
  const ogImage = seo.defaultOgImage || DEFAULT_OG_IMAGE;

  const verification: { google?: string; other?: Record<string, string> } = {};
  if (seo.googleSiteVerification?.trim()) {
    verification.google = seo.googleSiteVerification.trim();
  }
  if (seo.bingSiteVerification?.trim()) {
    verification.other = { "msvalidate.01": seo.bingSiteVerification.trim() };
  }

  let safeMetadataBase: URL;
  try {
    safeMetadataBase = new URL(canonicalUrl);
  } catch {
    safeMetadataBase = new URL("https://axivontech.in");
  }

  return {
    metadataBase: safeMetadataBase,
    icons: {
      icon: "/favicon.ico",
      shortcut: "/favicon.ico",
      apple: "/apple-touch-icon.png",
    },
    manifest: "/manifest.webmanifest",
    title: {
      default: title,
      template: seo.titleTemplate || `%s | ${SITE_NAME}`,
    },
    description,
    keywords: seo.keywords && seo.keywords.length > 0 ? seo.keywords : [
      "Web Development Company",
      "Mobile App Development",
      "AI Solutions",
      "Custom Software Development",
      "UI UX Design",
      SITE_NAME,
    ],
    authors: [
      {
        name: "Vikash Kumar",
      },
    ],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "en_US",
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: SITE_NAME,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: {
      index: seo.allowIndexing,
      follow: seo.allowIndexing,
    },
    verification: Object.keys(verification).length > 0 ? verification : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const reqHeaders = await headers();
  const appModeActive = isAppModeEnvEnabled();
  const isApp = appModeActive && (reqHeaders.get("x-axivon-app") === "1" || reqHeaders.get("x-app-mode") === "true");
  const isAppOrPortal =
    isApp ||
    reqHeaders.get("x-is-app-or-portal") === "1" ||
    reqHeaders.get("x-axivon-pathname")?.startsWith("/app");
  const [careersEnabled, seo] = await Promise.all([
    isAppOrPortal ? false : isCareersPageEnabled(),
    isAppOrPortal ? null : getSeoSettings(),
  ]);

  const publicSite = !isAppOrPortal && !isPortalOrStandaloneRoute(reqHeaders.get("x-axivon-pathname"));
  return (
    <html
      lang="en"
      data-app={isApp ? "true" : undefined}
      className={`${inter.variable} ${manrope.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body data-public-site={publicSite || undefined} className="min-h-screen flex flex-col bg-[#0B0D10] text-[#F3F5F7]">
        {appModeActive && <AppModeInit />}
        {!isApp && <PortalAppPromptWrapper />}
        <ToastProvider />

        {/* Public marketing schemas, navbar, widgets & footer strictly excluded from App & Portals */}
        {!isAppOrPortal && <OrganizationSchema />}
        {!isAppOrPortal && <LocalBusinessSchema />}
        {!isAppOrPortal && <WebSiteSchema />}
        <MotionProvider>
          <a href="#page-content" className="skip-content">Skip to content</a>
          {!isAppOrPortal && <Navbar careersEnabled={careersEnabled} />}

          <main id="page-content" tabIndex={-1} className="flex-1 w-full min-w-0">
            {children}
          </main>

          {!isAppOrPortal && <Footer careersEnabled={careersEnabled} />}
          {!isAppOrPortal && <AttributionCapture />}
          {!isAppOrPortal && <FloatingWhatsAppButton />}
          {!isAppOrPortal && <ChatWidget />}
          {!isAppOrPortal && <CookieConsentBanner />}
          {!isAppOrPortal && <CookieSettingsButton />}
        </MotionProvider>
        {seo && <GoogleAnalytics measurementId={seo.gaMeasurementId} />}
      </body>
    </html>
  );
}
