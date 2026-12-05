"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ClientSidebar } from "@/components/client/ClientSidebar";
import { PortalHeader } from "@/components/portal/PortalHeader";
import { PortalAIAssistant } from "@/components/ai/PortalAIAssistant";
import { MobileShell } from "@/components/mobile/MobileShell";
import { useAppMode } from "@/features/app-mode/useAppMode";
import { fetchCachedJson } from "@/lib/public-api-cache";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isActivationPage = pathname?.startsWith("/client/activate");
  const { isAppMode } = useAppMode();
  const [loading, setLoading] = useState(!isActivationPage);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [clientUser, setClientUser] = useState<{ name: string; email: string }>({
    name: "Client Partner",
    email: "",
  });

  useEffect(() => {
    if (isActivationPage) {
      setLoading(false);
      return;
    }
    const fetchMe = async () => {
      try {
        const json = await fetchCachedJson<any>("/api/v1/client/me", {
          ttlMs: 120_000,
          credentials: "include",
        });
        if (json?.data) {
          setClientUser({
            name: json.data.name || "Client Partner",
            email: json.data.email || "",
          });
        }
      } catch (err: any) {
        const msg = err instanceof Error ? err.message : "";
        if (msg.includes("401") || msg.includes("403")) {
          router.push("/login?expired=1");
          return;
        }
        console.error("Error loading client session:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMe();
  }, [pathname, router, isActivationPage]);

  // Activation page renders standalone without portal shell or auth redirect
  if (isActivationPage) {
    return <>{children}</>;
  }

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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0D10] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Dedicated App-Mode Mobile Shell
  if (isAppMode) {
    return (
      <div className="min-h-screen bg-[#121212] text-[#EDEBE6]">
        <MobileShell
          role="CLIENT"
          userName={clientUser.name}
          userEmail={clientUser.email}
        >
          {children}
        </MobileShell>
        <PortalAIAssistant portalRole="CLIENT" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0B0D10] overflow-hidden text-[#F3F5F7]">
      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Responsive Client Sidebar */}
      <ClientSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <PortalHeader
          portalName="Client Workspace"
          roleName="Client"
          userName={clientUser.name}
          userEmail={clientUser.email}
          notificationHref="/client/notifications"
          profileHref="/client/profile"
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          searchPlaceholder="Search projects, deliverables, documents..."
        />
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24">
          <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 min-w-0">
            {children}
          </div>
        </main>
      </div>
      <PortalAIAssistant portalRole="CLIENT" />
    </div>
  );
}
