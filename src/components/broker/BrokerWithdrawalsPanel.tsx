"use client";

import { useEffect, useState } from "react";
import { Clock, CheckCircle2, AlertCircle, Wallet } from "lucide-react";
import Link from "next/link";
import { BrokerCard } from "./BrokerCard";
import { BrokerButton } from "./BrokerButton";
import { getErrorMessage } from "@/lib/errors/client";
import { fetchCachedJson, invalidateApiCache } from "@/lib/public-api-cache";

interface WithdrawalItem {
  id: string;
  referenceCode: string;
  amount: number;
  currency: string;
  payoutMethodType: "BANK" | "UPI";
  status: string;
  slaDueAt: string;
  requestedAt: string;
  transactionRef?: string | null;
  rejectionReason?: string | null;
}

export function BrokerWithdrawalsPanel() {
  const [totalEarned, setTotalEarned] = useState(0);
  const [lockedPending, setLockedPending] = useState(0);
  const [totalWithdrawn, setTotalWithdrawn] = useState(0);
  const [availableBalance, setAvailableBalance] = useState(0);
  const [withdrawals, setWithdrawals] = useState<WithdrawalItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [amount, setAmount] = useState("");
  const [methodType, setMethodType] = useState<"BANK" | "UPI">("BANK");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const loadWithdrawals = async () => {
    try {
      setLoading(true);
      const json = await fetchCachedJson<any>("/api/v1/broker/withdrawals", {
        ttlMs: 30_000,
        credentials: "include",
      });
      if (json?.data) {
        setTotalEarned(json.data.totalEarned || 0);
        setLockedPending(json.data.lockedPending || 0);
        setTotalWithdrawn(json.data.totalWithdrawn || 0);
        setAvailableBalance(json.data.availableBalance || 0);
        setWithdrawals(json.data.withdrawals || []);
      }
    } catch {
      // Ignore load errors
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWithdrawals();
  }, []);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setFeedback({ type: "error", message: "Enter a valid withdrawal amount." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/broker/withdrawals", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: numAmount, payoutMethodType: methodType }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(json));
      invalidateApiCache("/api/v1/broker/withdrawals");
      setAmount("");
      setFeedback({ type: "success", message: json.message || "Withdrawal requested." });
      await loadWithdrawals();
    } catch (err: any) {
      setFeedback({ type: "error", message: err?.message || "Failed to request withdrawal." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BrokerCard
      title="Commission Withdrawals (48-Hour SLA)"
      subtitle="Withdraw available commission to your configured Bank Account or UPI/QR destination"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[#0E1013] border border-[#22262D]">
            <div className="text-[#8B94A1]">Total Earned</div>
            <div className="mt-1 font-mono font-bold text-[#E6E8EB]">
              ₹{totalEarned.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#0E1013] border border-[#22262D]">
            <div className="text-[#8B94A1]">Locked (Pending)</div>
            <div className="mt-1 font-mono font-bold text-amber-400">
              ₹{lockedPending.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#0E1013] border border-[#22262D]">
            <div className="text-[#8B94A1]">Withdrawn</div>
            <div className="mt-1 font-mono font-bold text-emerald-400">
              ₹{totalWithdrawn.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#0E1013] border border-[#C2A878]/30">
            <div className="text-[#8B94A1]">Available Balance</div>
            <div className="mt-1 font-mono font-bold text-[#C2A878]">
              ₹{availableBalance.toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        {feedback && (
          <div
            className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
              feedback.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                : "bg-red-500/10 border-red-500/25 text-red-300"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <form onSubmit={handleWithdraw} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-[11px] text-[#8B94A1] mb-1">Amount (INR)</label>
            <input
              type="number"
              min="1"
              max={availableBalance > 0 ? availableBalance : undefined}
              placeholder="e.g. 10000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0E1013] border border-[#22262D] text-xs text-[#E6E8EB]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#8B94A1] mb-1">Payout Destination</label>
            <select
              value={methodType}
              onChange={(e) => setMethodType(e.target.value as "BANK" | "UPI")}
              className="w-full px-3 py-2 rounded-lg bg-[#0E1013] border border-[#22262D] text-xs text-[#E6E8EB]"
            >
              <option value="BANK">Configured Bank Account</option>
              <option value="UPI">Configured UPI / QR</option>
            </select>
          </div>
          <BrokerButton
            type="submit"
            disabled={submitting || availableBalance <= 0}
            icon={<Wallet className="w-3.5 h-3.5" />}
          >
            {submitting ? "Submitting..." : "Request Withdrawal"}
          </BrokerButton>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8B94A1]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#C2A878]" />
            <span>Payout timeline: settled within 48 hours of request submission.</span>
          </span>
          <Link href="/broker/profile" className="text-[#C2A878] hover:underline">
            Manage Bank / UPI in Settings
          </Link>
        </div>

        {!loading && withdrawals.length > 0 && (
          <div className="overflow-x-auto border border-[#22262D] rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0E1013] text-[#8B94A1] border-b border-[#22262D]">
                <tr>
                  <th className="px-3 py-2">Ref</th>
                  <th className="px-3 py-2">Amount</th>
                  <th className="px-3 py-2">Method</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">48h SLA Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#22262D] text-[#E6E8EB]">
                {withdrawals.map((w) => (
                  <tr key={w.id}>
                    <td className="px-3 py-2 font-mono">{w.referenceCode}</td>
                    <td className="px-3 py-2 font-mono">₹{w.amount.toLocaleString("en-IN")}</td>
                    <td className="px-3 py-2">{w.payoutMethodType}</td>
                    <td className="px-3 py-2">{w.status}</td>
                    <td className="px-3 py-2 text-[#8B94A1]">
                      {new Date(w.slaDueAt).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </BrokerCard>
  );
}
