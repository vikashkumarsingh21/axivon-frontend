import type { Metadata } from "next";
import { EmployeePortalClient } from "@/components/employee/EmployeePortalClient";
import { cookies } from "next/headers";
import { getBackendBaseUrl } from "@/lib/api-url";

export const metadata: Metadata = {
  title: "Employee Portal",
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

export default async function EmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let isInactive = false;
  let isInternshipCompleted = false;

  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("axivon_session")?.value;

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
            if (data.user.status === "INACTIVE" || data.user.status === "SUSPENDED") {
              isInactive = true;
            }
            if (data.user.status === "COMPLETED" || data.user.internshipCompleted) {
              isInternshipCompleted = true;
            }
          }
        }
      } catch {
        // Defensive catch
      }
    }
  } catch (error) {
    console.warn("[EmployeeLayout Warning]:", error);
  }

  if (isInactive) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#09090B] text-[#F4F4F5] p-6 text-center">
        <div className="max-w-md space-y-6 bg-[#111215] border border-white/[0.07] rounded-2xl p-8">
          <div className="w-16 h-16 bg-[#18191D] border border-white/[0.1] rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">⚠️</span>
          </div>
          <h2 className="text-xl font-medium tracking-tight">Account Inactive</h2>
          <p className="text-sm text-[#A1A1AA] leading-relaxed">
            Your workforce account has been marked as inactive or suspended. Please contact Human Resources or your Department Lead for reactivation.
          </p>
          <a
            href="/login"
            className="inline-block px-5 py-2.5 bg-[#18191D] hover:bg-[#202227] text-sm text-[#F4F4F5] rounded-xl border border-white/[0.1] transition-colors"
          >
            Return to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <EmployeePortalClient initialInternshipCompleted={isInternshipCompleted}>
      {children}
    </EmployeePortalClient>
  );
}
