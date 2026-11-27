import { Loader2, ShieldCheck } from "lucide-react";

export default function PayLoading() {
  return (
    <div className="min-h-screen bg-[#0A0D12] text-[#F3F5F7] flex flex-col items-center justify-center p-6 space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
      <div className="text-center space-y-1">
        <h2 className="text-sm font-bold text-white tracking-wide">
          Connecting to Secure Gateway...
        </h2>
        <p className="text-xs text-gray-500 flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Axivon Technologies Verified Checkout</span>
        </p>
      </div>
    </div>
  );
}
