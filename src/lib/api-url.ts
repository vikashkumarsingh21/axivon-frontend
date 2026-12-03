/**
 * Normalizes a backend API URL to its origin (stripping any trailing `/api/v1` or `/`),
 * so callers appending `/api/v1/...` work whether the env var is configured as
 * `https://api.axivontech.in` or `https://api.axivontech.in/api/v1`.
 */
export function normalizeBackendOrigin(url?: string | null): string {
  const raw = (url || "https://api.axivontech.in").trim();
  if (!raw) return "https://api.axivontech.in";
  return raw.replace(/\/api\/v1\/?$/i, "").replace(/\/+$/, "");
}

/**
 * Resolves the backend API origin from environment variables with production fallback.
 */
export function getBackendBaseUrl(): string {
  const defaultOrigin =
    process.env.NODE_ENV === "development"
      ? "http://127.0.0.1:8787"
      : "https://api.axivontech.in";

  return normalizeBackendOrigin(
    process.env.NEXT_PUBLIC_API_BASE_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      defaultOrigin
  );
}
