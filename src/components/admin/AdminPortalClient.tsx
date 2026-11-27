"use client";

import { useState, useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";
import { AdminSidebar } from "./AdminSidebar";
import { PortalHeader, type BreadcrumbItem } from "@/components/portal/PortalHeader";
import { PortalAIAssistant } from "@/components/ai/PortalAIAssistant";
import { MobileShell } from "@/components/mobile/MobileShell";
import { useAppMode } from "@/features/app-mode/useAppMode";

interface AdminPortalClientProps {
  userName: string;
  userRole: string;
  userEmail?: string;
  children: React.ReactNode;
}

const ROUTE_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  chat: "Team Chat",
  analytics: "Analytics & Reports",
  reports: "Analytics & Reports",
  leads: "All Leads",
  "general-leads": "General Leads",
  pipeline: "Pipeline",
  proposals: "Proposals",
  "follow-ups": "Follow-ups",
  clients: "All Clients",
  projects: "All Projects",
  "project-library": "Project Library",
  partners: "Partner Directory",
  "partner-projects": "Partner Projects",
  brokers: "Brokers",
  "business-partners": "Business Partners",
  applications: "Applications",
  commissions: "Commissions",
  support: "Partner Support",
  payments: "Payments & Invoices",
  payment: "Payment Settings",
  employees: "Employees",
  departments: "Departments",
  tasks: "Tasks",
  attendance: "Attendance",
  leave: "Leave",
  "work-reports": "Work Reports",
  calendar: "Calendar",
  certificates: "Certificates",
  content: "Website CMS",
  blog: "Blog CMS",
  affiliates: "Affiliates",
  careers: "Careers",
  reviews: "Reviews",
  documents: "Documents",
  announcements: "Announcements",
  activity: "Audit Logs",
  settings: "Settings",
  notifications: "Notifications",
  "privileged-accounts": "Privileged Accounts",
  app: "App Settings",
  ai: "AI Assistant",
  knowledge: "Knowledge Base",
  automations: "Automations",
};

function formatRoleLabel(role: string): string {
  const upper = role.toUpperCase();
  if (upper === "ADMIN") return "Admin";
  if (upper === "FOUNDER") return "Founder";
  if (upper === "CO_FOUNDER") return "Co-Founder";
  return role
    .toLowerCase()
    .split(/[_\s]+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

function formatSegment(segment: string): string {
  if (ROUTE_LABELS[segment]) return ROUTE_LABELS[segment];
  if (/^[a-z0-9]{16,}$/i.test(segment) || /^[0-9a-f-]{20,}$/i.test(segment)) {
    return "Details";
  }
  return segment
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}

export function AdminPortalClient({
  userName,
  userRole,
  userEmail,
  children,
}: AdminPortalClientProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAppMode } = useAppMode();
  const pathname = usePathname();

  const roleLabel = useMemo(() => formatRoleLabel(userRole), [userRole]);

  const breadcrumbs = useMemo<BreadcrumbItem[]>(() => {
    if (!pathname || pathname === "/admin" || pathname === "/admin/dashboard") {
      return [{ label: "Dashboard" }];
    }
    const rawSegments = pathname
      .replace(/^\/admin\/?/, "")
      .split("/")
      .filter(Boolean);

    const visibleCrumbs = rawSegments
      .map((seg, idx) => ({
        seg,
        label: formatSegment(seg),
        fullHref: `/admin/${rawSegments.slice(0, idx + 1).join("/")}`,
      }))
      .filter((item) => item.seg !== "crm" && item.seg !== "business-partners");

    if (visibleCrumbs.length === 0) {
      return [{ label: "Dashboard" }];
    }
    return visibleCrumbs.map((item, idx) => ({
      label: item.label,
      href: idx < visibleCrumbs.length - 1 ? item.fullHref : undefined,
    }));
  }, [pathname]);

  // Close sidebar on desktop resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Dedicated App-Mode Mobile Shell
  if (isAppMode) {
    return (
      <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] admin-matte-theme">
        <MobileShell
          role="ADMIN"
          userName={userName}
          userEmail={userEmail}
        >
          {children}
        </MobileShell>
        <PortalAIAssistant portalRole="ADMIN" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#09090B] text-[#F4F4F5] admin-matte-theme">
      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Responsive Matte Admin Sidebar */}
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <PortalHeader
          portalName="Axivon"
          roleName={roleLabel}
          userName={userName}
          userEmail={userEmail}
          notificationHref="/admin/notifications"
          profileHref="/admin/settings"
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          searchPlaceholder="Search leads, employees, settings..."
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
            {children}
          </div>
        </main>
      </div>
      <PortalAIAssistant portalRole="ADMIN" />
    </div>
  );
}
