"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Handshake, RotateCcw, Home } from "lucide-react";

export default function PartnerPortalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[PartnerPortalError] Partner dashboard exception:", error);
  }, [error]);

  return (
    <div className="p-8 sm:p-12 max-w-lg mx-auto text-center space-y-5">
      <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
        <Handshake className="w-6 h-6" />
      </div>

      <div className="space-y-1.5">
        <h2 className="text-lg font-bold text-white">
          Partner Portal Exception
        </h2>
        <p className="text-xs text-gray-400 leading-relaxed">
          {error.message || "Failed to load partner earnings or referral pipeline records."}
        </p>
      </div>

      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 text-xs font-semibold transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reload Portal</span>
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1e1e1e] hover:bg-[#2a2a2a] border border-white/10 text-gray-300 text-xs font-semibold transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
      </div>
    </div>
  );
}
