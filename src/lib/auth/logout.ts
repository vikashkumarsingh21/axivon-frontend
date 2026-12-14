"use client";

import { getClientApiUrl, invalidateApiCache } from "@/lib/public-api-cache";

/**
 * Signs out against the backend logout endpoint with credentials,
 * clears client-side session/cache state, and navigates to /login?logout=1.
 */
export async function performClientLogout(redirectTo: string = "/login?logout=1"): Promise<void> {
  try {
    const response = await fetch(getClientApiUrl("/api/v1/auth/logout"), {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
    if (!response.ok) throw new Error("Sign-out unavailable.");
  } catch {
    window.location.assign("/logout?retry=1");
    return;
  }
  invalidateApiCache();
  try {
    sessionStorage.removeItem("axivon_app_prompt_pending");
    sessionStorage.removeItem("axivon_app_prompt_dismissed");
    localStorage.removeItem("axivon_app_prompt_last_date");
  } catch {}
  window.location.assign(redirectTo);
}
