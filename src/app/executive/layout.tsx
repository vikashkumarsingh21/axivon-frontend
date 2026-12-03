import type { Metadata } from "next";
import { ExecutivePortalClient } from "@/components/portal/ExecutivePortalClient";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { ShieldAlert } from "lucide-react";
import { getBackendBaseUrl } from "@/lib/api-url";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Executive & Founder Portal — Axivon Technologies",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

function getSecretKey(): Uint8Array | null {
  const configured = process.env.SESSION_SECRET?.trim() || "";
  if (configured.length >= 32) {
    return new TextEncoder().encode(configured);
  }
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  const devSecret =
    env.SESSION_SECRET && env.SESSION_SECRET.length >= 32
      ? env.SESSION_SECRET
      : "development_session_secret_at_least_32_chars_long_placeholder";
  return new TextEncoder().encode(devSecret);
}

export default async function ExecutiveLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("axivon_session")?.value;

  let isInactive = false;
  let userName = "Executive";
  let userRole = "FOUNDER";
  let userEmail = "";

  if (sessionCookie) {
    try {
      const backendUrl = getBackendBaseUrl();
      const res = await fetch(`${backendUrl}/api/v1/auth/session`, { credentials: "include",
        headers: {
          Cookie: `axivon_session=${sessionCookie}`,
          Authorization: `Bearer ${sessionCookie}`,
        },
        cache: "no-store",
      }).catch(() => null);

      if (res && res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          userName = data.user.name || "Executive";
          userEmail = data.user.email || "";
          userRole = data.user.role || "FOUNDER";
          if (data.user.status === "INACTIVE") {
            isInactive = true;
          }
        }
      } else {
        const key = getSecretKey();
        if (key) {
          const { payload } = await jwtVerify(sessionCookie, key, {
            algorithms: ["HS256"],
          }).catch(() => ({ payload: {} as any }));
          if (payload.role) userRole = payload.role;
        }
      }
    } catch {
      // Ignore
    }
  }

  if (isInactive) {
    return (
      <div className="min-h-screen bg-[#07090E] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white/[0.02] border border-red-500/30 rounded-2xl p-8 text-center backdrop-blur-xl">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Account Inactive</h2>
          <p className="text-sm text-neutral-400 mb-6">
            Your executive account is disabled or pending platform setup. Please consult system security governance.
          </p>
          <a
            href="/login"
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] transition-colors"
          >
            Return to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <ExecutivePortalClient
      userName={userName}
      userRole={userRole}
      userEmail={userEmail}
    >
      {children}
    </ExecutivePortalClient>
  );
}
