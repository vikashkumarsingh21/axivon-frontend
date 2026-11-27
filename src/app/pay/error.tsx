"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CreditCard, RotateCcw, Home } from "lucide-react";

export default function PayError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[PayError] Payment checkout gateway exception:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#0A0D12] text-[#F3F5F7] flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md bg-[#12161F] rounded-2xl border border-white/10 shadow-2xl p-6 sm:p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto shadow-xs">
          <CreditCard className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-white tracking-tight">
            Checkout Session Error
          </h1>
          <p className="text-xs text-gray-400 leading-relaxed">
            {error.message || "We could not securely initialize or verify this payment request. The link may have expired or settled."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-bold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry Payment</span>
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-gray-300 text-xs font-semibold transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Go to Homepage</span>
          </Link>
        </div>

        <div className="border-t border-white/5 pt-4 text-[11px] text-gray-500">
          AXIVON TECHNOLOGIES &bull; Secured by 256-Bit SSL Encryption
        </div>
      </div>
    </div>
  );
}
