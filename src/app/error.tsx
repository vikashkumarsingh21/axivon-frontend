"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[RootError] Unhandled application error:", error);
  }, [error]);

  return (
    <main
      role="alert"
      className="min-h-screen bg-[#0f0f0f] text-[#f4f4f5] flex items-center justify-center p-4 sm:p-6 font-sans"
    >
      <div className="w-full max-w-md bg-[#161513] rounded-2xl border border-[#2a2723] p-6 sm:p-8 text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-[#2a1f14] border border-[#e8a064]/25 text-[#e8a064] flex items-center justify-center mx-auto">
          <AlertTriangle className="w-7 h-7" aria-hidden />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-[#F3F5F7] tracking-tight">
            Something Went Wrong
          </h1>
          <p className="text-sm text-[#A7B0BC] leading-relaxed">
            An isolated error occurred while rendering this page. You can retry the view or return to the homepage.
          </p>
        </div>

        {error?.digest && (
          <div className="bg-[#11100e] border border-[#262420] rounded-lg p-2.5 text-xs font-mono text-[#A7B0BC] truncate">
            Incident Reference: {error.digest}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#e8a064] hover:bg-[#d4915c] text-[#0f0f0f] text-xs font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#2e2b26] hover:border-[#e8a064]/40 hover:bg-[#1c1a17] text-[#F3F5F7] text-xs font-semibold transition-colors"
          >
            <Home className="w-4 h-4" aria-hidden />
            <span>Go to Homepage</span>
          </Link>
        </div>

        <div className="border-t border-[#262420] pt-4 text-[11px] text-[#7E8997]">
          AXIVON TECHNOLOGIES &bull; System Recovery
        </div>
      </div>
    </main>
  );
}
