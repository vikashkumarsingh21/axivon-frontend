"use client";

import { getErrorMessage, parseApiResponse } from "@/lib/errors/client";

import { useEffect, useState } from "react";
import * as m from "framer-motion/m";
import {
  CheckCircle2,
  Clock,
  Calendar,
  AlertCircle,
  Coffee,
  Play,
  Square,
  FileCheck,
  Send,
  X,
  Building2,
  ShieldCheck,
} from "lucide-react";
import { SkeletonCard } from "@/components/employee/SkeletonCard";
import { PageHeader } from "@/components/employee/PageHeader";
import { EpButton } from "@/components/employee/EpButton";
import { useAppMode } from "@/features/app-mode/useAppMode";
import { MobileEmployeeAttendance } from "@/components/mobile/employee/MobileEmployeeAttendance";
import { useInternshipStatus } from "@/components/employee/InternshipStatusContext";

function formatMinutes(mins: number): string {
  if (mins === undefined || mins === null) return "0h 0m";
  const isNegative = mins < 0;
  const abs = Math.abs(mins);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const str = `${h}h ${m}m`;
  return isNegative ? `-${str}` : str;
}

function formatTime(dt: string | null) {
  if (!dt) return "—";
  return new Date(dt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
}

function formatDateStr(dateVal: string | Date | null | undefined): string {
  if (!dateVal) return "—";
  if (typeof dateVal === "string") {
    const match = dateVal.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      const [year, month, day] = match[0].split("-").map(Number);
      const d = new Date(year, month - 1, day);
      return d.toLocaleDateString("en-IN", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    }
  }
  return new Date(dateVal).toLocaleDateString("en-IN", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AttendancePage() {
  const { isAppMode } = useAppMode();
  const { isInternshipCompleted } = useInternshipStatus();
  const [today, setToday] = useState<any>(null);
  const [policy, setPolicy] = useState<any>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [unregularizedMissed, setUnregularizedMissed] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Break modal state
  const [breakType, setBreakType] = useState("LUNCH");

  // Regularization modal state
  const [regModalOpen, setRegModalOpen] = useState(false);
  const [regDate, setRegDate] = useState("");
  const [regCheckIn, setRegCheckIn] = useState("09:00");
  const [regCheckOut, setRegCheckOut] = useState("18:00");
  const [regReason, setRegReason] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  const loadData = () => {
    setLoading(true);
    setError("");
    fetch("/api/v1/employee/attendance", {
        credentials: "include" })
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error(data?.error || `Server error (${res.status})`);
        }
        return data;
      })
      .then((data) => {
        if (data?.success) {
          setToday(data.today);
          setPolicy(data.policy);
          setRecords(data.records || []);
          setUnregularizedMissed(data.unregularizedMissedCheckouts || data.today?.unregularizedMissedCheckouts || []);
        } else {
          setError(data?.error || "Failed to load attendance");
        }
      })
      .catch((err: any) => setError(err.message || "Failed to load attendance"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      setToday((prev: any) => {
        if (!prev || !prev.checkInAt || prev.checkOutAt) return prev;
        // Never allow live ticker to run across past midnight
        const checkInDate = new Date(prev.checkInAt);
        const now = new Date();
        const isSameDay =
          checkInDate.getFullYear() === now.getFullYear() &&
          checkInDate.getMonth() === now.getMonth() &&
          checkInDate.getDate() === now.getDate();
        if (!isSameDay) return prev;

        const grossMs = Math.max(0, now.getTime() - checkInDate.getTime());
        const grossMins = Math.floor(grossMs / 60000);
        const netMins = Math.max(0, grossMins - (prev.breakMinutes || 0));
        const remMins = Math.max(0, (prev.requiredMinutes || 480) - netMins);
        return {
          ...prev,
          grossMinutes: grossMins,
          workedMinutes: netMins,
          netMinutes: netMins,
          remainingMinutes: remMins,
          differenceMinutes: netMins - (prev.requiredMinutes || 480),
        };
      });
    }, 20000);
    return () => clearInterval(interval);
  }, []);

  const handleAction = async (action: "check-in" | "check-out" | "break-start" | "break-end") => {
    setActionLoading(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/v1/employee/attendance", {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, breakType, notes: "" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(data) || "Action failed");
      setSuccessMsg(data.message || "Action updated successfully");
      loadData();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRegularizeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegLoading(true);
    setError("");
    try {
      const checkInISO = `${regDate}T${regCheckIn}:00.000Z`;
      const checkOutISO = `${regDate}T${regCheckOut}:00.000Z`;

      const res = await fetch("/api/v1/employee/attendance/regularize", {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: regDate,
          requestedCheckIn: checkInISO,
          requestedCheckOut: checkOutISO,
          reason: regReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(data) || "Failed to submit regularization");

      setSuccessMsg("Regularization request submitted successfully for review");
      setRegModalOpen(false);
      setRegReason("");
      loadData();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setRegLoading(false);
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "COMPLETE":
        return "bg-[#34D399]/10 text-[#34D399] border-[#34D399]/30";
      case "IN_PROGRESS":
        return "bg-[#34D399]/10 text-[#34D399] border-[#34D399]/30";
      case "INCOMPLETE":
        return "bg-[#F87171]/10 text-[#F87171] border-[#F87171]/30";
      case "HALF_DAY":
        return "bg-[#D97706]/10 text-[#D97706] border-[#D97706]/30";
      case "MISSED_CHECKOUT":
        return "bg-[#D97706]/15 text-[#D97706] border-[#D97706]/40";
      case "ON_LEAVE":
        return "bg-[#A1A1AA]/10 text-[#A1A1AA] border-[#A1A1AA]/30";
      case "HOLIDAY":
      case "WEEKLY_OFF":
        return "bg-[#18191D] text-[#A1A1AA] border-[white/[0.07]]";
      default:
        return "bg-[#18191D] text-[#71717A] border-[white/[0.07]]";
    }
  };

  if (loading) {
    if (isAppMode) {
      return (
        <div className="space-y-4 animate-pulse">
          <div className="h-44 rounded-2xl bg-[#111215] border border-[white/[0.07]]" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-20 rounded-xl bg-[#111215] border border-[white/[0.07]]" />
            <div className="h-20 rounded-xl bg-[#111215] border border-[white/[0.07]]" />
          </div>
          <div className="h-48 rounded-2xl bg-[#111215] border border-[white/[0.07]]" />
        </div>
      );
    }
    return (
      <div className="space-y-6 pb-24">
        <div className="animate-pulse h-10 bg-[#111215] border border-[white/[0.07]] rounded-xl w-1/3" />
        <div className="animate-pulse h-48 bg-[#111215] border border-[white/[0.07]] rounded-xl" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  const handleRegularizeDirect = async (regData: {
    date: string;
    requestedCheckIn: string;
    requestedCheckOut: string;
    reason: string;
  }) => {
    const res = await fetch("/api/v1/employee/attendance/regularize", {
        credentials: "include",
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(regData),
    });
    const resJson = await res.json();
    if (!res.ok) throw new Error(getErrorMessage(resJson) || "Failed to submit regularization");
    loadData();
  };

  if (isAppMode) {
    return (
      <MobileEmployeeAttendance
        today={today}
        policy={policy}
        records={records}
        unregularizedMissed={unregularizedMissed}
        onAction={handleAction}
        onRegularize={handleRegularizeDirect}
        isLoading={actionLoading}
      />
    );
  }

  const reqMins = today?.requiredMinutes ?? 480;
  const netMins = today?.netMinutes ?? today?.workedMinutes ?? 0;
  const remainingMinutes = Math.max(0, reqMins - netMins);
  const isTargetMet = netMins >= reqMins && reqMins > 0;
  const progressPercent = Math.min(100, Math.round((netMins / reqMins) * 100));

  return (
    <m.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 sm:space-y-8 pb-24"
    >
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        title="Attendance & Work Hours"
        subtitle="Track daily check-ins, breaks, required hours target, and submit regularization requests."
        action={
          <EpButton
            disabled={isInternshipCompleted}
            variant="secondary"
            size="md"
            icon={<FileCheck className="w-4 h-4 text-[#34D399]" />}
            onClick={() => {
              const yesterday = new Date();
              yesterday.setDate(yesterday.getDate() - 1);
              setRegDate(yesterday.toISOString().split("T")[0]);
              setRegModalOpen(true);
            }}
          >
            Request Regularization
          </EpButton>
        }
      />

      {/* ── Policy Banner ───────────────────────────────────────────── */}
      <div className="bg-[#111215] border border-[white/[0.07]] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-[#18191D] border border-[white/[0.07]] text-[#34D399] shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs uppercase tracking-wider text-[#34D399] font-semibold">
                Daily Work Window
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-[#18191D] text-[#F4F4F5] font-mono border border-[white/[0.07]]">
                {policy?.workWindowStart || "06:00 AM"} → {policy?.workWindowEnd || "11:00 PM"}
              </span>
            </div>
            <p className="text-xs text-[#71717A] mt-0.5" suppressHydrationWarning>
              Configured company attendance window. Assigned daily target:{" "}
              <strong className="text-[#F4F4F5]">{formatMinutes(reqMins)}</strong>.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#71717A]">
          <ShieldCheck className="w-4 h-4 text-[#34D399] shrink-0" />
          <span>
            Grace: <strong className="text-[#A1A1AA]">{policy?.graceMinutes || 15}m</strong> • Cutoff:{" "}
            <strong className="text-[#A1A1AA]">{policy?.cutoffTime || "11:00 PM"}</strong>
          </span>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-[#F87171]/10 border border-[#F87171]/25 text-[#F87171] rounded-xl flex items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={loadData}
            className="px-3 py-1.5 rounded-lg bg-[#F87171]/20 hover:bg-[#F87171]/30 text-[#F4F4F5] text-xs font-semibold transition-colors shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-[#34D399]/10 border border-[#34D399]/25 text-[#34D399] rounded-xl flex items-center gap-3 text-sm">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ── Missed Check-Out Alert Banner ──────────────────────────── */}
      {unregularizedMissed.length > 0 && (
        <div className="space-y-3">
          {unregularizedMissed.map((missed: any) => {
            const missedDateStr = formatDateStr(missed.date);
            const rawDateStr =
              typeof missed.date === "string"
                ? missed.date.split("T")[0]
                : new Date(missed.date).toISOString().split("T")[0];
            const checkInTimeStr = missed.checkInAt
              ? new Date(missed.checkInAt).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                })
              : "09:00";
            return (
              <div
                key={missed.id}
                className="p-4 bg-[#D97706]/10 border border-[#D97706]/30 text-[#F4F4F5] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[#F4F4F5]">
                      You did not check out on <span className="text-[#D97706]">{missedDateStr}</span>.
                    </p>
                    <p className="text-xs text-[#71717A] mt-0.5" suppressHydrationWarning>
                      Request a correction so your hours are counted.
                    </p>
                  </div>
                </div>
                <EpButton
            disabled={isInternshipCompleted}
                  variant="secondary"
                  size="sm"
                  icon={<FileCheck className="w-3.5 h-3.5 text-[#D97706]" />}
                  onClick={() => {
                    setRegDate(rawDateStr);
                    setRegCheckIn(checkInTimeStr);
                    setRegCheckOut("18:00");
                    setRegReason("Forgot to check out at the end of the day");
                    setRegModalOpen(true);
                  }}
                >
                  Request correction
                </EpButton>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Today Live Session Card ─────────────────────────────────── */}
      <div className="p-5 sm:p-6 rounded-xl bg-[#111215] border border-[white/[0.07]] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[white/[0.07]] pb-5">
          <div>
            <h2 className="text-lg font-semibold text-[#F4F4F5] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#34D399]" />
              <span>Today's Live Punch & Session</span>
            </h2>
            <p className="text-xs text-[#71717A] mt-0.5" suppressHydrationWarning>
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`px-3 py-1 text-xs font-semibold rounded-full border ${statusColor(
                today?.status
              )}`}
            >
              {today?.isOnBreak
                ? "ON BREAK"
                : today?.isWorking
                ? "WORKING LIVE"
                : today?.status || "NOT STARTED"}
            </span>

            {/* Check-In Button */}
            {!isInternshipCompleted && !today?.checkInAt && (
              <EpButton
            disabled={isInternshipCompleted}
                variant="primary"
                size="md"
                loading={actionLoading}
                icon={<Play className="w-4 h-4 fill-current" />}
                onClick={() => handleAction("check-in")}
              >
                Check In Now
              </EpButton>
            )}

            {/* Break Controls */}
            {!isInternshipCompleted && today?.checkInAt && !today?.checkOutAt && !today?.isOnBreak && (
              <div className="flex items-center gap-2">
                <select
                  value={breakType}
                  onChange={(e) => setBreakType(e.target.value)}
                  className="bg-[#18191D] border border-[white/[0.07]] text-[#F4F4F5] text-xs rounded-lg px-2.5 py-2 focus:outline-hidden focus:border-white/20"
                >
                  <option value="LUNCH">Lunch Break</option>
                  <option value="TEA">Tea / Coffee</option>
                  <option value="PERSONAL">Personal Break</option>
                  <option value="OTHER">Short Break</option>
                </select>
                <EpButton
            disabled={isInternshipCompleted}
                  variant="secondary"
                  size="md"
                  loading={actionLoading}
                  icon={<Coffee className="w-3.5 h-3.5 text-[#D97706]" />}
                  onClick={() => handleAction("break-start")}
                >
                  Take Break
                </EpButton>
              </div>
            )}

            {/* Resume from Break */}
            {!isInternshipCompleted && today?.isOnBreak && (
              <EpButton
            disabled={isInternshipCompleted}
                variant="primary"
                size="md"
                loading={actionLoading}
                icon={<Play className="w-3.5 h-3.5 fill-current" />}
                onClick={() => handleAction("break-end")}
              >
                Resume Work
              </EpButton>
            )}

            {/* Check-Out Button */}
            {!isInternshipCompleted && today?.checkInAt && !today?.checkOutAt && (
              <EpButton
            disabled={isInternshipCompleted}
                variant="danger"
                size="md"
                loading={actionLoading}
                icon={<Square className="w-3.5 h-3.5 fill-current" />}
                onClick={() => handleAction("check-out")}
              >
                Check Out
              </EpButton>
            )}
          </div>
        </div>

        {/* Target Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#71717A]">
              Target Progress ({formatMinutes(netMins)} / {formatMinutes(reqMins)})
            </span>
            <span
              className={`font-semibold ${
                netMins >= reqMins ? "text-[#34D399]" : "text-[#34D399]"
              }`}
            >
              {progressPercent}% Completed
            </span>
          </div>
          <div className="h-2 w-full bg-[#0E0F12] rounded-full overflow-hidden border border-[white/[0.07]]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                netMins >= reqMins
                  ? "bg-[#34D399]"
                  : "bg-[#34D399]"
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
          <div className="p-4 rounded-lg bg-[#0E0F12]/60 border border-[white/[0.07]] space-y-1">
            <span className="text-[11px] text-[#71717A] uppercase tracking-wider font-semibold">
              Required Target
            </span>
            <div className="text-xl font-semibold text-[#F4F4F5]">{formatMinutes(reqMins)}</div>
            <p className="text-[10px] text-[#71717A]">Company Standard</p>
          </div>

          <div className="p-4 rounded-lg bg-[#0E0F12]/60 border border-[white/[0.07]] space-y-1">
            <span className="text-[11px] text-[#71717A] uppercase tracking-wider font-semibold">
              Net Worked Time
            </span>
            <div className="text-xl font-semibold text-[#34D399] font-mono">
              {formatMinutes(netMins)}
            </div>
            <p className="text-[10px] text-[#71717A]">Gross - Breaks</p>
          </div>

          <div className="p-4 rounded-lg bg-[#0E0F12]/60 border border-[white/[0.07]] space-y-1">
            <span className="text-[11px] text-[#71717A] uppercase tracking-wider font-semibold">
              Break Time
            </span>
            <div className="text-xl font-semibold text-[#D97706] font-mono">
              {formatMinutes(today?.breakMinutes || 0)}
            </div>
            <p className="text-[10px] text-[#71717A]">
              {today?.breaks?.length || 0} session(s)
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#0E0F12]/60 border border-[white/[0.07]] space-y-1">
            <span className="text-[11px] text-[#71717A] uppercase tracking-wider font-semibold">
              Remaining Target
            </span>
            <div
              className={`text-xl font-semibold font-mono ${
                isTargetMet ? "text-[#34D399]" : "text-[#D97706]"
              }`}
            >
              {isTargetMet ? "0h 0m (Met)" : formatMinutes(remainingMinutes)}
            </div>
            <p className="text-[10px] text-[#71717A]">Target balance</p>
          </div>

          <div className="p-4 rounded-lg bg-[#0E0F12]/60 border border-[white/[0.07]] space-y-1">
            <span className="text-[11px] text-[#71717A] uppercase tracking-wider font-semibold">
              Check In / Out
            </span>
            <div className="text-sm font-semibold text-[#F4F4F5] mt-1 font-mono">
              {today?.checkInAt ? formatTime(today.checkInAt) : "—"}{" "}
              <span className="text-[#71717A]">→</span>{" "}
              {today?.checkOutAt ? (
                formatTime(today.checkOutAt)
              ) : today?.checkInAt ? (
                <span className="text-[#34D399]">Active</span>
              ) : (
                "—"
              )}
            </div>
            <p className="text-[10px] text-[#71717A]">
              {today?.isLate ? (
                <span className="text-[#F87171] font-medium">Late Arrival</span>
              ) : (
                "On-time arrival"
              )}
            </p>
          </div>
        </div>
      </div>

      {/* ── Attendance History Log ──────────────────────────────────── */}
      <div className="p-5 sm:p-6 rounded-xl bg-[#111215] border border-[white/[0.07]] space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#F4F4F5] flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#34D399]" />
            <span>Attendance History (Last 60 Days)</span>
          </h2>
          <span className="text-xs text-[#71717A]">{records.length} records</span>
        </div>

        {records.length === 0 ? (
          <div className="text-sm text-[#71717A] py-8 text-center border border-dashed border-[white/[0.07]] rounded-xl bg-[#0E0F12]/50">
            {error ? "Unable to load attendance records due to server error." : "No attendance records found for this period."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-xs text-[#A1A1AA]">
              <thead className="bg-[#0E0F12] text-[11px] text-[#71717A] uppercase tracking-wider border-b border-[white/[0.07]]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Check In</th>
                  <th className="py-3 px-4 font-semibold">Check Out</th>
                  <th className="py-3 px-4 font-semibold">Gross</th>
                  <th className="py-3 px-4 font-semibold">Breaks</th>
                  <th className="py-3 px-4 font-semibold">Net Worked</th>
                  <th className="py-3 px-4 font-semibold">Daily Target</th>
                  <th className="py-3 px-4 font-semibold">Shortfall / Overtime</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[white/[0.07]]">
                {records.map((r: any) => (
                  <tr key={r.id} className="hover:bg-[#18191D]/50 transition-colors">
                    <td className="py-3.5 px-4 font-medium text-[#F4F4F5]">
                      {formatDateStr(r.date)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#F4F4F5]">
                      {r.checkInAt ? formatTime(r.checkInAt) : "—"}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#F4F4F5]">
                      {r.checkOutAt ? (
                        formatTime(r.checkOutAt)
                      ) : r.status === "MISSED_CHECKOUT" ? (
                        <span className="text-[#D97706] font-medium">Check-out missed</span>
                      ) : r.checkInAt ? (
                        "Active"
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#71717A]">
                      {r.status === "MISSED_CHECKOUT" ? "—" : formatMinutes(r.grossMinutes || r.workedMinutes)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#D97706]">
                      {formatMinutes(r.breakMinutes || 0)}
                    </td>
                    <td className="py-3.5 px-4 text-[#34D399] font-semibold font-mono">
                      {r.status === "MISSED_CHECKOUT" && (r.workedMinutes === null || r.workedMinutes === undefined) ? (
                        <span className="text-[#71717A] font-normal italic">Pending correction</span>
                      ) : (
                        formatMinutes(r.workedMinutes)
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#71717A]">
                      {formatMinutes(r.requiredMinutes)}
                    </td>
                    <td
                      className={`py-3.5 px-4 font-semibold font-mono ${
                        r.differenceMinutes >= 0 ? "text-[#34D399]" : "text-[#F87171]"
                      }`}
                    >
                      {r.status === "MISSED_CHECKOUT" && (r.differenceMinutes === null || r.differenceMinutes === undefined)
                        ? "—"
                        : formatMinutes(r.differenceMinutes)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold border uppercase tracking-wider ${statusColor(
                          r.status
                        )}`}
                      >
                        {r.status === "MISSED_CHECKOUT" ? "Check-out pending" : r.status}
                      </span>
                      {r.status === "MISSED_CHECKOUT" && (
                        r.regularization ? (
                          <span
                            className={`block text-[10px] mt-1 font-medium ${
                              r.regularization.status === "APPROVED"
                                ? "text-[#34D399]"
                                : r.regularization.status === "REJECTED"
                                ? "text-[#F87171]"
                                : "text-[#D97706]"
                            }`}
                          >
                            {r.regularization.status === "APPROVED"
                              ? "Regularized"
                              : r.regularization.status === "REJECTED"
                              ? "Correction Rejected"
                              : "Correction Pending"}
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              const rawDateStr =
                                typeof r.date === "string"
                                  ? r.date.split("T")[0]
                                  : new Date(r.date).toISOString().split("T")[0];
                              const checkInTimeStr = r.checkInAt
                                ? new Date(r.checkInAt).toLocaleTimeString("en-IN", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: false,
                                  })
                                : "09:00";
                              setRegDate(rawDateStr);
                              setRegCheckIn(checkInTimeStr);
                              setRegCheckOut("18:00");
                              setRegReason("Forgot to check out at the end of the day");
                              setRegModalOpen(true);
                            }}
                            className="mt-1 block text-[10px] text-[#D97706] hover:underline font-semibold cursor-pointer"
                          >
                            Request correction →
                          </button>
                        )
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Regularization Request Modal ────────────────────────────── */}
      {regModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-[#111215] border border-[white/[0.07]] rounded-xl w-full max-w-lg flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[white/[0.07]] bg-[#0E0F12]">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#34D399]" />
                <h3 className="text-base font-semibold text-[#F4F4F5]">
                  Attendance Regularization Request
                </h3>
              </div>
              <button
                onClick={() => setRegModalOpen(false)}
                className="p-1 rounded-lg text-[#71717A] hover:text-[#F4F4F5] hover:bg-[#18191D] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegularizeSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                  Target Date <span className="text-[#F87171]">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={regDate}
                  onChange={(e) => setRegDate(e.target.value)}
                  className="w-full bg-[#18191D] border border-[white/[0.07]] rounded-lg px-3 py-2 text-sm text-[#F4F4F5] focus:outline-hidden focus:border-white/20 focus:ring-1 focus:ring-0"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                    Requested Check-In <span className="text-[#F87171]">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={regCheckIn}
                    onChange={(e) => setRegCheckIn(e.target.value)}
                    className="w-full bg-[#18191D] border border-[white/[0.07]] rounded-lg px-3 py-2 text-sm text-[#F4F4F5] focus:outline-hidden focus:border-white/20 focus:ring-1 focus:ring-0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                    Requested Check-Out <span className="text-[#F87171]">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={regCheckOut}
                    onChange={(e) => setRegCheckOut(e.target.value)}
                    className="w-full bg-[#18191D] border border-[white/[0.07]] rounded-lg px-3 py-2 text-sm text-[#F4F4F5] focus:outline-hidden focus:border-white/20 focus:ring-1 focus:ring-0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                  Reason for Regularization <span className="text-[#F87171]">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={regReason}
                  onChange={(e) => setRegReason(e.target.value)}
                  placeholder="Explain why the punch was missed or hours were incomplete (e.g. Client meeting off-site, power outage, technical issue)..."
                  className="w-full bg-[#18191D] border border-[white/[0.07]] rounded-lg px-3 py-2.5 text-xs text-[#F4F4F5] placeholder:text-[neutral-500] focus:outline-hidden focus:border-white/20 focus:ring-1 focus:ring-0 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t border-[white/[0.07]]">
                <EpButton
            disabled={isInternshipCompleted}
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setRegModalOpen(false)}
                >
                  Cancel
                </EpButton>
                <EpButton
            disabled={isInternshipCompleted}
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={regLoading}
                  icon={<Send className="w-3.5 h-3.5" />}
                >
                  Submit Request
                </EpButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </m.div>
  );
}
