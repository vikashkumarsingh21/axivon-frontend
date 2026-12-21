/**
 * First-Touch Attribution & UTM Governance (SRS Section 15.2 & 16)
 *
 * - Captures only allowlisted marketing parameters (`utm_*`, `campaign_key`, ad click IDs)
 * - Strips non-allowlisted query params (emails, tokens, internal IDs) from URLs & referrers
 * - Stores first-touch attribution immutably once per browser session/local profile
 */

export const ATTRIBUTION_STORAGE_KEY = "axivon_first_touch_v1";

export const ALLOWED_ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "campaign_key",
  "gclid",
  "fbclid",
  "msclkid",
] as const;

export type AttributionParamKey = (typeof ALLOWED_ATTRIBUTION_KEYS)[number];

export interface FirstTouchAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  campaign_key?: string;
  gclid?: string;
  fbclid?: string;
  msclkid?: string;
  landingPage?: string;
  referrer?: string;
  capturedAt?: string;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const MAX_ATTR_VALUE_LEN = 120;
const PII_LIKE_PATTERN = /([^\s@]+@[^\s@]+\.[^\s@]+)|(\+?\d[\d\s\-()]{6,}\d)/;

function cleanAttributionValue(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim().slice(0, MAX_ATTR_VALUE_LEN);
  if (!trimmed || PII_LIKE_PATTERN.test(trimmed)) return undefined;
  return trimmed;
}

/**
 * Strips any query parameters NOT in the attribution allowlist from a URL or path,
 * returning at most `<pathname>` or `<pathname>?<allowlistedParams>`.
 */
export function sanitizeAttributionPath(rawUrlOrPath?: string | null): string | undefined {
  if (!rawUrlOrPath || typeof rawUrlOrPath !== "string") return undefined;
  const trimmed = rawUrlOrPath.trim();
  if (!trimmed) return undefined;

  try {
    const parsed = new URL(trimmed, "https://axivontech.in");
    const cleanParams = new URLSearchParams();
    for (const key of ALLOWED_ATTRIBUTION_KEYS) {
      const value = cleanAttributionValue(parsed.searchParams.get(key));
      if (value) cleanParams.set(key, value);
    }
    const qs = cleanParams.toString();
    const safePath = parsed.pathname.slice(0, 200) || "/";
    return qs ? `${safePath}?${qs}` : safePath;
  } catch {
    return undefined;
  }
}

/**
 * Extracts only the referrer's origin + pathname (never query string or tokens).
 */
export function sanitizeReferrerUrl(rawReferrer?: string | null): string | undefined {
  if (!rawReferrer || typeof rawReferrer !== "string") return undefined;
  const trimmed = rawReferrer.trim();
  if (!trimmed) return undefined;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return undefined;
    // Ignore self-referrers from axivontech.in
    if (parsed.hostname.replace(/^www\./, "").toLowerCase() === "axivontech.in") {
      return undefined;
    }
    const safePath = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname.slice(0, 120) : "";
    return `${parsed.origin}${safePath}`.slice(0, 180);
  } catch {
    return undefined;
  }
}

/**
 * Extracts allowlisted attribution parameters from a URL search string.
 */
export function extractAttributionFromSearch(search: string): Partial<Record<AttributionParamKey, string>> {
  const result: Partial<Record<AttributionParamKey, string>> = {};
  if (!search || typeof search !== "string") return result;

  const normalized = search.startsWith("?") ? search.slice(1) : search;
  const params = new URLSearchParams(normalized);

  for (const key of ALLOWED_ATTRIBUTION_KEYS) {
    const val = cleanAttributionValue(params.get(key));
    if (val) {
      result[key] = val;
    }
  }
  return result;
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    try {
      return window.sessionStorage;
    } catch {
      return null;
    }
  }
}

/**
 * Reads previously captured immutable first-touch attribution, or null.
 */
export function readFirstTouchAttribution(storage: StorageLike | null = getDefaultStorage()): FirstTouchAttribution | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return null;

    const clean: FirstTouchAttribution = {};
    for (const key of ALLOWED_ATTRIBUTION_KEYS) {
      const val = cleanAttributionValue(parsed[key]);
      if (val) clean[key] = val;
    }
    if (typeof parsed.landingPage === "string") {
      const lp = sanitizeAttributionPath(parsed.landingPage);
      if (lp) clean.landingPage = lp;
    }
    if (typeof parsed.referrer === "string") {
      const ref = sanitizeReferrerUrl(parsed.referrer) || cleanAttributionValue(parsed.referrer);
      if (ref) clean.referrer = ref;
    }
    if (typeof parsed.capturedAt === "string") {
      clean.capturedAt = parsed.capturedAt.slice(0, 40);
    }

    return Object.keys(clean).length > 0 ? clean : null;
  } catch {
    return null;
  }
}

