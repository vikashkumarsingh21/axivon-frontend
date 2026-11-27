"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCw, LayoutDashboard } from "lucide-react";

export default function ManagerError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[ManagerError] Department management view error:", error);
  }, [error]);

  return (
    <div className="p-8 sm:p-12 max-w-lg mx-auto text-center space-y-5">
      <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
        <AlertCircle className="w-6 h-6" />
      </div>

      <div className="space-y-1.5">
        <h2 className="text-lg font-bold text-white">
          Department Portal Exception
        </h2>
        <p className="text-xs text-gray-400 leading-relaxed">
          {error.message || "Failed to load department operational records. Please try reloading."}
        </p>
      </div>

      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-400 text-xs font-semibold transition-colors"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Reload View</span>
        </button>
        <Link
          href="/manager/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1e1e1e] hover:bg-[#2a2a2a] border border-white/10 text-gray-300 text-xs font-semibold transition-colors"
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          <span>Manager Dashboard</span>
        </Link>
      </div>
    </div>
  );
}
