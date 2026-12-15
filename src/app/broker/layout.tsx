"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { BrokerPortalSidebar } from "@/components/broker/BrokerPortalSidebar";
import { BrokerPortalHeader } from "@/components/broker/BrokerPortalHeader";
import { BrokerMobileBottomNav } from "@/components/broker/BrokerMobileBottomNav";
import { PortalAIAssistant } from "@/components/ai/PortalAIAssistant";
import { MobileShell } from "@/components/mobile/MobileShell";
import { useAppMode } from "@/features/app-mode/useAppMode";
import { getClientApiUrl } from "@/lib/public-api-cache";
import {
  PartnerOnboardingGate,
  type OnboardingStatusData,
} from "@/components/broker/PartnerOnboardingGate";

interface BrokerProfileState {
  name: string;
  email: string;
  partnerId?: string;
  referralCode?: string;
  onboardingCompleted?: boolean;
}

export default function BrokerLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAppMode } = useAppMode();
  const [isChecking, setIsChecking] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [pendingActionsCount, setPendingActionsCount] = useState(0);
  const [onboardingGate, setOnboardingGate] =
    useState<OnboardingStatusData | null>(null);
  const [brokerInfo, setBrokerInfo] = useState<BrokerProfileState>({
    name: "Partner",
    email: "",
  });

  const checkProfile = useCallback(async () => {
    try {
      const statusRes = await fetch(getClientApiUrl("/api/v1/broker/onboarding/status"), {
        credentials: "include", cache: "no-store",
      });
      if (statusRes.status === 401) {
        setOnboardingGate(null);
        router.replace("/login?expired=1");
        return;
      }
      if (!statusRes.ok) throw new Error("Could not load partner status.");
      const { data: gate } = await statusRes.json();
      if (!gate?.currentStep) throw new Error("Partner status unavailable.");
      setOnboardingGate(gate);
      if (gate.currentStep !== "COMPLETED") return;
      const response = await fetch(getClientApiUrl("/api/v1/broker/profile"), {
        credentials: "include", cache: "no-store",
      });
      if (!response.ok) throw new Error("Could not load partner profile.");
      const profile = (await response.json())?.data?.profile;
      const brokerProfile = profile?.brokerProfile;
      const referralCode = brokerProfile?.referralCode;
      const isCompleted = profile?.onboarding?.isCompleted;

      setBrokerInfo({
        name: profile?.name || "Partner",
        email: profile?.email || "",
        partnerId: brokerProfile?.partnerId,
        referralCode,
        onboardingCompleted: isCompleted,
      });

      if (profile?.onboarding?.checklist) {
        const checklist = profile.onboarding.checklist;
        const uncompleted = Object.values(checklist).filter((v) => !v).length;
        setPendingActionsCount(uncompleted);
      }

      if (isCompleted && pathname === "/broker/onboarding") {
        router.replace("/broker/dashboard");
        return;
      }
    } catch {
      setOnboardingGate(null);
    } finally {
      setIsChecking(false);
    }
  }, [pathname, router]);

  useEffect(() => {
    checkProfile();
  }, [checkProfile]);

  if (isChecking || !onboardingGate) {
    return (
      <div className="min-h-screen grid place-content-center gap-4 bg-stone-50 text-stone-900">
        <h1 className="sr-only">Partner Portal</h1>
        <p role="status">{isChecking ? "Checking partner account…" : "Your partner status could not be loaded."}</p>
        {!isChecking && <button type="button" onClick={() => { setIsChecking(true); void checkProfile(); }}>Retry</button>}
      </div>
    );
  }

  // Strict non-skippable 3-step onboarding gate + Step 4 confirmation popup
  if (onboardingGate && onboardingGate.currentStep !== "COMPLETED") {
    return (
      <PartnerOnboardingGate status={onboardingGate} onUpdated={checkProfile} />
    );
  }

  // Full-width view for onboarding flow
  if (pathname === "/broker/onboarding") {
    return (
      <div className="min-h-screen bg-[#0A0B0D] text-[#E6E8EB]">
        {children}
      </div>
    );
  }

  // Dedicated App-Mode Mobile Shell
  if (isAppMode) {
    return (
      <div className="min-h-screen bg-[#121212] text-[#EDEBE6]">
        <MobileShell
          role="BROKER"
          userName={brokerInfo.name}
          userEmail={brokerInfo.email}
          unreadCount={pendingActionsCount}
        >
          {children}
        </MobileShell>
        <PortalAIAssistant portalRole="BROKER" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0A0B0D] overflow-hidden text-[#E6E8EB] font-sans antialiased">
      {/* Redesigned Grouped Collapsible Sidebar */}
      <BrokerPortalSidebar
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
        pendingActionsCount={pendingActionsCount}
      />

      {/* Main Column */}
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        {/* Redesigned Header */}
        <BrokerPortalHeader
          onToggleMobileMenu={() => setMobileSidebarOpen((prev) => !prev)}
          brokerName={brokerInfo.name}
          brokerEmail={brokerInfo.email}
          partnerId={brokerInfo.partnerId}
          referralCode={brokerInfo.referralCode}
        />

        {/* Content Viewport with mobile bottom bar offset */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8 pb-24 lg:pb-8">
          <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
            {children}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation (lg:hidden) */}
      <BrokerMobileBottomNav onOpenMenu={() => setMobileSidebarOpen(true)} />

      {/* AI Assistant Widget Placement */}
      <PortalAIAssistant portalRole="BROKER" />
    </div>
  );
}
