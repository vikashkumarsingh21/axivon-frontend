import type { Metadata } from "next";
import { AdminPortalClient } from "@/components/admin/AdminPortalClient";
import { cookies } from "next/headers";
import { ShieldAlert } from "lucide-react";
import { verifySessionToken } from "@/lib/auth/session-edge";

export const metadata: Metadata = {
  title: "Admin & CRM Portal — Axivon Technologies",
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

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("axivon_session")?.value;

  let isInactive = false;
  let userName = "Administrator";
  let userRole = "ADMIN";
  let userEmail = "";

  if (sessionCookie) {
    const verified = await verifySessionToken(sessionCookie);
    if (verified) {
      userRole = verified.role || "ADMIN";
      if (verified.userName) userName = verified.userName;
      if (verified.userEmail) userEmail = verified.userEmail;
      if (verified.userStatus === "INACTIVE") isInactive = true;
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
            Your account is currently disabled or pending authorization. Please contact the platform executive administrator.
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
    <AdminPortalClient
      userName={userName}
      userRole={userRole}
      userEmail={userEmail}
    >
      {children}
    </AdminPortalClient>
  );
}
