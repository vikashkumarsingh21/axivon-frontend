import { APP_URLS } from "@/config/app";

/**
 * Normalizes a backend API URL to its origin (stripping any trailing `/api/v1` or `/`),
 * so callers appending `/api/v1/...` work whether the env var is configured as
 * `https://api.axivontech.in` or `https://api.axivontech.in/api/v1`.
 */
export function normalizeBackendOrigin(url?: string | null): string {
  const raw = (url || APP_URLS.PROD_BACKEND_ORIGIN).trim();
  if (!raw) return APP_URLS.PROD_BACKEND_ORIGIN;
  return raw.replace(/\/api\/v1\/?$/i, "").replace(/\/+$/, "");
}

/**
 * Resolves the backend API origin from environment variables with production fallback.
 */
export function getBackendBaseUrl(): string {
  const defaultOrigin =
    process.env.NODE_ENV === "development"
      ? APP_URLS.LOCAL_BACKEND_ORIGIN
      : APP_URLS.PROD_BACKEND_ORIGIN;

  return normalizeBackendOrigin(
    process.env.NEXT_PUBLIC_API_BASE_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      defaultOrigin
  );
}
