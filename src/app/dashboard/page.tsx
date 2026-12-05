import type { Metadata } from "next";
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import { resolveRoleDashboardUrl } from "@/lib/auth/roles";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function DashboardRedirectPage() {
  const headerStore = await headers();
  const roleFromMiddleware = headerStore.get("x-user-role");

  if (roleFromMiddleware) {
    redirect(resolveRoleDashboardUrl(roleFromMiddleware));
  }

  const cookieStore = await cookies();
  const hasSession = Boolean(cookieStore.get("axivon_session")?.value);
  if (!hasSession) {
    redirect("/login?session_missing=1");
  }

  redirect("/employee/dashboard");
}
