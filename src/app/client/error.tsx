"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCw, ArrowLeft } from "lucide-react";

export default function ClientError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[ClientError] Portal view error:", error);
  }, [error]);

  return (
    <div className="p-8 sm:p-12 max-w-lg mx-auto text-center space-y-5">
      <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto">
        <AlertCircle className="w-6 h-6" />
      </div>

      <div className="space-y-1.5">
        <h2 className="text-lg font-bold text-[#F3F5F7]">
          Unable to Load Client View
        </h2>
        <p className="text-xs text-[#7E8997] leading-relaxed">
          {error.message || "An issue occurred while loading your project workspace. Please try refreshing."}
        </p>
      </div>

      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 text-xs font-semibold transition-colors"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Reload View</span>
        </button>
        <Link
          href="/client/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B222B] hover:bg-[#252E3A] border border-[#29313B] text-[#A7B0BC] text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    </div>
  );
}
