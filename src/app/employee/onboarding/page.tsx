"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as m from "framer-motion/m";
import { PageHeader } from "@/components/employee/PageHeader";
import { EpButton } from "@/components/employee/EpButton";
import { StatusBadge } from "@/components/employee/StatusBadge";
import { SkeletonCard } from "@/components/employee/SkeletonCard";
import { RequiredProfileOnboardingCard } from "@/components/onboarding/RequiredProfileOnboardingCard";
import { getClientApiUrl } from "@/lib/public-api-cache";
import {
  CheckCircle2,
  ArrowRight,
  Sparkles,
  BookOpen,
  Calendar,
  UserCheck,
  Shield,
  HelpCircle,
} from "lucide-react";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  href: string;
  actionLabel: string;
}

interface OnboardingData {
  user: {
    name: string;
    email: string;
    employeeId: string;
    department: string;
    designation: string;
    joiningDate?: string;
  };
  steps: OnboardingStep[];
  totalSteps: number;
  completedSteps: number;
  progressPercent: number;
}

export default function OnboardingPage() {
  const [data, setData] = useState<OnboardingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadOnboarding = () => {
    setLoadError(null);
    fetch(getClientApiUrl("/api/v1/employee/onboarding"), { credentials: "include" })
      .then(async (res) => {
        const resData = await res.json().catch(() => null);
        if (!res.ok || !resData?.success) {
          throw new Error(resData?.message || "Failed to load onboarding status.");
        }
        setData(resData);
      })
      .catch((err: unknown) => {
        setLoadError(err instanceof Error ? err.message : "Failed to load onboarding status.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOnboarding();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 max-w-5xl pb-24">
        <SkeletonCard />
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  const progress = data?.progressPercent || 0;

  return (
    <m.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-8 max-w-5xl pb-24"
    >
      {/* Page Header */}
      <PageHeader
        title="Employee Onboarding Portal"
        subtitle="Complete your workspace checklist, update credentials, and get started at Axivon Technologies."
        icon={UserCheck}
      />

      {loadError && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center justify-between gap-3">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              loadOnboarding();
            }}
            className="px-3 py-1 rounded-lg bg-[#18191D] border border-white/10 text-white font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="p-6 sm:p-8 bg-[#111215] border border-white/[0.07] rounded-xl relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#34D399]/10 text-[#34D399] border border-[#34D399]/30 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Onboarding Checklist</span>
            </span>
            <span className="text-xs text-[#71717A]">
              Employee ID:{" "}
              <strong className="text-[#F4F4F5] font-mono">{data?.user.employeeId}</strong>
            </span>
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#F4F4F5] tracking-tight">
              Welcome to Axivon Technologies, {data?.user.name}!
            </h2>
            <p className="text-xs sm:text-sm text-[#71717A] mt-1 max-w-2xl leading-relaxed">
              We are thrilled to have you join our team. Complete the steps below to ensure your
              workspace credentials, profiles, and attendance sync are fully operational.
            </p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2 pt-2 max-w-xl">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[#F4F4F5]">Onboarding Completion</span>
              <span className="text-[#34D399] font-bold">{progress}%</span>
            </div>
            <div className="w-full h-2.5 bg-[#0E0F12] border border-white/[0.07] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#34D399] rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-[11px] text-[#71717A]">
              {data?.completedSteps ?? 0} of {data?.totalSteps ?? 0} milestones achieved
            </p>
          </div>
        </div>
      </div>

      {/* Mandatory Onboarding Profile Form (S1_PROFILE_PENDING -> COMPLETED) */}
      <RequiredProfileOnboardingCard
        roleHint="EMPLOYEE"
        onCompleted={() => {
          loadOnboarding();
        }}
      />

      {/* Checklist Grid */}
      <div className="space-y-4">
        <h3 className="text-base font-semibold text-[#F4F4F5] flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-[#34D399]" />
          <span>Onboarding Action Items</span>
        </h3>

        <div className="grid gap-3.5">
          {(data?.steps || []).map((step, idx) => (
            <div
              key={step.id}
              className={`p-4 sm:p-5 rounded-xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                step.isCompleted
                  ? "bg-[#111215] border-white/[0.07]"
                  : "bg-[#18191D] border-[#34D399]/40 shadow-xs"
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div className="mt-0.5 shrink-0">
                  {step.isCompleted ? (
                    <div className="w-7 h-7 rounded-full bg-[#34D399]/10 border border-[#34D399]/25 flex items-center justify-center text-[#34D399]">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[#0E0F12] border border-white/[0.07] flex items-center justify-center text-[#71717A] font-semibold text-xs">
                      {idx + 1}
                    </div>
                  )}
                </div>

                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h4
                      className={`text-sm sm:text-base font-medium ${
                        step.isCompleted ? "text-[#F4F4F5]" : "text-[#F4F4F5] font-semibold"
                      }`}
                    >
                      {step.title}
                    </h4>
                    {step.isCompleted && <StatusBadge status="COMPLETED" />}
                  </div>
                  <p className="text-xs text-[#71717A] leading-relaxed">{step.description}</p>
                </div>
              </div>

              <div className="shrink-0 self-end sm:self-center">
                <Link href={step.href}>
                  <EpButton
                    size="sm"
                    variant={step.isCompleted ? "secondary" : "primary"}
                    className="text-xs h-8 px-3"
                  >
                    <span>{step.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </EpButton>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Helpful Links & Resources */}
      <div className="p-6 bg-[#111215] border border-white/[0.07] rounded-xl space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#71717A] flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#34D399]" />
          <span>Quick Assistance & Resources</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <Link
            href="/employee/calendar"
            className="p-3 bg-[#0E0F12]/60 border border-white/[0.07] rounded-xl hover:border-white/[0.14] transition-colors flex items-center gap-2.5 text-[#F4F4F5]"
          >
            <Calendar className="w-4 h-4 text-[#D97706] shrink-0" />
            <div>
              <div className="font-medium">Company Holidays</div>
              <div className="text-[11px] text-[#71717A]">View annual paid holidays</div>
            </div>
          </Link>

          <Link
            href="/employee/documents"
            className="p-3 bg-[#0E0F12]/60 border border-white/[0.07] rounded-xl hover:border-white/[0.14] transition-colors flex items-center gap-2.5 text-[#F4F4F5]"
          >
            <Shield className="w-4 h-4 text-[#A1A1AA] shrink-0" />
            <div>
              <div className="font-semibold">Employee Handbook</div>
              <div className="text-[11px] text-[#71717A]">Security & compliance rules</div>
            </div>
          </Link>

          <Link
            href="/employee/support"
            className="p-3 bg-[#0E0F12]/60 border border-white/[0.07] rounded-xl hover:border-white/[0.14] transition-colors flex items-center gap-2.5 text-[#F4F4F5]"
          >
            <HelpCircle className="w-4 h-4 text-[#34D399] shrink-0" />
            <div>
              <div className="font-semibold">Help & IT Support</div>
              <div className="text-[11px] text-[#71717A]">Talk to People Ops or IT</div>
            </div>
          </Link>
        </div>
      </div>
    </m.div>
  );
}
