"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ShieldAlert, RotateCw, Crown } from "lucide-react";

export default function ExecutiveError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[ExecutiveError] Executive board view error:", error);
  }, [error]);

  return (
    <div className="p-8 sm:p-12 max-w-lg mx-auto text-center space-y-5">
      <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center mx-auto">
        <ShieldAlert className="w-6 h-6" />
      </div>

      <div className="space-y-1.5">
        <h2 className="text-lg font-bold text-white">
          Executive Telemetry Interrupted
        </h2>
        <p className="text-xs text-gray-400 leading-relaxed">
          {error.message || "Failed to load high-level governance telemetry or corporate overview."}
        </p>
      </div>

      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20 text-violet-400 text-xs font-semibold transition-colors"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Reload Board</span>
        </button>
        <Link
          href="/executive/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1e1e1e] hover:bg-[#2a2a2a] border border-white/10 text-gray-300 text-xs font-semibold transition-colors"
        >
          <Crown className="w-3.5 h-3.5" />
          <span>Executive Board</span>
        </Link>
      </div>
    </div>
  );
}
