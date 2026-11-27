"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import * as m from "framer-motion/m";
import type { Variants } from "framer-motion";
import {
  Clock,
  CheckCircle2,
  FileText,
  ArrowRight,
  Coffee,
  Calendar,
  Megaphone,
  PlusCircle,
  HelpCircle,
  FolderOpen,
  AlertTriangle,
} from "lucide-react";
import { SkeletonCard } from "@/components/employee/SkeletonCard";
import { EpButton } from "@/components/employee/EpButton";
import { useAppMode } from "@/features/app-mode/useAppMode";
import { MobileEmployeeHome } from "@/components/mobile/employee/MobileEmployeeHome";

function formatMinutes(mins: number): string {
  if (mins === undefined || mins === null) return "0h 0m";
  const abs = Math.abs(mins);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `${h}h ${m}m`;
}

function formatTime(dt: string | null) {
  if (!dt) return "—";
  return new Date(dt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
}

export default function EmployeeDashboard() {
  const { isAppMode } = useAppMode();
  const [user, setUser] = useState<any>(null);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [greeting, setGreeting] = useState("Hello");
  const [dateStr, setDateStr] = useState("");
  const [togglingTaskId, setTogglingTaskId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening");
    setDateStr(
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    );
  }, []);

  const fetchDashboard = useCallback(async () => {
    try {
      const dashRes = await fetch("/api/v1/employee/dashboard", { credentials: "include" });
      const dashData = await dashRes.json();
      if (dashData?.success) {
        setData(dashData.data);
        if (dashData.data?.user) {
          setUser(dashData.data.user);
        }
      }
      // Fallback to me endpoint if user details omitted
      if (!dashData?.data?.user) {
        const meRes = await fetch("/api/v1/employee/me", { credentials: "include" });
        const meData = await meRes.json();
        if (meData?.user) setUser(meData.user);
      }
    } catch (e) {
      console.error("Dashboard load error:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleTaskStatus = async (taskId: string, newStatus: string) => {
    setTogglingTaskId(taskId);
    setData((prev: any) => {
      if (!prev?.recentTasks) return prev;
      return {
        ...prev,
        recentTasks: prev.recentTasks.map((t: any) =>
          t.id === taskId ? { ...t, status: newStatus } : t
        ),
      };
    });

    try {
      const res = await fetch("/api/v1/employee/tasks", {
        credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, status: newStatus }),
      });
      if (res.ok) {
        fetchDashboard();
      }
    } catch (e) {
      console.error("Task toggle error:", e);
      fetchDashboard();
    } finally {
      setTogglingTaskId(null);
    }
  };

  if (loading) {
    if (isAppMode) {
      return (
        <div className="space-y-4 animate-pulse pb-24">
          <div className="h-44 rounded-2xl bg-[#111215] border border-white/[0.07]" />
          <div className="grid grid-cols-3 gap-2.5">
            <div className="h-20 rounded-2xl bg-[#111215] border border-white/[0.07]" />
            <div className="h-20 rounded-2xl bg-[#111215] border border-white/[0.07]" />
            <div className="h-20 rounded-2xl bg-[#111215] border border-white/[0.07]" />
          </div>
          <div className="h-40 rounded-2xl bg-[#111215] border border-white/[0.07]" />
        </div>
      );
    }
    return (
      <div className="space-y-6 sm:space-y-8 animate-pulse pb-24">
        {/* Header skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/[0.07]">
          <div className="space-y-2">
            <div className="h-8 w-64 bg-[#18191D] border border-white/[0.08] rounded-lg" />
            <div className="h-4 w-80 bg-[#18191D]/70 border border-white/[0.06] rounded-md" />
          </div>
          <div className="flex gap-2.5">
            <div className="h-9 w-32 bg-[#18191D] border border-white/[0.08] rounded-lg" />
            <div className="h-9 w-32 bg-[#18191D] border border-white/[0.08] rounded-lg" />
          </div>
        </div>

        {/* 4 Metric cards skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>

        {/* 2-col content skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-72 rounded-xl bg-[#111215] border border-white/[0.07]" />
            <div className="h-44 rounded-xl bg-[#111215] border border-white/[0.07]" />
          </div>
          <div className="space-y-6">
            <div className="h-48 rounded-xl bg-[#111215] border border-white/[0.07]" />
            <div className="h-64 rounded-xl bg-[#111215] border border-white/[0.07]" />
          </div>
        </div>
      </div>
    );
  }

  const attendance = data?.attendance;
  const isCheckedIn = attendance?.checkInAt && !attendance?.checkOutAt;
  const isCheckedOut = attendance?.checkInAt && attendance?.checkOutAt;
  const taskStats = data?.taskStats || { total: 0, active: 0, completed: 0, overdue: 0, dueToday: 0 };
  const hasReportToday = data?.hasReportToday;

  if (isAppMode) {
    return (
      <div className="pb-24">
        <MobileEmployeeHome
          data={data}
          user={user}
          onRefresh={fetchDashboard}
        />
      </div>
    );
  }

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
  };

  return (
    <m.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 sm:space-y-8 relative pb-24"
    >
      {/* ── 1. Compact Executive Header Row ───────────────────────────── */}
      <m.div
        variants={itemVariants}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/[0.07]"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F4F5]">
              {mounted ? greeting : "Hello"}, {(user?.name ? user.name.trim().split(/\s+/)[0] : null) || "Team Member"}
            </h1>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#18191D] text-[#A1A1AA] border border-white/[0.08]">
              {user?.department || "Engineering"}
            </span>
            {isCheckedIn && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#34D399]/10 text-[#34D399] border border-[#34D399]/20">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34D399] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#34D399]"></span>
                </span>
                <span>Active Shift</span>
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#A1A1AA]" suppressHydrationWarning>
            {mounted ? dateStr : ""} • Daily workspace overview, deliverables & team updates.
          </p>
        </div>

        {/* Centralized Action Buttons in Header */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link href="/employee/attendance">
            <EpButton variant="primary" size="md" icon={<Clock className="w-4 h-4" />}>
              {isCheckedIn ? "Attendance / Check Out" : "My Attendance"}
            </EpButton>
          </Link>
          <Link href="/employee/work-reports">
            <EpButton variant="secondary" size="md" icon={<FileText className="w-4 h-4 text-neutral-300" />}>
              Work Report
            </EpButton>
          </Link>
        </div>
      </m.div>

      {/* ── 2. Top Metric Cards ─────────────────────────────────────── */}
      <m.div
        variants={containerVariants}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* Card 1: Attendance Today */}
        <m.div
          variants={itemVariants}
          className="p-5 rounded-xl bg-[#111215] border border-white/[0.07] hover:border-white/[0.14] transition-colors flex flex-col justify-between gap-3 group h-full"
        >
          <div className="flex items-center justify-between text-[#71717A]">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#71717A]">Today's Shift</span>
            <div className="w-8 h-8 rounded-lg bg-[#18191D] border border-white/[0.08] flex items-center justify-center text-neutral-300">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-semibold text-[#F4F4F5] tabular-nums">
              {isCheckedIn
                ? `In • ${formatTime(attendance?.checkInAt)}`
                : isCheckedOut
                ? "Shift Completed"
                : "Not Checked In"}
            </div>
            <p className="text-xs text-[#A1A1AA] mt-1 tabular-nums">
              {isCheckedIn
                ? `Live worked: ${formatMinutes(attendance?.netMinutes || attendance?.grossMinutes || 0)}`
                : isCheckedOut
                ? `Out at ${formatTime(attendance?.checkOutAt)} (${formatMinutes(attendance?.netMinutes || attendance?.grossMinutes || 0)})`
                : `Target: ${formatMinutes(user?.requiredDailyMinutes || attendance?.requiredDailyMinutes || 480)}`}
            </p>

            {data?.missedCheckoutAlert && (
              <Link
                href="/employee/attendance"
                className="mt-2.5 flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#D97706]/10 border border-[#D97706]/20 text-[#D97706] text-xs hover:bg-[#D97706]/15 transition-colors"
              >
                <div className="flex items-center gap-1.5 truncate">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#D97706]" />
                  <span className="font-medium truncate">
                    {data.missedCheckoutAlert.count === 1
                      ? "Check-out pending from previous day"
                      : `${data.missedCheckoutAlert.count} missed check-outs pending`}
                  </span>
                </div>
                <span className="text-[10px] font-medium underline shrink-0 ml-1">Fix</span>
              </Link>
            )}
          </div>
          <Link
            href="/employee/attendance"
            className="text-xs font-medium text-neutral-300 hover:text-white inline-flex items-center gap-1.5 pt-1 transition-colors"
          >
            <span>View Attendance Log</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </m.div>

        {/* Card 2: Assigned Tasks */}
        <m.div
          variants={itemVariants}
          className="p-5 rounded-xl bg-[#111215] border border-white/[0.07] hover:border-white/[0.14] transition-colors flex flex-col justify-between gap-3 group h-full"
        >
          <div className="flex items-center justify-between text-[#71717A]">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#71717A]">Assigned Tasks</span>
            <div className="w-8 h-8 rounded-lg bg-[#18191D] border border-white/[0.08] flex items-center justify-center text-neutral-300">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-semibold text-[#F4F4F5] tabular-nums">
              {taskStats.active} Active
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs">
              {taskStats.overdue > 0 && (
                <span className="text-[#F87171] font-medium bg-[#F87171]/10 px-1.5 py-0.5 rounded border border-[#F87171]/20 tabular-nums">
                  {taskStats.overdue} overdue
                </span>
              )}
              {taskStats.dueToday > 0 && (
                <span className="text-[#D97706] font-medium bg-[#D97706]/10 px-1.5 py-0.5 rounded border border-[#D97706]/20 tabular-nums">
                  {taskStats.dueToday} due today
                </span>
              )}
              {taskStats.overdue === 0 && taskStats.dueToday === 0 && (
                <span className="text-[#71717A]">All deliverables on track</span>
              )}
            </div>
          </div>
          <Link
            href="/employee/tasks"
            className="text-xs font-medium text-neutral-300 hover:text-white inline-flex items-center gap-1.5 pt-1 transition-colors"
          >
            <span>Open Tasks Board</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </m.div>

        {/* Card 3: Today's Work Report */}
        <m.div
          variants={itemVariants}
          className="p-5 rounded-xl bg-[#111215] border border-white/[0.07] hover:border-white/[0.14] transition-colors flex flex-col justify-between gap-3 group h-full"
        >
          <div className="flex items-center justify-between text-[#71717A]">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#71717A]">Daily Work Report</span>
            <div className="w-8 h-8 rounded-lg bg-[#18191D] border border-white/[0.08] flex items-center justify-center text-neutral-300">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-semibold text-[#F4F4F5]">
              {hasReportToday ? "Submitted" : "Pending EOD"}
            </div>
            <p className="text-xs text-[#A1A1AA] mt-1 line-clamp-1">
              {hasReportToday
                ? `Logged: ${data?.todayWorkReport?.summary || "Completed"}`
                : "Required before ending shift"}
            </p>
          </div>
          <Link
            href="/employee/work-reports"
            className="text-xs font-medium text-neutral-300 hover:text-white inline-flex items-center gap-1.5 pt-1 transition-colors"
          >
            <span>{hasReportToday ? "Review / Edit Report" : "Submit Daily Report"}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </m.div>

        {/* Card 4: Leave & Time Off */}
        <m.div
          variants={itemVariants}
          className="p-5 rounded-xl bg-[#111215] border border-white/[0.07] hover:border-white/[0.14] transition-colors flex flex-col justify-between gap-3 group h-full"
        >
          <div className="flex items-center justify-between text-[#71717A]">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#71717A]">Leave & Time Off</span>
            <div className="w-8 h-8 rounded-lg bg-[#18191D] border border-white/[0.08] flex items-center justify-center text-neutral-300">
              <Coffee className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-semibold text-[#F4F4F5]">
              {data?.leaveStats?.upcomingApproved
                ? "Approved Upcoming"
                : data?.leaveStats?.pendingCount > 0
                ? `${data.leaveStats.pendingCount} Pending`
                : "No Leave Active"}
            </div>
            <p className="text-xs text-[#A1A1AA] mt-1 tabular-nums">
              {data?.leaveStats?.upcomingApproved?.startDate
                ? `From ${new Date(data.leaveStats.upcomingApproved.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
                : "Leave balance ready"}
            </p>
          </div>
          <Link
            href="/employee/leave"
            className="text-xs font-medium text-neutral-300 hover:text-white inline-flex items-center gap-1.5 pt-1 transition-colors"
          >
            <span>Manage Leave</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </m.div>
      </m.div>

      {/* ── 3. Main Dashboard Layout (2/3 and 1/3) ─────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Left Column: Tasks & Live Punch Widget */}
        <div className="lg:col-span-2 space-y-6">
          {/* Priority Task Watchlist */}
          <m.div
            variants={itemVariants}
            className="p-5 sm:p-6 rounded-xl bg-[#111215] border border-white/[0.07] space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-[#F4F4F5] flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#18191D] border border-white/[0.08] flex items-center justify-center text-neutral-300">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <span>Tasks Due Today & In Progress</span>
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Deliverables requiring completion or active engineering focus today.
                </p>
              </div>
              <Link
                href="/employee/tasks"
                className="text-xs font-medium text-neutral-300 hover:text-white inline-flex items-center gap-1 transition-colors"
              >
                <span>All Tasks ({taskStats.total})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {(data?.recentTasks || []).length > 0 ? (
                (data?.recentTasks || []).map((t: any) => {
                  const isDone = t.status === "COMPLETED";
                  return (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-lg border border-white/[0.07] bg-[#0E0F12] hover:bg-[#18191D] hover:border-white/[0.12] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors group"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex items-center gap-2.5">
                          <button
                            onClick={() => handleTaskStatus(t.id, isDone ? "TODO" : "COMPLETED")}
                            disabled={togglingTaskId === t.id}
                            className={`w-4 h-4 rounded border flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                              isDone
                                ? "bg-white text-[#09090B] border-white"
                                : "border-white/20 hover:border-white/40 hover:bg-white/[0.05]"
                            }`}
                            aria-label={`Toggle task completion: ${t.title}`}
                          >
                            {isDone && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                          <span
                            className={`text-sm font-medium truncate transition-colors ${
                              isDone ? "line-through text-[#71717A]" : "text-[#F4F4F5]"
                            }`}
                          >
                            {t.title}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#A1A1AA] pl-6.5">
                          {t.project?.name && (
                            <span className="px-2 py-0.5 rounded bg-[#18191D] text-neutral-300 border border-white/[0.08] font-medium">
                              {t.project.name}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded font-medium ${
                              t.priority === "URGENT" || t.priority === "HIGH"
                                ? "bg-[#F87171]/10 text-[#F87171] border border-[#F87171]/20"
                                : "bg-[#18191D] text-[#A1A1AA] border border-white/[0.06]"
                            }`}
                          >
                            {t.priority}
                          </span>
                          {t.dueDate && (
                            <span className="flex items-center gap-1.5 text-[#A1A1AA] tabular-nums">
                              <Calendar className="w-3 h-3 text-[#71717A]" />
                              Due: {new Date(t.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pl-6.5 sm:pl-0 shrink-0">
                        <span
                          className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border ${
                            t.status === "COMPLETED"
                              ? "bg-[#34D399]/10 text-[#34D399] border-[#34D399]/20"
                              : t.status === "IN_PROGRESS"
                              ? "bg-[#D97706]/10 text-[#D97706] border-[#D97706]/20"
                              : t.status === "BLOCKED"
                              ? "bg-[#F87171]/10 text-[#F87171] border-[#F87171]/20"
                              : "bg-[#18191D] text-[#A1A1AA] border border-white/[0.08]"
                          }`}
                        >
                          {t.status.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center text-xs text-[#71717A] border border-dashed border-white/[0.08] rounded-lg bg-[#0E0F12]/50">
                  No active tasks assigned. Great work staying ahead of schedule!
                </div>
              )}
            </div>
          </m.div>

          {/* Quick Work Report Summary Card */}
          <m.div
            variants={itemVariants}
            className="p-5 sm:p-6 rounded-xl bg-[#111215] border border-white/[0.07] space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#F4F4F5] flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#18191D] border border-white/[0.08] flex items-center justify-center text-neutral-300">
                  <FileText className="w-4 h-4" />
                </div>
                <span>Today's Work Summary</span>
              </h2>
              <span
                className={`text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded border ${
                  hasReportToday
                    ? "bg-[#34D399]/10 text-[#34D399] border-[#34D399]/20"
                    : "bg-[#D97706]/10 text-[#D97706] border-[#D97706]/20"
                }`}
              >
                {hasReportToday ? "REPORT SUBMITTED" : "PENDING SUBMISSION"}
              </span>
            </div>

            {hasReportToday && data?.todayWorkReport ? (
              <div className="p-4 rounded-lg bg-[#0E0F12] border border-white/[0.07] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#F4F4F5]">{data.todayWorkReport.summary}</span>
                  <span className="text-[#A1A1AA] font-mono tabular-nums">
                    {data.todayWorkReport.hoursWorked ?? (user?.requiredDailyMinutes ? Math.round(user.requiredDailyMinutes / 60) : 8)} hrs logged
                  </span>
                </div>
                <p className="text-xs text-[#A1A1AA] line-clamp-2">
                  {data.todayWorkReport.workPerformed}
                </p>
                <div className="pt-2 flex justify-end">
                  <Link
                    href="/employee/work-reports"
                    className="text-xs font-medium text-neutral-300 hover:text-white flex items-center gap-1.5 transition-colors"
                  >
                    <span>Update Today's Report</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-[#0E0F12] border border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                <div className="text-xs text-[#A1A1AA]">
                  You have not submitted a work report for today yet. Logging your daily progress helps keep team deliverables aligned.
                </div>
                <Link href="/employee/work-reports">
                  <EpButton variant="primary" size="sm" icon={<PlusCircle className="w-3.5 h-3.5" />}>
                    Submit Report
                  </EpButton>
                </Link>
              </div>
            )}
          </m.div>
        </div>

        {/* Right Column: Quick Navigation, Announcements & Help */}
        <div className="space-y-6">
          {/* Quick Shortcuts */}
          <m.div
            variants={itemVariants}
            className="p-5 sm:p-6 rounded-xl bg-[#111215] border border-white/[0.07] space-y-3.5"
          >
            <h3 className="text-xs font-medium uppercase tracking-[0.06em] text-[#71717A]">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/employee/attendance"
                className="p-3.5 rounded-lg bg-[#0E0F12] hover:bg-[#18191D] border border-white/[0.07] hover:border-white/[0.14] transition-colors flex flex-col gap-1 text-left group"
              >
                <Clock className="w-4 h-4 text-neutral-300 group-hover:text-white transition-colors" />
                <span className="text-xs font-medium text-[#F4F4F5]">Attendance</span>
                <span className="text-[10px] text-[#71717A]">Punches & breaks</span>
              </Link>

              <Link
                href="/employee/calendar"
                className="p-3.5 rounded-lg bg-[#0E0F12] hover:bg-[#18191D] border border-white/[0.07] hover:border-white/[0.14] transition-colors flex flex-col gap-1 text-left group"
              >
                <Calendar className="w-4 h-4 text-neutral-300 group-hover:text-white transition-colors" />
                <span className="text-xs font-medium text-[#F4F4F5]">Calendar</span>
                <span className="text-[10px] text-[#71717A]">Schedule & holidays</span>
              </Link>

              <Link
                href="/employee/documents"
                className="p-3.5 rounded-lg bg-[#0E0F12] hover:bg-[#18191D] border border-white/[0.07] hover:border-white/[0.14] transition-colors flex flex-col gap-1 text-left group"
              >
                <FolderOpen className="w-4 h-4 text-neutral-300 group-hover:text-white transition-colors" />
                <span className="text-xs font-medium text-[#F4F4F5]">Documents</span>
                <span className="text-[10px] text-[#71717A]">Policies & files</span>
              </Link>

              <Link
                href="/employee/support"
                className="p-3.5 rounded-lg bg-[#0E0F12] hover:bg-[#18191D] border border-white/[0.07] hover:border-white/[0.14] transition-colors flex flex-col gap-1 text-left group"
              >
                <HelpCircle className="w-4 h-4 text-neutral-300 group-hover:text-white transition-colors" />
                <span className="text-xs font-medium text-[#F4F4F5]">Support</span>
                <span className="text-[10px] text-[#71717A]">Tickets & FAQs</span>
              </Link>
            </div>
          </m.div>

          {/* Recent Company Announcements */}
          <m.div
            variants={itemVariants}
            className="p-5 sm:p-6 rounded-xl bg-[#111215] border border-white/[0.07] space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-medium uppercase tracking-[0.06em] text-[#71717A] flex items-center gap-2">
                <Megaphone className="w-3.5 h-3.5 text-neutral-400" />
                <span>Announcements</span>
              </h3>
              <Link href="/employee/announcements" className="text-[11px] font-medium text-neutral-400 hover:text-white transition-colors">
                View all
              </Link>
            </div>

            <div className="space-y-2.5">
              {(data?.recentAnnouncements || []).length > 0 ? (
                (data?.recentAnnouncements || []).map((ann: any) => (
                  <Link
                    key={ann.id}
                    href="/employee/announcements"
                    className="block p-3.5 rounded-lg bg-[#0E0F12] hover:bg-[#18191D] border border-white/[0.07] hover:border-white/[0.14] transition-colors group"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-medium text-[#F4F4F5] group-hover:text-white transition-colors truncate">
                        {ann.title}
                      </span>
                      <span
                        className={`text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded ${
                          ann.priority === "URGENT" || ann.priority === "HIGH"
                            ? "bg-[#F87171]/10 text-[#F87171] border border-[#F87171]/20"
                            : "bg-[#18191D] text-[#A1A1AA] border border-white/[0.06]"
                        }`}
                      >
                        {ann.priority}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#A1A1AA] line-clamp-2">{ann.content}</p>
                    <span className="text-[10px] text-[#71717A] block mt-1.5 font-mono tabular-nums">
                      {ann.publishAt ? new Date(ann.publishAt).toLocaleDateString() : ""}
                    </span>
                  </Link>
                ))
              ) : (
                <div className="p-5 text-center text-xs text-[#71717A] border border-dashed border-white/[0.08] rounded-lg bg-[#0E0F12]/50">
                  No new announcements.
                </div>
              )}
            </div>
          </m.div>
        </div>
      </div>
    </m.div>
  );
}
