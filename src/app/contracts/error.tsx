"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FileText, RotateCcw, Home } from "lucide-react";

export default function ContractsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[ContractsError] Service contract portal exception:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-xl p-6 sm:p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center mx-auto shadow-xs">
          <FileText className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">
            Contract Portal Error
          </h1>
          <p className="text-xs text-[#64748B] leading-relaxed">
            {error.message || "We could not securely retrieve this digital contract. The signature token may be invalid or expired."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold shadow-md transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reload Document</span>
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#334155] text-xs font-semibold transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Go to Homepage</span>
          </Link>
        </div>

        <div className="border-t border-[#F1F5F9] pt-4 text-[11px] text-[#94A3B8]">
          AXIVON TECHNOLOGIES &bull; Official Legal &amp; Digital Signature Vault
        </div>
      </div>
    </div>
  );
}
