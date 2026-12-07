"use client";

import { getClientApiUrl, invalidateApiCache } from "@/lib/public-api-cache";

/**
 * Signs out against the backend logout endpoint with credentials,
 * clears client-side session/cache state, and navigates to /login?logout=1.
 */
export async function performClientLogout(redirectTo: string = "/login?logout=1"): Promise<void> {
  try {
    await fetch(getClientApiUrl("/api/v1/auth/logout"), {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
  } catch {
    // Proceed with client cleanup and redirect even if network request fails
  } finally {
    invalidateApiCache("/api/v1/auth/session");
    if (typeof document !== "undefined") {
      document.cookie =
        "axivon_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
      try {
        sessionStorage.removeItem("axivon_app_prompt_pending");
        sessionStorage.removeItem("axivon_app_prompt_dismissed");
        localStorage.removeItem("axivon_app_prompt_last_date");
      } catch {}
    }
    if (typeof window !== "undefined") {
      window.location.assign(redirectTo);
    }
  }
}
