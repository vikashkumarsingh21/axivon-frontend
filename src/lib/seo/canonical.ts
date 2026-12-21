import { COMPANY } from "@/lib/company";

export const CANONICAL_ORIGIN = COMPANY.canonicalUrl.replace(/\/+$/, "");

const TRACKING_PARAM_PREFIXES = ["utm_"];
const TRACKING_PARAM_EXACT = new Set([
  "fbclid",
  "gclid",
  "dclid",
  "gbraid",
  "wbraid",
  "msclkid",
  "igshid",
  "mc_cid",
  "mc_eid",
  "yclid",
  "ttclid",
  "twclid",
  "li_fat_id",
  "_hsenc",
  "_hsmi",
  "ref_src",
]);

export function isTrackingQueryParam(paramName: string): boolean {
  const lower = paramName.trim().toLowerCase();
  return (
    TRACKING_PARAM_EXACT.has(lower) ||
    TRACKING_PARAM_PREFIXES.some((prefix) => lower.startsWith(prefix))
  );
}

export function stripTrackingParams(
  searchParams?:
    | URLSearchParams
    | string
    | Record<string, string | string[] | undefined>
    | null
): URLSearchParams {
  const cleaned = new URLSearchParams();
  if (!searchParams) return cleaned;

  if (typeof searchParams === "string") {
    const raw = searchParams.startsWith("?") ? searchParams.slice(1) : searchParams;
    const parsed = new URLSearchParams(raw);
    for (const [k, v] of parsed.entries()) {
      if (!isTrackingQueryParam(k)) cleaned.append(k, v);
    }
    return cleaned;
  }

  if (searchParams instanceof URLSearchParams) {
    for (const [k, v] of searchParams.entries()) {
      if (!isTrackingQueryParam(k)) cleaned.append(k, v);
    }
    return cleaned;
  }

  for (const [k, v] of Object.entries(searchParams)) {
    if (isTrackingQueryParam(k) || v === undefined) continue;
    if (Array.isArray(v)) {
      for (const item of v) {
        if (item !== undefined) cleaned.append(k, item);
      }
    } else {
      cleaned.append(k, v);
    }
  }

  return cleaned;
}

export interface BuildCanonicalOptions {
  searchParams?:
    | URLSearchParams
    | string
    | Record<string, string | string[] | undefined>
    | null;
  allowQueryKeys?: readonly string[];
}

/**
 * Normalizes any route path or URL onto the canonical https://axivontech.in host,
 * strips tracking query parameters (utm_*, fbclid, gclid, etc.), and by default
 * drops non-canonical query strings so filtered/campaign views consolidate cleanly.
 */
export function buildCanonicalUrl(
  pathOrUrl: string,
  options?: BuildCanonicalOptions
): string {
  const trimmed = (pathOrUrl || "/").trim();
  const base = new URL(CANONICAL_ORIGIN);

  let parsed: URL;
  try {
    parsed = new URL(trimmed, base);
  } catch {
    return CANONICAL_ORIGIN;
  }

  const merged = stripTrackingParams(parsed.searchParams);
  if (options?.searchParams) {
    const extra = stripTrackingParams(options.searchParams);
    for (const [k, v] of extra.entries()) {
      merged.append(k, v);
    }
  }

  const finalParams = new URLSearchParams();
  if (options?.allowQueryKeys && options.allowQueryKeys.length > 0) {
    const allowSet = new Set(options.allowQueryKeys);
    for (const [k, v] of merged.entries()) {
      if (allowSet.has(k) && v.trim() !== "") {
        finalParams.append(k, v);
      }
    }
  }

  let normalizedPath = parsed.pathname.replace(/\/+/g, "/");
  if (normalizedPath.length > 1) {
    normalizedPath = normalizedPath.replace(/\/+$/, "");
  }

  const queryString = finalParams.toString();
  const pathPart = normalizedPath === "/" ? "" : normalizedPath;
  return `${CANONICAL_ORIGIN}${pathPart}${queryString ? `?${queryString}` : ""}`;
}

export function shouldRedirectToCanonicalHost(hostname?: string | null): boolean {
  const clean = String(hostname || "").split(":")[0].trim().toLowerCase();
  return clean === "www.axivontech.in";
}
