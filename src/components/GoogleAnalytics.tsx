"use client";

import Script from "next/script";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import AnalyticsRouteTracker from "@/components/analytics/AnalyticsRouteTracker";
import { resolveTagConsentFlags } from "@/lib/analytics";
import {
  CONSENT_EVENT_NAME,
  CONSENT_STORAGE_KEY,
  getStoredConsent,
} from "@/lib/legal/cookie-consent";
import { useAppMode } from "@/features/app-mode";

interface GoogleAnalyticsProps {
  measurementId?: string;
  gtmId?: string;
  adsId?: string;
}

const EMPTY_CONSENT_SNAPSHOT = "";

function subscribeConsent(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onConsentChange = () => callback();
  window.addEventListener(CONSENT_EVENT_NAME, onConsentChange);
  window.addEventListener("storage", onConsentChange);
  return () => {
    window.removeEventListener(CONSENT_EVENT_NAME, onConsentChange);
    window.removeEventListener("storage", onConsentChange);
  };
}

function getConsentSnapshot(): string {
  const stored = getStoredConsent();
  if (!stored) return EMPTY_CONSENT_SNAPSHOT;
  return `${stored.analytics ? "1" : "0"}:${stored.marketing ? "1" : "0"}:${stored.version}`;
}

function parseConsentSnapshot(snapshot: string): { analytics: boolean; marketing: boolean } | null {
  if (!snapshot) return null;
  const [analyticsFlag, marketingFlag] = snapshot.split(":");
  return {
    analytics: analyticsFlag === "1",
    marketing: marketingFlag === "1",
  };
}

export default function GoogleAnalytics({
  measurementId,
  gtmId,
  adsId,
}: GoogleAnalyticsProps) {
  const { isAppMode } = useAppMode();
  const gaId = (measurementId || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-QCHH8ELS1K").trim();
  const resolvedGtmId = (gtmId || process.env.NEXT_PUBLIC_GTM_ID || "").trim();
  const resolvedAdsId = (adsId || process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "").trim();

  const snapshot = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    () => EMPTY_CONSENT_SNAPSHOT
  );

  const consent = parseConsentSnapshot(snapshot);
  const flags = resolveTagConsentFlags({
    isAppMode,
    consent,
    gaId,
    gtmId: resolvedGtmId,
    adsId: resolvedAdsId,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", flags.consentMode);
    }
    if (Array.isArray(window.dataLayer) && (flags.allowGa4 || flags.allowGtm || flags.allowAds)) {
      window.dataLayer.push({
        event: "consent_state_updated",
        analytics_storage: flags.consentMode.analytics_storage,
        ad_storage: flags.consentMode.ad_storage,
      });
    }
  }, [
    flags.allowAds,
    flags.allowGa4,
    flags.allowGtm,
    flags.consentMode,
  ]);

  // Never inject GA4, GTM, or Ad scripts before explicit user opt-in consent
  if (!flags.allowGa4 && !flags.allowGtm && !flags.allowAds) {
    return null;
  }

  const primaryGtagId = flags.allowGa4 ? gaId : flags.allowAds ? resolvedAdsId : "";

  return (
    <>
      {primaryGtagId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${primaryGtagId}`}
            strategy="afterInteractive"
          />
          <Script id="google-consent-gtag" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                analytics_storage: 'denied',
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                functionality_storage: 'granted',
                security_storage: 'granted'
              });
              gtag('consent', 'update', ${JSON.stringify(flags.consentMode)});
              gtag('js', new Date());
              ${flags.allowGa4 ? `gtag('config', '${gaId}', { send_page_view: true });` : ""}
              ${flags.allowAds ? `gtag('config', '${resolvedAdsId}');` : ""}
            `}
          </Script>
        </>
      )}

      {flags.allowGtm && (
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js', 'axivon_consent_key': '${CONSENT_STORAGE_KEY}'});
            (function(w,d,s,l,i){var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${resolvedGtmId}');
          `}
        </Script>
      )}

      {flags.allowGa4 && (
        <Suspense fallback={null}>
          <AnalyticsRouteTracker />
        </Suspense>
      )}
    </>
  );
}
