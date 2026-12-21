/**
 * Axivon Technologies — Privacy-First Analytics & Consent-Gated Tracking
 *
 * Implements SRS Section 16:
 * - Zero non-essential analytics events before explicit consent (or when rejected)
 * - Zero PII (no emails, phones, names, companies, or free-text messages)
 * - Supports canonical events: view_campaign, select_service, form_start,
 *   generate_lead, whatsapp_click, phone_click, consultation_click, download_resource
 */

import { getStoredConsent, type CookieConsentPreferences } from "@/lib/legal/cookie-consent";
import { captureFirstTouchAttribution } from "@/lib/attribution/utm";

export const SRS_TRACKED_EVENTS = [
  "view_campaign",
  "select_service",
  "form_start",
  "generate_lead",
  "whatsapp_click",
  "phone_click",
  "consultation_click",
  "download_resource",
] as const;

export type SrsTrackedEventName = (typeof SRS_TRACKED_EVENTS)[number];

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
  }
}

const BLOCKED_PARAM_KEYS = new Set([
  "name",
  "fullname",
  "contactname",
  "email",
  "phone",
  "mobile",
  "whatsapp",
  "company",
  "companyname",
  "website",
  "message",
  "notes",
  "address",
  "token",
  "password",
  "ip",
  "useragent",
  "utm_raw",
]);

const EMAIL_VALUE_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$|[^\s@]+@[^\s@]+\.[^\s@]+/;
const PHONE_VALUE_RE = /\+?\d[\d\s\-()]{6,}\d/;

function sanitizeValue(raw: unknown): string | number | boolean | undefined {
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? raw : undefined;
  }
  if (typeof raw === "boolean") {
    return raw;
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim().slice(0, 120);
    if (!trimmed) return undefined;
    if (EMAIL_VALUE_RE.test(trimmed) || PHONE_VALUE_RE.test(trimmed)) {
      return undefined;
    }
    return trimmed;
  }
  return undefined;
}

/**
 * Strips any potential PII keys or values from GA4/GTM event parameters.
 */
export function sanitizeAnalyticsParams(
  params?: Record<string, unknown>
): Record<string, string | number | boolean> {
  if (!params || typeof params !== "object") return {};

  const safe: Record<string, string | number | boolean> = {};
  for (const [key, rawValue] of Object.entries(params)) {
    const normalizedKey = key.toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (!normalizedKey || BLOCKED_PARAM_KEYS.has(normalizedKey)) {
      continue;
    }
    const cleanVal = sanitizeValue(rawValue);
    if (cleanVal !== undefined) {
      safe[key] = cleanVal;
    }
  }
  return safe;
}

/**
 * Checks whether the visitor has explicitly opted into non-essential analytics cookies.
 */
export function isAnalyticsAllowed(): boolean {
  if (typeof window === "undefined") return false;
  const consent = getStoredConsent();
  return Boolean(consent && consent.analytics === true);
}

/**
 * Checks whether the visitor has explicitly opted into marketing / ad cookies.
 */
export function isMarketingAllowed(): boolean {
  if (typeof window === "undefined") return false;
  const consent = getStoredConsent();
  return Boolean(consent && consent.marketing === true);
}

export interface TagConsentResolutionInput {
  isAppMode: boolean;
  consent: Pick<CookieConsentPreferences, "analytics" | "marketing"> | null;
  gaId?: string | null;
  gtmId?: string | null;
  adsId?: string | null;
}

export interface TagConsentResolution {
  allowGa4: boolean;
  allowGtm: boolean;
  allowAds: boolean;
  hasValidGaId: boolean;
  hasValidGtmId: boolean;
  hasValidAdsId: boolean;
  consentMode: {
    analytics_storage: "granted" | "denied";
    ad_storage: "granted" | "denied";
    ad_user_data: "granted" | "denied";
    ad_personalization: "granted" | "denied";
    functionality_storage: "granted";
    security_storage: "granted";
  };
}

/**
 * Evaluates which third-party tag containers (GA4, GTM, Ads) may load and maps
 * current consent preferences to Google Consent Mode v2 flags.
 */
