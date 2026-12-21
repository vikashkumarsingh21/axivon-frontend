import { getBackendBaseUrl } from "@/lib/api-url";

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry<unknown>>();
const inFlightRequests = new Map<string, Promise<unknown>>();

const DIRECT_BACKEND_HOSTS = new Set([
  "axivontech.in",
  "www.axivontech.in",
  "intern.axivontech.in",
  "employee.axivontech.in",
]);

/**
 * Resolves the API URL for client-side fetches:
 * - On axivontech.in / www.axivontech.in, targets the backend origin directly
 *   (https://api.axivontech.in/api/v1/...) so requests bypass the frontend Worker.
 * - On localhost / 127.0.0.1 and preview hosts (*.workers.dev), uses relative paths
 *   so Next.js rewrites proxy them same-origin (preserving cookies and avoiding CORS issues).
 */
export function getClientApiUrl(path: string): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname.toLowerCase();
    if (DIRECT_BACKEND_HOSTS.has(hostname)) {
      return `${getBackendBaseUrl()}${cleanPath}`;
    }
    return cleanPath;
  }
  return `${getBackendBaseUrl()}${cleanPath}`;
}

export interface FetchCachedJsonOptions {
  ttlMs?: number;
  timeoutMs?: number;
  credentials?: RequestCredentials;
  headers?: Record<string, string>;
}

/**
 * Deduplicates concurrent in-flight GET requests and caches successful JSON responses
 * in memory for `ttlMs` milliseconds to prevent StrictMode/re-render request storms.
 */
export async function fetchCachedJson<T = unknown>(
  pathOrUrl: string,
  options: FetchCachedJsonOptions = {}
): Promise<T> {
  const { ttlMs = 120_000, timeoutMs = 8_000, credentials, headers } = options;
  const resolvedUrl = pathOrUrl.startsWith("http")
    ? pathOrUrl
    : getClientApiUrl(pathOrUrl);

  const now = Date.now();
  const cached = responseCache.get(resolvedUrl);
  if (cached && cached.expiresAt > now) {
    return cached.data as T;
  }

  const existingInFlight = inFlightRequests.get(resolvedUrl);
  if (existingInFlight) {
    return existingInFlight as Promise<T>;
  }

  const promise = Promise.resolve().then(async (): Promise<T> => {
    const signal =
      typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
        ? AbortSignal.timeout(timeoutMs)
        : undefined;
    const res = await fetch(resolvedUrl, {
      ...(credentials ? { credentials, cache: "no-store" as RequestCache } : {}),
      ...(headers ? { headers } : {}),
      ...(signal ? { signal } : {}),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as T;
    if (ttlMs > 0 && inFlightRequests.get(resolvedUrl) === promise) {
      responseCache.set(resolvedUrl, {
        data,
        expiresAt: Date.now() + ttlMs,
      });
    }
    return data;
  }).finally(() => {
    if (inFlightRequests.get(resolvedUrl) === promise) inFlightRequests.delete(resolvedUrl);
  });

  inFlightRequests.set(resolvedUrl, promise);
  return promise;
}

/**
 * Clears cached client responses matching an optional URL/path substring.
 */
export function invalidateApiCache(pathOrPrefix?: string): void {
  if (!pathOrPrefix) {
    inFlightRequests.clear();
    responseCache.clear();
    return;
  }
  for (const key of inFlightRequests.keys()) {
    if (key.includes(pathOrPrefix)) inFlightRequests.delete(key);
  }
  for (const key of responseCache.keys()) {
    if (key.includes(pathOrPrefix)) {
      responseCache.delete(key);
    }
  }
}

/**
 * Shared deduplicated session lookup with short 60s TTL so concurrent mount-time
 * checks (layouts, widgets, profile) never trigger duplicate `/auth/session` requests.
 */
export function fetchSessionCached<T = any>(ttlMs = 60_000): Promise<T> {
  return fetchCachedJson<T>("/api/v1/auth/session", {
    ttlMs,
    credentials: "include",
    headers: { Accept: "application/json" },
  });
}

/**
 * Executes a mutating API call (POST/PATCH/PUT/DELETE) and automatically invalidates
 * matching cached GET entries on success.
 */
export async function mutateApiJson<T = any>(
  pathOrUrl: string,
  init: RequestInit,
  invalidatePrefixes?: string[]
): Promise<T> {
  const resolvedUrl = pathOrUrl.startsWith("http")
    ? pathOrUrl
    : getClientApiUrl(pathOrUrl);

  const res = await fetch(resolvedUrl, {
    credentials: "include",
    ...init,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.message || json?.error || `HTTP ${res.status}`);
  }

  if (invalidatePrefixes && invalidatePrefixes.length > 0) {
    for (const prefix of invalidatePrefixes) {
      invalidateApiCache(prefix);
    }
  } else {
    const baseSegment = pathOrUrl.split("?")[0].split("/").slice(0, 4).join("/");
    if (baseSegment) invalidateApiCache(baseSegment);
  }

  return json as T;
}
