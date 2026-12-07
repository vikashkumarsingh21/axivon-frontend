"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, ShieldCheck, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { getClientApiUrl } from "@/lib/public-api-cache";

export default function SandboxCheckoutPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [payment, setPayment] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(getClientApiUrl(`/api/v1/public/pay/${token}`));
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.error || "Failed to load payment");
        if (!json.data?.sandboxCheckoutEnabled) {
          router.replace(`/pay/${encodeURIComponent(token)}`);
          return;
        }
        setPayment(json.data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router, token]);

  const handleSimulatePayment = async () => {
    try {
      setProcessing(true);
      setError(null);
      const res = await fetch(getClientApiUrl(`/api/v1/public/pay/${token}/simulate-success`), {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Simulation failed");

      // Redirect back to the branded pay page, which will now show the paid state & invoice download!
      router.push(`/pay/${token}`);
    } catch (err: any) {
      setError(err.message);
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0D10] text-[#F3F5F7] flex items-center justify-center p-4">
        <div className="w-8 h-8 border-2 border-[#e8a064] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="min-h-screen bg-[#0B0D10] text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#141820] border border-[#222730] rounded-2xl p-6 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
          <h2 className="text-lg font-bold">Checkout Unavailable</h2>
          <p className="text-xs text-[#7E8997]">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0D10] text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#141820] border border-[#29313B] rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-[#222730]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#e8a064]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#e8a064]">
              {payment.gateway} Sandbox Checkout
            </span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
            TEST MODE
          </span>
        </div>

        <div className="space-y-1">
          <p className="text-xs text-[#7E8997]">Payable Amount</p>
          <div className="text-3xl font-extrabold text-white">
            <span className="text-[#e8a064]">{payment.currency}</span> {payment.amount.toLocaleString("en-IN")}
          </div>
          <p className="text-xs text-[#A7B0BC] pt-1 font-medium">{payment.label}</p>
        </div>

        <div className="p-4 rounded-xl bg-[#0e1217] border border-[#222730] space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-[#7E8997]">Project:</span>
            <span className="text-white">{payment.project.title}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#7E8997]">Payer:</span>
            <span className="text-white">{payment.client?.fullName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#7E8997]">Gateway:</span>
            <span className="text-sky-400 font-semibold">{payment.gateway}</span>
          </div>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            disabled={processing}
            onClick={handleSimulatePayment}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-emerald-500 text-zinc-950 hover:bg-emerald-400 transition-all disabled:opacity-50 shadow-lg shadow-emerald-500/20"
          >
            {processing ? (
              <>
                <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                <span>Authorizing Settlement...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Simulate Successful Payment</span>
              </>
            )}
          </button>

          <a
            href={`/pay/${token}`}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs text-[#7E8997] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Pay Page</span>
          </a>
        </div>
      </div>
    </div>
  );
}
