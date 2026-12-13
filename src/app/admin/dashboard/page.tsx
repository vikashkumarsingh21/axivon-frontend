"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { 
  Users, Briefcase, CheckSquare, Activity, Clock, RefreshCw, 
  AlertCircle, ArrowRight, TrendingUp, UserCheck,
  Award, ChevronRight, Calendar, Megaphone, FileText,
  BarChart3, ShieldCheck, DollarSign, Layers
} from "lucide-react";
import { useAppMode } from "@/features/app-mode/useAppMode";
import { MobileAdminHome } from "@/components/mobile";

interface LeadItem {
  id: string;
  leadCode: string;
  name: string;
  email: string;
  phone?: string | null;
  companyName?: string | null;
  serviceInterest?: string | null;
  source: string;
  status: string;
  qualificationStatus: string;
  isDuplicate: boolean;
  createdAt: string;
  owner?: { name: string } | null;
}

interface ActivityItem {
  id: string;
  category: "LEAD" | "SECURITY" | "PARTNER";
  title: string;
  description: string;
  actor: string;
  createdAt: string;
}

const STATUS_BADGES: Record<string, string> = {
  NEW: "bg-white/[0.05] text-neutral-300 border-white/[0.08]",
  CONTACTED: "bg-[#D97706]/10 text-amber-400/90 border-[#D97706]/20",
  QUALIFIED: "bg-[#34D399]/10 text-emerald-400/90 border-[#34D399]/20",
  CONVERTED: "bg-white/[0.08] text-white border-white/[0.12]",
  UNQUALIFIED: "bg-white/[0.03] text-neutral-500 border-white/[0.05]",
  LOST: "bg-white/[0.03] text-neutral-500 border-white/[0.05]",
};

