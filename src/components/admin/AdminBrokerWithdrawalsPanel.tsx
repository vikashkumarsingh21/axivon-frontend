"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, X, Clock, AlertCircle } from "lucide-react";
import { getErrorMessage } from "@/lib/errors/client";
import { fetchCachedJson, invalidateApiCache } from "@/lib/public-api-cache";

interface AdminWithdrawal {
  id: string;
  referenceCode: string;
  amount: number;
  currency: string;
  payoutMethodType: string;
  payoutSnapshot: any;
  status: string;
  slaDueAt: string;
  requestedAt: string;
  transactionRef?: string | null;
  brokerProfile?: {
    user?: { name?: string; email?: string };
  };
}

export function AdminBrokerWithdrawalsPanel() {
  const [items, setItems] = useState<AdminWithdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async (forceRefresh = false) => {
    try {
      setLoading(true);
      setError(null);
      if (forceRefresh) {
        invalidateApiCache("/api/v1/admin/broker-withdrawals");
      }
      const json = await fetchCachedJson<any>("/api/v1/admin/broker-withdrawals", {
        ttlMs: 30_000,
        credentials: "include",
      });
      setItems(json.data || []);
    } catch (err: any) {
      setError(err?.message || "Failed to load withdrawal requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAction = async (id: string, action: "APPROVE" | "COMPLETE" | "REJECT") => {
    let transactionRef: string | undefined;
    let rejectionReason: string | undefined;

    if (action === "COMPLETE") {
      transactionRef = window.prompt("Enter UTR / Transaction Reference (optional):") || undefined;
    } else if (action === "REJECT") {
      const reason = window.prompt("Enter rejection reason:");
      if (!reason) return;
      rejectionReason = reason;
    }

    try {
      setBusyId(id);
      const res = await fetch(`/api/v1/admin/broker-withdrawals/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, transactionRef, rejectionReason }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(json));
      await load(true);
    } catch (err: any) {
      setError(err?.message || "Action failed.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="bg-[#111317] border border-white/[0.08] rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">Broker Withdrawal Requests (48h SLA)</h3>
          <p className="text-xs text-neutral-400">
            Review, approve, and settle partner withdrawal requests within the 48-hour SLA.
          </p>
        </div>
        <button
          type="button"
          onClick={() => load(true)}
          className="px-3 py-1.5 text-xs rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-neutral-200 border border-white/[0.08]"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="text-xs text-neutral-400">Loading withdrawal requests...</div>
      ) : items.length === 0 ? (
        <div className="text-xs text-neutral-400">No broker withdrawal requests yet.</div>
      ) : (
        <div className="overflow-x-auto border border-white/[0.08] rounded-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.03] text-neutral-400 border-b border-white/[0.08]">
              <tr>
                <th className="px-3 py-2">Ref</th>
                <th className="px-3 py-2">Broker</th>
                <th className="px-3 py-2">Amount</th>
                <th className="px-3 py-2">Destination</th>
                <th className="px-3 py-2">48h SLA Due</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-neutral-200">
              {items.map((w) => (
                <tr key={w.id}>
                  <td className="px-3 py-2.5 font-mono">{w.referenceCode}</td>
                  <td className="px-3 py-2.5">
                    <div>{w.brokerProfile?.user?.name || "Partner"}</div>
                    <div className="text-[11px] text-neutral-500">{w.brokerProfile?.user?.email}</div>
                  </td>
                  <td className="px-3 py-2.5 font-mono font-semibold">
                    ₹{w.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-3 py-2.5 text-[11px] text-neutral-300">
                    {w.payoutMethodType === "BANK"
                      ? `${w.payoutSnapshot?.bankName || "Bank"} (${w.payoutSnapshot?.accountNumberMasked || ""})`
                      : `UPI: ${w.payoutSnapshot?.upiId || "QR"}`}
                  </td>
                  <td className="px-3 py-2.5 text-[11px] text-neutral-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(w.slaDueAt).toLocaleString("en-IN")}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">{w.status}</td>
                  <td className="px-3 py-2.5 text-right space-x-1.5">
                    {w.status === "PENDING" && (
                      <button
                        type="button"
                        disabled={busyId === w.id}
                        onClick={() => handleAction(w.id, "APPROVE")}
                        className="px-2 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200 text-[11px]"
                      >
                        Approve
                      </button>
                    )}
                    {(w.status === "PENDING" || w.status === "APPROVED") && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === w.id}
                          onClick={() => handleAction(w.id, "COMPLETE")}
                          className="px-2 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-[11px] inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Mark Paid
                        </button>
                        <button
                          type="button"
                          disabled={busyId === w.id}
                          onClick={() => handleAction(w.id, "REJECT")}
                          className="px-2 py-1 rounded bg-red-600/20 hover:bg-red-600/30 text-red-300 text-[11px] inline-flex items-center gap-1"
                        >
                          <X className="w-3 h-3" />
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