export function resolveTagConsentFlags(input: TagConsentResolutionInput): TagConsentResolution {
  const ga = (input.gaId || "").trim();
  const gtm = (input.gtmId || "").trim();
  const ads = (input.adsId || "").trim();

  const hasValidGaId = /^G-[A-Z0-9]+$/.test(ga);
  const hasValidGtmId = /^GTM-[A-Z0-9]+$/.test(gtm);
  const hasValidAdsId = /^AW-[A-Z0-9]+$/.test(ads);

  const analyticsGranted = !input.isAppMode && Boolean(input.consent?.analytics);
  const marketingGranted = !input.isAppMode && Boolean(input.consent?.marketing);

  return {
    allowGa4: analyticsGranted && hasValidGaId,
    allowGtm: (analyticsGranted || marketingGranted) && hasValidGtmId,
    allowAds: marketingGranted && hasValidAdsId,
    hasValidGaId,
    hasValidGtmId,
    hasValidAdsId,
    consentMode: {
      analytics_storage: analyticsGranted ? "granted" : "denied",
      ad_storage: marketingGranted ? "granted" : "denied",
      ad_user_data: marketingGranted ? "granted" : "denied",
      ad_personalization: marketingGranted ? "granted" : "denied",
      functionality_storage: "granted",
      security_storage: "granted",
    },
  };
}

export interface AnalyticsDispatchDeps {
  hasConsent?: () => boolean;
  dispatchGtag?: (eventName: string, params: Record<string, string | number | boolean>) => void;
  pushDataLayer?: (payload: Record<string, unknown>) => void;
}

function defaultGtagDispatch(eventName: string, params: Record<string, string | number | boolean>) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
  }
}

function defaultDataLayerPush(payload: Record<string, unknown>) {
  if (typeof window !== "undefined" && Array.isArray(window.dataLayer)) {
    window.dataLayer.push(payload);
  }
}

/**
 * Core consent-gated telemetry emitter (shared across browser and unit tests).
 */
export function emitConsentGatedEvent(
  eventName: string,
  params?: Record<string, unknown>,
  deps?: AnalyticsDispatchDeps
): boolean {
  const allowed = deps?.hasConsent ? deps.hasConsent() : isAnalyticsAllowed();
  if (!allowed) {
    return false;
  }

  const safeParams = sanitizeAnalyticsParams(params);
  const dispatchGtag = deps?.dispatchGtag || defaultGtagDispatch;
  const pushDataLayer = deps?.pushDataLayer || defaultDataLayerPush;

  dispatchGtag(eventName, safeParams);
  pushDataLayer({ event: eventName, ...safeParams });
  return true;
}

export function trackEvent(eventName: string, params?: Record<string, unknown>): boolean {
  return emitConsentGatedEvent(eventName, params);
}

export function trackPageView(url: string, title?: string): boolean {
  captureFirstTouchAttribution();

  let safePath = "/";
  try {
    const parsed = new URL(url, "https://axivontech.in");
    safePath = parsed.pathname || "/";
  } catch {
    safePath = "/";
  }

  return emitConsentGatedEvent("page_view", {
    page_path: safePath,
    ...(title ? { page_title: title } : {}),
  });
}

// ─── Canonical SRS Section 16.2 Event Helpers ─────────────────────────────────

export function trackViewCampaign(params: {
  campaign_id: string;
  page_path?: string;
  content_group?: string;
}): boolean {
  return emitConsentGatedEvent("view_campaign", {
    campaign_id: params.campaign_id,
    page_path: params.page_path || "/new-year-2027",
    content_group: params.content_group || "campaign",
  });
}

export function trackSelectService(params: {
  service_id: string;
  campaign_id?: string;
  cta_location?: string;
}): boolean {
  return emitConsentGatedEvent("select_service", {
    service_id: params.service_id,
    ...(params.campaign_id ? { campaign_id: params.campaign_id } : {}),
    cta_location: params.cta_location || "service_card",
  });
}

export function trackFormStart(params: {
  form_id: string;
  service_id?: string;
  campaign_id?: string;
}): boolean {
  return emitConsentGatedEvent("form_start", {
    form_id: params.form_id,
    ...(params.service_id ? { service_id: params.service_id } : {}),
    ...(params.campaign_id ? { campaign_id: params.campaign_id } : {}),
  });
}

