import { Loader2, ShieldCheck } from "lucide-react";

export default function ContractsLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col items-center justify-center p-6 space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center shadow-xs">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
      <div className="text-center space-y-1">
        <h2 className="text-sm font-bold text-[#0F172A] tracking-wide">
          Verifying Digital Legal Contract...
        </h2>
        <p className="text-xs text-[#64748B] flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[#6D28D9]" />
          <span>Axivon Technologies Official Document Portal</span>
        </p>
      </div>
    </div>
  );
}
