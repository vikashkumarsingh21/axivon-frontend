"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { usePathname } from "next/navigation";
import { EmployeeSidebar } from "./EmployeeSidebar";
import { PortalHeader, type BreadcrumbItem } from "@/components/portal/PortalHeader";
import { PortalAIAssistant } from "@/components/ai/PortalAIAssistant";
import { MobileShell } from "@/components/mobile/MobileShell";
import { useAppMode } from "@/features/app-mode/useAppMode";
import { useSharedPoller } from "@/features/app-mode";
import { InternshipStatusProvider } from "./InternshipStatusContext";
import { getClientApiUrl } from "@/lib/public-api-cache";
import { Lock } from "lucide-react";

interface EmployeePortalClientProps {
  children: React.ReactNode;
  initialInternshipCompleted?: boolean;
}

const EMPLOYEE_ROUTE_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  chat: "Team Chat",
  attendance: "Attendance",
  tasks: "Tasks",
  "work-reports": "Work Reports",
  projects: "Projects",
  "project-library": "Project Library",
  calendar: "Calendar",
  leave: "Leave Management",
  announcements: "Announcements",
  documents: "Documents",
  certificates: "Certificates",
  notifications: "Notifications",
  profile: "Profile",
  onboarding: "Onboarding",
  support: "Help & Support",
  settings: "Settings",
};

export function EmployeePortalClient({
  children,
  initialInternshipCompleted = false,
}: EmployeePortalClientProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAppMode } = useAppMode();
  const [userName, setUserName] = useState("Employee");
  const [userEmail, setUserEmail] = useState("");
  const [isInternshipCompleted, setIsInternshipCompleted] = useState(initialInternshipCompleted);
  const [unread, setUnread] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    fetch(getClientApiUrl("/api/v1/employee/me"), { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.user?.name) setUserName(data.user.name);
        if (data?.user?.email) setUserEmail(data.user.email);
        if (data?.user?.status === "COMPLETED" || data?.user?.internshipCompleted) {
          setIsInternshipCompleted(true);
        } else if (data?.user?.status === "ACTIVE") {
          setIsInternshipCompleted(false);
        }
      })
      .catch(() => {});
  }, []);

  const fetchMobileUnread = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/employee/notifications?unreadOnly=true", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        if (data?.total !== undefined) setUnread(data.total);
      }
    } catch {}
  }, []);

  // Shared Poller on focus + mount
  useSharedPoller({
    onPoll: fetchMobileUnread,
    baseIntervalMs: 60000,
  });

  // Breadcrumbs calculation
  const breadcrumbs = useMemo<BreadcrumbItem[]>(() => {
    if (!pathname || pathname === "/employee" || pathname === "/employee/dashboard") {
      return [{ label: "Dashboard" }];
    }
    const rawSegments = pathname
      .replace(/^\/employee\/?/, "")
      .split("/")
      .filter(Boolean);

    const visibleCrumbs = rawSegments.map((seg, idx) => ({
      label: EMPLOYEE_ROUTE_LABELS[seg] || (seg ? seg[0].toUpperCase() + seg.slice(1).replace(/-/g, " ") : ""),
      fullHref: `/employee/${rawSegments.slice(0, idx + 1).join("/")}`,
    }));

    if (visibleCrumbs.length === 0) {
      return [{ label: "Dashboard" }];
    }
    return visibleCrumbs.map((item, idx) => ({
      label: item.label,
      href: idx < visibleCrumbs.length - 1 ? item.fullHref : undefined,
    }));
  }, [pathname]);

  // Close sidebar on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const completionBanner = isInternshipCompleted ? (
    <div
      role="status"
      aria-live="polite"
      className="mb-5 rounded-xl border border-amber-500/25 bg-[#141518] px-4 py-3.5 text-[#F4F4F5]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/25 bg-[#1B1914] text-amber-300">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-medium text-[#F4F4F5]">
              Your internship is completed
            </p>
            <p className="text-xs text-[#A1A1AA] mt-0.5 leading-relaxed">
              Your portal is in read-only mode. You can view your past attendance, work reports, tasks, and certificates, while creating, editing, or submitting records is disabled.
            </p>
          </div>
        </div>
        <span className="self-start sm:self-center shrink-0 rounded-md border border-amber-500/25 bg-[#1B1914] px-2.5 py-1 text-[11px] font-medium text-amber-300">
          Read-Only Access
        </span>
      </div>
    </div>
  ) : null;

  // App-Mode dedicated Mobile Shell
  if (isAppMode) {
    return (
      <InternshipStatusProvider isInternshipCompleted={isInternshipCompleted}>
        <div className="min-h-screen bg-[#09090B] text-[#F4F4F5]">
          <MobileShell
            role="EMPLOYEE"
            userName={userName}
            userEmail={userEmail}
            unreadCount={unread}
          >
            {completionBanner}
            {children}
          </MobileShell>
          <PortalAIAssistant portalRole="EMPLOYEE" />
        </div>
      </InternshipStatusProvider>
    );
  }

  // Desktop / Standard Browser layout: Architectural Matte Obsidian
  return (
    <InternshipStatusProvider isInternshipCompleted={isInternshipCompleted}>
      <div className="flex h-screen overflow-hidden bg-[#09090B] text-[#F4F4F5] antialiased">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <EmployeeSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <PortalHeader
          portalName="Axivon"
          roleName="Employee"
          portalHomeHref="/employee/dashboard"
          userName={userName}
          userEmail={userEmail}
          notificationHref="/employee/notifications"
          unreadNotificationsCount={unread}
          profileHref="/employee/profile"
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          searchPlaceholder="Search tasks, documents, projects..."
          breadcrumbs={breadcrumbs}
          variant="matte"
        />
        <main
          className={`flex-1 bg-[#09090B] min-w-0 ${
            pathname?.includes("/chat")
              ? "overflow-hidden px-4 sm:px-6 lg:px-8 py-3 flex flex-col"
              : "overflow-y-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24"
          }`}
        >
          <div
            className={`max-w-7xl mx-auto min-w-0 w-full ${
              pathname?.includes("/chat")
                ? "flex-1 flex flex-col min-h-0"
                : "space-y-6 sm:space-y-8"
            }`}
          >
            {completionBanner}
            {children}
          </div>
        </main>
      </div>
      <PortalAIAssistant portalRole="EMPLOYEE" />
    </div>
    </InternshipStatusProvider>
  );
}