export default function AdminDashboard() {
  const { isAppMode } = useAppMode();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState("Welcome");
  const [activeChartTab, setActiveChartTab] = useState<"source" | "status" | "partners">("source");

  const formatDateTime = (dateStr: string) => {
    if (!dateStr) return "";
    const time = new Date(dateStr);
    if (isNaN(time.getTime())) return "";
    return time.toLocaleDateString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const loadData = useCallback(async (isFresh = false) => {
    setLoading(true);
    try {
      const url = isFresh ? "/api/v1/admin/dashboard/summary?fresh=1" : "/api/v1/admin/dashboard/summary";
      const res = await fetch(url, { credentials: "include" });
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
      }
    } catch (e) {
      console.error("Failed to load admin summary:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening");
    loadData();
  }, [loadData]);

  const summary = data?.summary || {};
  const recentLeads: LeadItem[] = data?.recentLeads || [];
  const activities: ActivityItem[] = data?.recentActivity || [];
  const charts = data?.charts || {};

  const totalPending =
    (summary.pendingApplications || 0) +
    (summary.paymentsAwaitingVerification || 0) +
    (summary.pendingCommissions || 0) +
    (summary.pendingLeaves || 0) +
    (summary.pendingWorkReportsReview || 0) +
    (summary.followUpDueCount || 0);

  if (isAppMode) {
    return <MobileAdminHome initialData={data} onRefresh={() => loadData(true)} />;
  }

  return (
    <div className="space-y-8 pb-24">
      {/* ── Top Executive Header Row ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-white/[0.06]">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {greeting}, Administrator
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            Real-time business overview, centralized lead intelligence, and operational health.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          <button
            onClick={() => loadData(true)}
            title="Refresh Data"
            className="h-9 w-9 flex items-center justify-center rounded-lg border border-white/[0.08] bg-[#14161B] text-neutral-400 hover:text-white hover:bg-[#1C1E24] transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-neutral-200" : ""}`} />
          </button>
          <Link
            href="/admin/crm/leads"
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-medium transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Open Lead Inbox</span>
          </Link>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════════════
          SECTION 1 — MAIN BUSINESS KPI CARDS
          ════════════════════════════════════════════════════════════════════════ */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5 text-neutral-400" />
            <span>Executive Business Indicators</span>
          </div>
          <span className="text-[11px] text-neutral-500 font-mono">Live Counters</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Leads Command */}
          <Link
            href="/admin/crm/leads"
            className="group block bg-[#111215] hover:bg-[#16181D] border border-white/[0.07] hover:border-white/[0.14] rounded-xl p-5 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-neutral-400 uppercase tracking-wider group-hover:text-neutral-200 transition-colors">
                Total Leads
              </span>
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-neutral-400 group-hover:text-neutral-200 transition-colors">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-semibold text-white tracking-tight tabular-nums">
              {loading ? "—" : summary.totalLeads ?? 0}
            </p>
            <div className="border-t border-white/[0.06] pt-3 mt-3 flex items-center justify-between text-xs text-neutral-400">
              <span>
                <span className="text-white font-medium tabular-nums">{summary.newLeads ?? 0}</span> New
              </span>
              <span>
                <span className="text-white font-medium tabular-nums">{summary.qualifiedLeads ?? 0}</span> Qualified
              </span>
            </div>
          </Link>

          {/* Card 2: Partner Applications & Network */}
          <Link
            href="/admin/crm/brokers"
            className="group block bg-[#111215] hover:bg-[#16181D] border border-white/[0.07] hover:border-white/[0.14] rounded-xl p-5 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-neutral-400 uppercase tracking-wider group-hover:text-neutral-200 transition-colors">
                Partner Network
              </span>
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-neutral-400 group-hover:text-neutral-200 transition-colors">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-semibold text-white tracking-tight tabular-nums">
              {loading ? "—" : summary.activePartners ?? 0}
            </p>
            <div className="border-t border-white/[0.06] pt-3 mt-3 flex items-center justify-between text-xs text-neutral-400">
              <span>
                <span className="text-white font-medium tabular-nums">{summary.pendingApplications ?? 0}</span> In Review
              </span>
              <span className="text-neutral-500 text-[11px] tabular-nums">
                {summary.totalApplications ?? 0} Apps
              </span>
            </div>
          </Link>

          {/* Card 3: Active Client Projects */}
          <Link
            href="/admin/crm/partner-projects"
            className="group block bg-[#111215] hover:bg-[#16181D] border border-white/[0.07] hover:border-white/[0.14] rounded-xl p-5 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-neutral-400 uppercase tracking-wider group-hover:text-neutral-200 transition-colors">
                Client Projects
              </span>
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-neutral-400 group-hover:text-neutral-200 transition-colors">
                <Briefcase className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-semibold text-white tracking-tight tabular-nums">
              {loading ? "—" : summary.activeProjects ?? 0}
            </p>
            <div className="border-t border-white/[0.06] pt-3 mt-3 flex items-center justify-between text-xs text-neutral-400">
              <span>
                <span className="text-white font-medium tabular-nums">{summary.completedProjects ?? 0}</span> Delivered
              </span>
              <span className="text-neutral-500 text-[11px] tabular-nums">
                {summary.pendingContracts ?? 0} Pending
              </span>
            </div>
          </Link>

          {/* Card 4: Workforce & Operations */}
          <Link
            href="/admin/employees"
            className="group block bg-[#111215] hover:bg-[#16181D] border border-white/[0.07] hover:border-white/[0.14] rounded-xl p-5 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-neutral-400 uppercase tracking-wider group-hover:text-neutral-200 transition-colors">
                Active Workforce
              </span>
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-neutral-400 group-hover:text-neutral-200 transition-colors">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-semibold text-white tracking-tight tabular-nums">
              {loading ? "—" : summary.totalEmployees ?? 0}
            </p>
            <div className="border-t border-white/[0.06] pt-3 mt-3 flex items-center justify-between text-xs text-neutral-400">
              <span>
                <span className="text-white font-medium tabular-nums">{summary.presentToday ?? 0}</span> Present
              </span>
              <span className="text-neutral-500 text-[11px] tabular-nums">
                {summary.openTasks ?? 0} Open Tasks
              </span>
            </div>
          </Link>
        </div>

        {/* Partner Onboarding Overview Strip */}
        <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-5 mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Partner Onboarding Overview
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                Track 3-step onboarding gates (Password, KYC + Agreement, ₹499 Razorpay Fee)
              </p>
            </div>
            <Link
              href="/admin/business-partners"
              className="text-xs font-semibold text-[#C2A878] hover:underline"
            >
              Manage Business Partners →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Link
              href="/admin/business-partners?filter=PENDING_PASSWORD"
              className="bg-[#0B0C0F] hover:bg-[#16181D] border border-white/[0.07] rounded-lg p-3.5 transition-colors"
            >
              <div className="text-[11px] text-neutral-400">Password Changed</div>
              <div className="text-xl font-semibold text-white tabular-nums mt-1">
                {loading ? "—" : data?.partnerOnboardingSummary?.passwordChangedCount ?? 0}
                <span className="text-xs text-neutral-500 font-normal ml-1.5">
                  / {data?.partnerOnboardingSummary?.totalPartners ?? 0}
                </span>
              </div>
              <div className="text-[11px] text-amber-300 mt-1">
                {data?.partnerOnboardingSummary?.pendingPasswordCount ?? 0} pending
              </div>
            </Link>

            <Link
              href="/admin/business-partners?filter=PENDING_KYC"
              className="bg-[#0B0C0F] hover:bg-[#16181D] border border-white/[0.07] rounded-lg p-3.5 transition-colors"
            >
              <div className="text-[11px] text-neutral-400">KYC + Agreement</div>
              <div className="text-xl font-semibold text-white tabular-nums mt-1">
                {loading ? "—" : data?.partnerOnboardingSummary?.kycSubmittedCount ?? 0}
                <span className="text-xs text-neutral-500 font-normal ml-1.5">
                  / {data?.partnerOnboardingSummary?.totalPartners ?? 0}
                </span>
              </div>
              <div className="text-[11px] text-amber-300 mt-1">
                {data?.partnerOnboardingSummary?.pendingKycCount ?? 0} pending
              </div>
            </Link>

            <Link
              href="/admin/business-partners?filter=PENDING_PAYMENT"
              className="bg-[#0B0C0F] hover:bg-[#16181D] border border-white/[0.07] rounded-lg p-3.5 transition-colors"
            >
              <div className="text-[11px] text-neutral-400">₹499 Razorpay Fee</div>
              <div className="text-xl font-semibold text-white tabular-nums mt-1">
                {loading ? "—" : data?.partnerOnboardingSummary?.feePaidCount ?? 0}
                <span className="text-xs text-neutral-500 font-normal ml-1.5">
                  / {data?.partnerOnboardingSummary?.totalPartners ?? 0}
                </span>
              </div>
              <div className="text-[11px] text-amber-300 mt-1">
                {data?.partnerOnboardingSummary?.pendingFeeCount ?? 0} pending
              </div>
            </Link>

            <Link
              href="/admin/business-partners?filter=ACTIVE"
              className="bg-[#0B0C0F] hover:bg-[#16181D] border border-white/[0.07] rounded-lg p-3.5 transition-colors"
            >
              <div className="text-[11px] text-neutral-400">Account Open / Active</div>
              <div className="text-xl font-semibold text-emerald-400 tabular-nums mt-1">
                {loading ? "—" : data?.partnerOnboardingSummary?.activeAccountsCount ?? 0}
                <span className="text-xs text-neutral-500 font-normal ml-1.5">
                  / {data?.partnerOnboardingSummary?.totalPartners ?? 0}
                </span>
              </div>
              <div className="text-[11px] text-neutral-400 mt-1">
                {data?.partnerOnboardingSummary?.onboardingPendingCount ?? 0} locked in gate
              </div>
            </Link>
          </div>
        </div>

        {/* Commercial, Lead Source, KYC & 48h Payout Command Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mt-4">
          <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-4 space-y-1.5">
            <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
              Collected Revenue
            </div>
            <div className="text-2xl font-semibold text-emerald-400 tabular-nums font-mono">
              {loading ? "—" : `INR ${(data?.financials?.totalCollectedRevenue ?? 0).toLocaleString("en-IN")}`}
            </div>
            <div className="text-[11px] text-neutral-400">
              Pending Receivables:{" "}
              <span className="text-amber-300 font-mono">
                INR {(data?.financials?.pendingClientReceivables ?? 0).toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <Link
            href="/admin/crm/leads"
            className="block bg-[#111215] hover:bg-[#16181D] border border-white/[0.07] rounded-xl p-4 space-y-1.5 transition-colors"
          >
            <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
              Leads by Source
            </div>
            <div className="flex items-center gap-3 text-xs text-neutral-200 pt-1">
              <span>Web: <strong className="font-mono text-white">{data?.leadsBySource?.WEBSITE_FORM ?? 0}</strong></span>
              <span>Broker: <strong className="font-mono text-[#C2A878]">{data?.leadsBySource?.BROKER ?? 0}</strong></span>
              <span>Direct: <strong className="font-mono text-white">{data?.leadsBySource?.MANUAL_DIRECT ?? 0}</strong></span>
            </div>
            <div className="text-[11px] text-neutral-500">Click to filter CRM leads</div>
          </Link>

          <Link
            href="/admin/crm/brokers"
            className="block bg-[#111215] hover:bg-[#16181D] border border-white/[0.07] rounded-xl p-4 space-y-1.5 transition-colors"
          >
            <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
              Pending KYC Reviews
            </div>
            <div className="text-2xl font-semibold text-white tabular-nums font-mono">
              {loading ? "—" : data?.pendingKycReviews ?? 0}
            </div>
            <div className="text-[11px] text-neutral-400">Aadhaar & single-slot payout verification</div>
          </Link>

          <Link
            href="/admin/crm/brokers"
            className="block bg-[#111215] hover:bg-[#16181D] border border-white/[0.07] rounded-xl p-4 space-y-1.5 transition-colors"
          >
            <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
              Pending 48h Broker Payouts
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-semibold text-[#C2A878] tabular-nums font-mono">
                {loading ? "—" : data?.pending48hBrokerPayouts?.count ?? 0}
              </span>
              <span className="text-xs font-mono text-neutral-300">
                INR {(data?.pending48hBrokerPayouts?.totalAmount ?? 0).toLocaleString("en-IN")}
              </span>
            </div>
            <div className="text-[11px] text-neutral-400">
              SLA Overdue:{" "}
              <span className={(data?.pending48hBrokerPayouts?.overdueCount ?? 0) > 0 ? "text-red-400 font-semibold" : "text-neutral-300"}>
                {data?.pending48hBrokerPayouts?.overdueCount ?? 0}
              </span>
            </div>
          </Link>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════════════
          SECTION 2 — PENDING ACTIONS & REVIEW QUEUE
          ════════════════════════════════════════════════════════════════════════ */}
      <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Pending Review Queue
            </h2>
            {totalPending > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.08] text-[11px] font-medium text-neutral-300 tabular-nums">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                {totalPending} Action{totalPending === 1 ? "" : "s"}
              </span>
            )}
          </div>
          <span className="text-[11px] text-neutral-500">
            Immediate items requiring administrative review
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* 1. Applications */}
          <Link
            href="/admin/business-partners/applications"
            className="flex flex-col justify-between p-3.5 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors text-xs group"
          >
            <div className="flex items-center justify-between text-neutral-400 group-hover:text-neutral-200 mb-1">
              <span className="text-[11px] font-medium">Applications</span>
              <UserCheck className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center gap-2 my-1">
              <span className={`text-xl font-semibold tabular-nums ${(summary.pendingApplications ?? 0) > 0 ? "text-white" : "text-neutral-500"}`}>
                {loading ? "—" : summary.pendingApplications ?? 0}
              </span>
              {(summary.pendingApplications ?? 0) > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] flex-shrink-0" />
              )}
            </div>
            <span className="text-[10px] text-neutral-500">Awaiting Review</span>
          </Link>

          {/* 2. Verify Payments */}
          <Link
            href="/admin/crm/payments"
            className="flex flex-col justify-between p-3.5 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors text-xs group"
          >
            <div className="flex items-center justify-between text-neutral-400 group-hover:text-neutral-200 mb-1">
              <span className="text-[11px] font-medium">Verify Payments</span>
              <DollarSign className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center gap-2 my-1">
              <span className={`text-xl font-semibold tabular-nums ${(summary.paymentsAwaitingVerification ?? 0) > 0 ? "text-white" : "text-neutral-500"}`}>
                {loading ? "—" : summary.paymentsAwaitingVerification ?? 0}
              </span>
              {(summary.paymentsAwaitingVerification ?? 0) > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] flex-shrink-0" />
              )}
            </div>
            <span className="text-[10px] text-neutral-500">Unverified Slips</span>
          </Link>

          {/* 3. Commissions */}
          <Link
            href="/admin/crm/commissions"
            className="flex flex-col justify-between p-3.5 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors text-xs group"
          >
            <div className="flex items-center justify-between text-neutral-400 group-hover:text-neutral-200 mb-1">
              <span className="text-[11px] font-medium">Commissions</span>
              <Award className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center gap-2 my-1">
              <span className={`text-xl font-semibold tabular-nums ${(summary.pendingCommissions ?? 0) > 0 ? "text-white" : "text-neutral-500"}`}>
                {loading ? "—" : summary.pendingCommissions ?? 0}
              </span>
              {(summary.pendingCommissions ?? 0) > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] flex-shrink-0" />
              )}
            </div>
            <span className="text-[10px] text-neutral-500">Pending Approval</span>
          </Link>

          {/* 4. Leave Requests */}
          <Link
            href="/admin/leave"
            className="flex flex-col justify-between p-3.5 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors text-xs group"
          >
            <div className="flex items-center justify-between text-neutral-400 group-hover:text-neutral-200 mb-1">
              <span className="text-[11px] font-medium">Leave Requests</span>
              <Calendar className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center gap-2 my-1">
              <span className={`text-xl font-semibold tabular-nums ${(summary.pendingLeaves ?? 0) > 0 ? "text-white" : "text-neutral-500"}`}>
                {loading ? "—" : summary.pendingLeaves ?? 0}
              </span>
              {(summary.pendingLeaves ?? 0) > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] flex-shrink-0" />
              )}
            </div>
            <span className="text-[10px] text-neutral-500">Staff Requests</span>
          </Link>

          {/* 5. Work Reports */}
          <Link
            href="/admin/work-reports"
            className="flex flex-col justify-between p-3.5 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors text-xs group"
          >
            <div className="flex items-center justify-between text-neutral-400 group-hover:text-neutral-200 mb-1">
              <span className="text-[11px] font-medium">Work Reports</span>
              <FileText className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center gap-2 my-1">
              <span className={`text-xl font-semibold tabular-nums ${(summary.pendingWorkReportsReview ?? 0) > 0 ? "text-white" : "text-neutral-500"}`}>
                {loading ? "—" : summary.pendingWorkReportsReview ?? 0}
              </span>
              {(summary.pendingWorkReportsReview ?? 0) > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] flex-shrink-0" />
              )}
            </div>
            <span className="text-[10px] text-neutral-500">Pending Review</span>
          </Link>

          {/* 6. Follow-ups Due */}
          <Link
            href="/admin/crm/follow-ups"
            className="flex flex-col justify-between p-3.5 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors text-xs group"
          >
            <div className="flex items-center justify-between text-neutral-400 group-hover:text-neutral-200 mb-1">
              <span className="text-[11px] font-medium">Follow-ups Due</span>
              <Clock className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center gap-2 my-1">
              <span className={`text-xl font-semibold tabular-nums ${(summary.followUpDueCount ?? 0) > 0 ? "text-white" : "text-neutral-500"}`}>
                {loading ? "—" : summary.followUpDueCount ?? 0}
              </span>
              {(summary.followUpDueCount ?? 0) > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] flex-shrink-0" />
              )}
            </div>
            <span className="text-[10px] text-neutral-500">Scheduled Today</span>
          </Link>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════════════
          SECTION 3 — SALES & BUSINESS ACTIVITY (LIVE LEAD INGESTION)
          ════════════════════════════════════════════════════════════════════════ */}
      <div className="bg-[#111215] border border-white/[0.07] rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-white/[0.07] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-neutral-400" />
              <h2 className="text-sm font-semibold text-white">Live Lead Stream & Inquiry Ingestion</h2>
              <span className="px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.08] text-neutral-300 text-[10px] font-medium tracking-wider">
                Real Ingestion
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              Inquiries captured across Contact, Consultation, and Partner referral channels.
            </p>
          </div>

          <Link
            href="/admin/crm/leads"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white font-medium transition-colors"
          >
            <span>View Full Lead Inbox ({summary.totalLeads ?? 0})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs text-neutral-300">
            <thead className="bg-[#14161B] text-neutral-400 text-[11px] uppercase font-medium tracking-wider border-b border-white/[0.07]">
              <tr>
                <th className="px-5 py-3.5">Lead Code</th>
                <th className="px-5 py-3.5">Contact & Company</th>
                <th className="px-5 py-3.5">Interest / Service</th>
                <th className="px-5 py-3.5">Source</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Received</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-neutral-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-neutral-400" />
                    Fetching live inquiries from database...
                  </td>
                </tr>
              ) : recentLeads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-neutral-400">
                    <div className="max-w-sm mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mx-auto text-neutral-400">
                        <Users className="w-6 h-6" />
                      </div>
                      <p className="font-medium text-white">No Website Inquiries Yet</p>
                      <p className="text-xs text-neutral-500">
                        Leads submitted via the website contact form, consultation scheduler, or partner referral links will automatically appear here.
                      </p>
                      <Link
                        href="/contact"
                        target="_blank"
                        className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors pt-1"
                      >
                        <span>Open Public Contact Form to Test</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                recentLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3.5 font-mono text-neutral-200 font-medium whitespace-nowrap">
                      <Link href={`/admin/crm/leads/${lead.id}`} className="hover:text-white transition-colors">
                        {lead.leadCode}
                      </Link>
                      {lead.isDuplicate && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-[#D97706] font-sans font-medium ml-2">
                          <AlertCircle className="w-3 h-3" />
                          <span>Duplicate</span>
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <Link href={`/admin/crm/leads/${lead.id}`} className="font-medium text-white hover:text-neutral-300 transition-colors block">
                        {lead.name}
                      </Link>
                      <div className="text-[11px] text-neutral-400 truncate max-w-[200px]">
                        {lead.companyName || lead.email}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-medium text-neutral-200 block max-w-xs truncate">
                        {lead.serviceInterest || "General Inquiry"}
                      </span>
                      {lead.phone && <span className="text-[10px] text-neutral-500">{lead.phone}</span>}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] text-neutral-300 text-[11px]">
                        {lead.source}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-medium border ${STATUS_BADGES[lead.status] || "bg-white/[0.04] text-neutral-400 border-white/[0.08]"}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-neutral-400 whitespace-nowrap tabular-nums">
                      {formatDateTime(lead.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/crm/leads/${lead.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-neutral-300 hover:text-white font-medium text-xs border border-white/[0.08] transition-colors"
                      >
                        <span>Details</span>
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════════════
          SECTION 4 — WORKFORCE & OPERATIONS ACTIVITY
          ════════════════════════════════════════════════════════════════════════ */}
      <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-neutral-400" />
            <h2 className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Workforce Operations & Daily Monitoring
            </h2>
          </div>
          <Link href="/admin/attendance" className="text-[11px] text-neutral-400 hover:text-white transition-colors">
            Attendance Monitor →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <Link
            href="/admin/attendance"
            className="flex flex-col p-3 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors text-xs group"
          >
            <div className="flex items-center justify-between text-neutral-400 group-hover:text-neutral-200 mb-1">
              <span className="text-[11px] font-medium">Staff Present</span>
              <Clock className="w-3.5 h-3.5" />
            </div>
            <p className="text-lg font-semibold text-white tabular-nums">
              {loading ? "—" : `${summary.presentToday ?? 0}/${summary.totalEmployees ?? 0}`}
            </p>
            <span className="text-[10px] text-neutral-500 mt-1">Checked In Today</span>
          </Link>

          <Link
            href="/admin/tasks"
            className="flex flex-col p-3 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors text-xs group"
          >
            <div className="flex items-center justify-between text-neutral-400 group-hover:text-neutral-200 mb-1">
              <span className="text-[11px] font-medium">Open Tasks</span>
              <CheckSquare className="w-3.5 h-3.5" />
            </div>
            <p className="text-lg font-semibold text-white tabular-nums">
              {loading ? "—" : summary.openTasks ?? 0}
            </p>
            <span className="text-[10px] text-neutral-500 mt-1">In Progress</span>
          </Link>

          <Link
            href="/admin/leave"
            className="flex flex-col p-3 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors text-xs group"
          >
            <div className="flex items-center justify-between text-neutral-400 group-hover:text-neutral-200 mb-1">
              <span className="text-[11px] font-medium">Pending Leaves</span>
              <Calendar className="w-3.5 h-3.5" />
            </div>
            <p className="text-lg font-semibold text-white tabular-nums">
              {loading ? "—" : summary.pendingLeaves ?? 0}
            </p>
            <span className="text-[10px] text-neutral-500 mt-1">Approval Queue</span>
          </Link>

          <Link
            href="/admin/work-reports"
            className="flex flex-col p-3 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors text-xs group"
          >
            <div className="flex items-center justify-between text-neutral-400 group-hover:text-neutral-200 mb-1">
              <span className="text-[11px] font-medium">Reports Review</span>
              <FileText className="w-3.5 h-3.5" />
            </div>
            <p className="text-lg font-semibold text-white tabular-nums">
              {loading ? "—" : summary.pendingWorkReportsReview ?? 0}
            </p>
            <span className="text-[10px] text-neutral-500 mt-1">Review Pending</span>
          </Link>

          <Link
            href="/admin/calendar"
            className="flex flex-col p-3 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors text-xs group"
          >
            <div className="flex items-center justify-between text-neutral-400 group-hover:text-neutral-200 mb-1">
              <span className="text-[11px] font-medium">Upcoming Holidays</span>
              <Calendar className="w-3.5 h-3.5" />
            </div>
            <p className="text-lg font-semibold text-white tabular-nums">
              {loading ? "—" : summary.upcomingCompanyHolidaysCount ?? 0}
            </p>
            <span className="text-[10px] text-neutral-500 mt-1">Company Calendar</span>
          </Link>

          <Link
            href="/admin/announcements"
            className="flex flex-col p-3 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors text-xs group"
          >
            <div className="flex items-center justify-between text-neutral-400 group-hover:text-neutral-200 mb-1">
              <span className="text-[11px] font-medium">Announcements</span>
              <Megaphone className="w-3.5 h-3.5" />
            </div>
            <p className="text-lg font-semibold text-white tabular-nums">
              {loading ? "—" : summary.activeAnnouncementsCount ?? 0}
            </p>
            <span className="text-[10px] text-neutral-500 mt-1">Active Notices</span>
          </Link>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════════════
          SECTION 5 — FINANCIAL & BUSINESS ANALYTICS OVERVIEW
          ════════════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pipeline Analytics (7 cols) */}
        <div className="lg:col-span-7 bg-[#111215] border border-white/[0.07] rounded-xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-neutral-400" />
                <h3 className="text-base font-semibold text-white">Pipeline Analytics & Ingestion Metrics</h3>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">Real-time source, lifecycle, and partner distribution.</p>
            </div>

            <div className="flex items-center gap-1 bg-[#14161B] border border-white/[0.08] p-1 rounded-lg text-xs">
              <button
                onClick={() => setActiveChartTab("source")}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  activeChartTab === "source" ? "bg-[#F4F4F5] text-[#09090B]" : "text-neutral-400 hover:text-white"
                }`}
              >
                By Source
              </button>
              <button
                onClick={() => setActiveChartTab("status")}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  activeChartTab === "status" ? "bg-[#F4F4F5] text-[#09090B]" : "text-neutral-400 hover:text-white"
                }`}
              >
                By Status
              </button>
              <button
                onClick={() => setActiveChartTab("partners")}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  activeChartTab === "partners" ? "bg-[#F4F4F5] text-[#09090B]" : "text-neutral-400 hover:text-white"
                }`}
              >
                Partners
              </button>
            </div>
          </div>

          {/* Chart Distribution Bars */}
          <div className="space-y-4">
            {loading ? (
              <div className="py-12 text-center text-xs text-neutral-500">Loading metrics...</div>
            ) : activeChartTab === "source" ? (
              (!charts.leadsBySource || charts.leadsBySource.length === 0) ? (
                <div className="py-8 text-center text-xs text-neutral-500">No source data recorded yet.</div>
              ) : (
                charts.leadsBySource.map((s: any) => {
                  const max = Math.max(...charts.leadsBySource.map((i: any) => i.count), 1);
                  const pct = Math.round((s.count / max) * 100);
                  return (
                    <div key={s.name} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-white">{s.name}</span>
                        <span className="text-neutral-400 font-mono font-medium tabular-nums">{s.count} leads</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-neutral-300 rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(pct, 6)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )
            ) : activeChartTab === "status" ? (
              (!charts.leadsByStatus || charts.leadsByStatus.length === 0) ? (
                <div className="py-8 text-center text-xs text-neutral-500">No status data recorded yet.</div>
              ) : (
                charts.leadsByStatus.map((s: any) => {
                  const max = Math.max(...charts.leadsByStatus.map((i: any) => i.count), 1);
                  const pct = Math.round((s.count / max) * 100);
                  return (
                    <div key={s.name} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-white">{s.name}</span>
                        <span className="text-neutral-400 font-mono font-medium tabular-nums">{s.count} leads</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-neutral-300 rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(pct, 6)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )
            ) : (
              (!charts.applicationsByStatus || charts.applicationsByStatus.length === 0) ? (
                <div className="py-8 text-center text-xs text-neutral-500">No partner application data recorded yet.</div>
              ) : (
                charts.applicationsByStatus.map((s: any) => {
                  const max = Math.max(...charts.applicationsByStatus.map((i: any) => i.count), 1);
                  const pct = Math.round((s.count / max) * 100);
                  return (
                    <div key={s.name} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-white">{s.name}</span>
                        <span className="text-neutral-400 font-mono font-medium tabular-nums">{s.count} applications</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-neutral-300 rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(pct, 6)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )
            )}
          </div>
        </div>

        {/* Financial & Commercial Summary (5 cols) */}
        <div className="lg:col-span-5 bg-[#111215] border border-white/[0.07] rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-4">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-neutral-400" />
                <h3 className="text-base font-semibold text-white">Commercial & Financial Status</h3>
              </div>
              <Link href="/admin/crm/payments" className="text-xs text-neutral-400 hover:text-white transition-colors">
                Payments →
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/admin/crm/payments"
                className="p-3.5 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors"
              >
                <div className="flex items-center justify-between text-neutral-400 mb-1">
                  <span className="text-[11px] font-medium">Verify Payments</span>
                  <DollarSign className="w-3.5 h-3.5 text-neutral-400" />
                </div>
                <p className="text-xl font-semibold text-white tabular-nums">
                  {loading ? "—" : summary.paymentsAwaitingVerification ?? 0}
                </p>
                <span className="text-[10px] text-neutral-500">Awaiting clearance</span>
              </Link>

              <Link
                href="/admin/crm/commissions"
                className="p-3.5 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors"
              >
                <div className="flex items-center justify-between text-neutral-400 mb-1">
                  <span className="text-[11px] font-medium">Commissions</span>
                  <Award className="w-3.5 h-3.5 text-neutral-400" />
                </div>
                <p className="text-xl font-semibold text-white tabular-nums">
                  {loading ? "—" : summary.pendingCommissions ?? 0}
                </p>
                <span className="text-[10px] text-neutral-500">Unpaid broker rewards</span>
              </Link>

              <Link
                href="/admin/clients"
                className="p-3.5 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors"
              >
                <div className="flex items-center justify-between text-neutral-400 mb-1">
                  <span className="text-[11px] font-medium">Active Clients</span>
                  <Users className="w-3.5 h-3.5 text-neutral-400" />
                </div>
                <p className="text-xl font-semibold text-white tabular-nums">
                  {loading ? "—" : summary.totalClients ?? 0}
                </p>
                <span className="text-[10px] text-neutral-500">Verified accounts</span>
              </Link>

              <Link
                href="/admin/crm/partner-projects"
                className="p-3.5 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors"
              >
                <div className="flex items-center justify-between text-neutral-400 mb-1">
                  <span className="text-[11px] font-medium">Pending Contracts</span>
                  <FileText className="w-3.5 h-3.5 text-neutral-400" />
                </div>
                <p className="text-xl font-semibold text-white tabular-nums">
                  {loading ? "—" : summary.pendingContracts ?? 0}
                </p>
                <span className="text-[10px] text-neutral-500">Awaiting signatures</span>
              </Link>
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.06]">
            <Link
              href="/admin/analytics"
              className="flex items-center justify-between text-xs text-neutral-400 hover:text-white transition-colors group"
            >
              <span>Open Business Intelligence & Reports Centre</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════════════
          SECTION 6 — RECENT SYSTEM ACTIVITY & AUDIT TRAIL
          ════════════════════════════════════════════════════════════════════════ */}
      <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-neutral-400" />
            <h2 className="text-base font-semibold text-white">System Activity Feed & Security Audit Trail</h2>
          </div>
          <Link href="/admin/activity" className="text-xs text-neutral-400 hover:text-white transition-colors">
            View Complete Audit Log →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {loading ? (
            <div className="col-span-full space-y-3 py-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 bg-white/[0.04] rounded-xl animate-pulse" />
              ))}
            </div>
          ) : activities.length === 0 ? (
            <div className="col-span-full py-8 text-center text-xs text-neutral-500 border border-dashed border-white/[0.08] rounded-xl">
              No activity events logged yet.
            </div>
          ) : (
            activities.slice(0, 8).map((act) => (
              <div
                key={act.id}
                className="p-3.5 rounded-xl bg-[#14161B] border border-white/[0.06] hover:bg-[#18191D] hover:border-white/[0.12] transition-colors text-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-medium text-white truncate">{act.title}</span>
                    <span className="text-[10px] text-neutral-500 whitespace-nowrap font-mono tabular-nums">
                      {formatDateTime(act.createdAt)}
                    </span>
                  </div>
                  {act.description && (
                    <p className="text-[11px] text-neutral-400 line-clamp-2">{act.description}</p>
                  )}
                </div>
                <div className="mt-2 pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] text-neutral-500">
                  <span>Actor: {act.actor}</span>
                  <span className="font-mono text-neutral-400">{act.category}</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pt-3 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
            <span>End-to-end administrative audit logging is active and verified.</span>
          </div>
          <Link
            href="/admin/crm/pipeline"
            className="inline-flex items-center gap-1.5 text-neutral-400 hover:text-white font-medium transition-colors"
          >
            <span>Explore Kanban Pipeline Board</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