/**
 * Captures first-touch attribution ONCE when the visitor first arrives.
 * Subsequent page views or secondary UTMs DO NOT overwrite an existing first-touch record.
 */
export function captureFirstTouchAttribution(options?: {
  url?: string;
  referrer?: string;
  storage?: StorageLike | null;
  nowIso?: string;
}): FirstTouchAttribution | null {
  const storage = options?.storage !== undefined ? options.storage : getDefaultStorage();
  const existing = readFirstTouchAttribution(storage);
  if (existing) {
    return existing;
  }

  const currentUrl =
    options?.url ?? (typeof window !== "undefined" ? window.location.href : "");
  const currentReferrer =
    options?.referrer ?? (typeof document !== "undefined" ? document.referrer : "");

  if (!currentUrl) return null;

  let search = "";
  try {
    search = new URL(currentUrl, "https://axivontech.in").search;
  } catch {
    search = "";
  }

  const utms = extractAttributionFromSearch(search);
  const landingPage = sanitizeAttributionPath(currentUrl);
  const referrer = sanitizeReferrerUrl(currentReferrer);

  const captured: FirstTouchAttribution = {
    ...utms,
    ...(landingPage ? { landingPage } : {}),
    ...(referrer ? { referrer } : {}),
    capturedAt: options?.nowIso || new Date().toISOString(),
  };

  if (storage) {
    try {
      storage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(captured));
    } catch {
      // Ignore quota / private browsing storage restrictions
    }
  }

  return captured;
}

/**
 * Merges immutable first-touch attribution with any current-page fallback attribution.
 * Existing first-touch keys are never overwritten by later clicks or params.
 */
export function mergeLeadAttribution(
  firstTouch: FirstTouchAttribution | null,
  fallback?: Partial<FirstTouchAttribution> | null
): FirstTouchAttribution {
  const merged: FirstTouchAttribution = {};

  for (const key of ALLOWED_ATTRIBUTION_KEYS) {
    const val = cleanAttributionValue(firstTouch?.[key]) || cleanAttributionValue(fallback?.[key]);
    if (val) merged[key] = val;
  }

  const landingPage =
    sanitizeAttributionPath(firstTouch?.landingPage) ||
    sanitizeAttributionPath(fallback?.landingPage);
  if (landingPage) merged.landingPage = landingPage;

  const referrer =
    sanitizeReferrerUrl(firstTouch?.referrer) ||
    sanitizeReferrerUrl(fallback?.referrer);
  if (referrer) merged.referrer = referrer;

  if (firstTouch?.capturedAt) {
    merged.capturedAt = firstTouch.capturedAt;
  }

  return merged;
}

/**
 * Formats non-sensitive attribution & consent summary metadata for CRM notes/metadata.
 */
export function formatAttributionSummary(
  attribution: FirstTouchAttribution | null | undefined,
  options: { privacyAcknowledged: boolean; marketingOptIn: boolean; formId?: string }
): string {
  const parts: string[] = [];
  if (options.formId) parts.push(`form=${options.formId}`);
  if (attribution?.utm_source) parts.push(`utm_source=${attribution.utm_source}`);
  if (attribution?.utm_medium) parts.push(`utm_medium=${attribution.utm_medium}`);
  if (attribution?.utm_campaign) parts.push(`utm_campaign=${attribution.utm_campaign}`);
  if (attribution?.utm_term) parts.push(`utm_term=${attribution.utm_term}`);
  if (attribution?.utm_content) parts.push(`utm_content=${attribution.utm_content}`);
  if (attribution?.campaign_key) parts.push(`campaign_key=${attribution.campaign_key}`);
  if (attribution?.landingPage) parts.push(`landing=${attribution.landingPage}`);
  if (attribution?.referrer) parts.push(`referrer=${attribution.referrer}`);
  parts.push(`privacy_ack=${options.privacyAcknowledged ? "true" : "false"}`);
  parts.push(`marketing_opt_in=${options.marketingOptIn ? "true" : "false"}`);
  return parts.join(" | ");
}