export function trackGenerateLead(params: {
  form_id?: string;
  service_id?: string;
  campaign_id?: string;
  lead_reference_nonpersonal?: string;
  marketing_opt_in?: boolean;
}): boolean {
  return emitConsentGatedEvent("generate_lead", {
    form_id: params.form_id || "contact_form",
    ...(params.service_id ? { service_id: params.service_id } : {}),
    ...(params.campaign_id ? { campaign_id: params.campaign_id } : {}),
    ...(params.lead_reference_nonpersonal
      ? { lead_reference_nonpersonal: params.lead_reference_nonpersonal }
      : {}),
    ...(typeof params.marketing_opt_in === "boolean"
      ? { marketing_opt_in: params.marketing_opt_in }
      : {}),
  });
}

export function trackWhatsAppClick(
  ctaLocation: string,
  serviceId?: string,
  campaignId?: string
): boolean {
  return emitConsentGatedEvent("whatsapp_click", {
    cta_location: ctaLocation,
    ...(serviceId ? { service_id: serviceId } : {}),
    ...(campaignId ? { campaign_id: campaignId } : {}),
  });
}

export function trackPhoneClick(ctaLocation: string, serviceId?: string): boolean {
  return emitConsentGatedEvent("phone_click", {
    cta_location: ctaLocation,
    ...(serviceId ? { service_id: serviceId } : {}),
  });
}

export function trackConsultationClick(
  ctaLocation: string,
  serviceId?: string,
  campaignId?: string
): boolean {
  return emitConsentGatedEvent("consultation_click", {
    cta_location: ctaLocation,
    ...(serviceId ? { service_id: serviceId } : {}),
    ...(campaignId ? { campaign_id: campaignId } : {}),
  });
}

export function trackDownloadResource(resourceId: string, ctaLocation = "download_page"): boolean {
  return emitConsentGatedEvent("download_resource", {
    resource_id: resourceId,
    cta_location: ctaLocation,
  });
}

// ─── Legacy / Preserved Callers ───────────────────────────────────────────────

export function trackLeadSubmission(params: {
  leadCode?: string;
  service?: string;
  timeline?: string;
  budget?: string;
  campaignId?: string;
  formId?: string;
  marketingOptIn?: boolean;
}): boolean {
  return trackGenerateLead({
    form_id: params.formId || "contact_form",
    service_id: params.service,
    campaign_id: params.campaignId,
    lead_reference_nonpersonal: params.leadCode,
    marketing_opt_in: params.marketingOptIn,
  });
}

export function trackPartnerApplication(params: {
  businessType?: string;
  experienceLevel?: string;
}): boolean {
  return emitConsentGatedEvent("partner_application", {
    business_type: params.businessType,
    experience_level: params.experienceLevel,
  });
}

export function trackDemoView(
  paramsOrSlug: { demoSlug: string; category?: string; isLive?: boolean } | string,
  categoryArg?: string
): boolean {
  if (typeof paramsOrSlug === "string") {
    return emitConsentGatedEvent("select_content", {
      content_type: "demo_project",
      item_id: paramsOrSlug,
      ...(categoryArg ? { category: categoryArg } : {}),
    });
  }
  return emitConsentGatedEvent("select_content", {
    content_type: "demo_project",
    item_id: paramsOrSlug.demoSlug,
    category: paramsOrSlug.category,
    is_live: paramsOrSlug.isLive,
  });
}

export function trackDemoFilter(category: string): boolean {
  return emitConsentGatedEvent("filter_demo_portfolio", {
    category,
  });
}

export function trackServiceCtaClick(serviceSlug: string, ctaLocation: string): boolean {
  return trackSelectService({
    service_id: serviceSlug,
    cta_location: ctaLocation,
  });
}

export function trackCtaClick(ctaLabel: string, ctaLocation = "header"): boolean {
  return emitConsentGatedEvent("consultation_click", {
    cta_label: ctaLabel,
    cta_location: ctaLocation,
  });
}
