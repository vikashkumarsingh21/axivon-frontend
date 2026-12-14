import type { Metadata } from "next";
import { AdminPortalClient } from "@/components/admin/AdminPortalClient";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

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
  const requestHeaders = await headers();
  const userRole = requestHeaders.get("x-user-role");
  if (!userRole || !["ADMIN", "FOUNDER", "CO_FOUNDER"].includes(userRole)) redirect("/login");
  const userName = decodeURIComponent(requestHeaders.get("x-user-name") || "") || "Administrator";
  const userEmail = decodeURIComponent(requestHeaders.get("x-user-email") || "");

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
