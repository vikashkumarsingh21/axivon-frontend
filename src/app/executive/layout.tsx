import type { Metadata } from "next";
import { ExecutivePortalClient } from "@/components/portal/ExecutivePortalClient";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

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

export default async function ExecutiveLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const requestHeaders = await headers();
  const userRole = requestHeaders.get("x-user-role");
  if (!userRole || !["ADMIN", "FOUNDER", "CO_FOUNDER"].includes(userRole)) redirect("/login");
  const userName = decodeURIComponent(requestHeaders.get("x-user-name") || "") || "Executive";
  const userEmail = decodeURIComponent(requestHeaders.get("x-user-email") || "");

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
