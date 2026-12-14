"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getClientApiUrl, invalidateApiCache } from "@/lib/public-api-cache";

export default function LogoutPage() {
  const [failed, setFailed] = useState(false);
  const logout = useCallback(async () => {
    setFailed(false);
    try {
      const response = await fetch(getClientApiUrl("/api/v1/auth/logout"), {
        method: "POST", credentials: "include", headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Sign-out unavailable");
      invalidateApiCache();
      window.location.replace("/login?logout=1");
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => { void logout(); }, [logout]);
  return (
    <main className="min-h-screen grid place-content-center gap-4 bg-stone-50 text-stone-900">
      <h1 className="text-2xl" role="status">{failed ? "Sign-out could not be confirmed" : "Signing out…"}</h1>
      {failed && <><button type="button" onClick={() => void logout()}>Retry sign-out</button><Link href="/dashboard">Return to dashboard</Link></>}
    </main>
  );
}
