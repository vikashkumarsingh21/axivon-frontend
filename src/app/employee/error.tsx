"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, LayoutDashboard, ArrowLeft } from "lucide-react";

export default function EmployeeError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[EmployeePortalError] Caught unhandled portal error:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4 sm:p-6 bg-[#09090B] text-[#F4F4F5]">
      <div className="w-full max-w-md bg-[#111215] border border-white/[0.08] rounded-2xl p-6 sm:p-8 text-center space-y-6 shadow-2xl">
        <div className="w-14 h-14 rounded-2xl bg-[#18191D] border border-white/[0.08] text-[#D97706] flex items-center justify-center mx-auto shadow-xs">
          <AlertTriangle className="w-6 h-6 text-[#D97706]" />
        </div>

        <div className="space-y-2">
          <h1 className="text-lg sm:text-xl font-semibold text-[#F4F4F5] tracking-tight">
            Portal Exception Encountered
          </h1>
          <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
            An isolated error occurred while rendering your workspace view. Your session and logged attendance records remain secure.
          </p>
        </div>

        {error?.digest && (
          <div className="bg-[#18191D] border border-white/[0.06] rounded-lg p-2.5 text-[11px] font-mono text-[#71717A] truncate">
            Incident Reference: {error.digest}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-semibold shadow-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reload View</span>
          </button>
          <Link
            href="/employee/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#18191D] border border-white/[0.08] hover:bg-[#22242A] text-neutral-200 text-xs font-semibold transition-colors"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
