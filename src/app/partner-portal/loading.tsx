import { Loader2 } from "lucide-react";

export default function PartnerPortalLoading() {
  return (
    <div className="p-16 flex flex-col items-center justify-center space-y-3">
      <Loader2 className="w-7 h-7 text-emerald-400 animate-spin" />
      <p className="text-xs text-gray-400 font-medium tracking-wide">
        Loading Partner Network Portal...
      </p>
    </div>
  );
}
