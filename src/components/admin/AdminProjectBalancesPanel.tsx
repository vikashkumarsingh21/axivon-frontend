"use client";

import { useEffect, useState } from "react";
import { Send, AlertCircle, CheckCircle2, FileText, X } from "lucide-react";
import { getErrorMessage } from "@/lib/errors/client";
import { fetchCachedJson, invalidateApiCache } from "@/lib/public-api-cache";
import { openVaultDocument } from "@/lib/vault";

interface ProjectBalanceItem {
  id: string;
  title: string;
  status: string;
  quotedAmount: number;
  paidAmount: number;
  remainingBalance: number;
  paymentStatus: string;
  currency: string;
  dueDate?: string | null;
  brokerProfileId?: string | null;
  commissionPercent?: number | null;
  client?: { fullName?: string; email?: string; companyName?: string | null } | null;
  paymentRequests?: Array<{
    id: string;
    label: string;
    amount: number;
    status: string;
    invoice?: { id: string; invoiceNumber: string; pdfUrl: string } | null;
  }>;
}

export function AdminProjectBalancesPanel() {
  const [projects, setProjects] = useState<ProjectBalanceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [target, setTarget] = useState<ProjectBalanceItem | null>(null);
  const [label, setLabel] = useState("Next Milestone Payment");
  const [amount, setAmount] = useState("");
  const [sending, setSending] = useState(false);

  const load = async (forceRefresh = false) => {
    try {
      setLoading(true);
      setError(null);
      if (forceRefresh) {
        invalidateApiCache("/api/v1/admin/projects/balances");
      }
      const json = await fetchCachedJson<any>("/api/v1/admin/projects/balances", {
        ttlMs: 30_000,
        credentials: "include",
      });
      setProjects(json.data || []);
    } catch (err: any) {
      setError(err?.message || "Failed to load project balances.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRequestPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!target) return;
    setError(null);
    setFeedback(null);
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) {
      setError("Enter a valid payment amount greater than 0.");
      return;
    }
    if (target.remainingBalance > 0 && num > target.remainingBalance) {
      setError(`Amount cannot exceed remaining balance (${target.currency} ${target.remainingBalance.toLocaleString("en-IN")}).`);
      return;
    }

    setSending(true);
    try {
      const res = await fetch(`/api/v1/admin/projects/${target.id}/payment-request`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          amount: num,
          currency: target.currency || "INR",
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(json));
      setFeedback(json.message || "Next payment request emailed to client.");
      setTarget(null);
      setAmount("");
      await load(true);
    } catch (err: any) {
      setError(err?.message || "Failed to send payment request.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">
            Project Payment Balances & Next Installment Requests
          </h2>
          <p className="text-xs text-neutral-400">
            Track total cost, paid amount, remaining balance, and send Razorpay payment links for remaining dues.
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

      {feedback && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="text-xs text-neutral-400">Loading project balances...</div>
      ) : projects.length === 0 ? (
        <div className="text-xs text-neutral-400">No active projects found.</div>
      ) : (
        <div className="overflow-x-auto border border-white/[0.08] rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.03] text-neutral-400 border-b border-white/[0.08]">
              <tr>
                <th className="px-3 py-2.5">Project & Client</th>
                <th className="px-3 py-2.5">Total Cost</th>
                <th className="px-3 py-2.5">Paid</th>
                <th className="px-3 py-2.5">Remaining</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Invoices</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-neutral-200">
              {projects.map((p) => {
                const invoices = (p.paymentRequests || [])
                  .map((pr) => pr.invoice)
                  .filter(Boolean);
                return (
                  <tr key={p.id}>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-white">{p.title}</div>
                      <div className="text-[11px] text-neutral-400">
                        {p.client?.fullName || "Client"} {p.client?.email ? `(${p.client.email})` : ""}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-mono">
                      {p.currency} {(p.quotedAmount || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-emerald-400">
                      {p.currency} {(p.paidAmount || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-amber-300">
                      {p.currency} {p.remainingBalance.toLocaleString("en-IN")}
                    </td>
                    <td className="px-3 py-2.5">{p.paymentStatus}</td>
                    <td className="px-3 py-2.5 space-x-2">
                      {invoices.length === 0 ? (
                        <span className="text-neutral-500">—</span>
                      ) : (
                        invoices.map((inv) => (
                          <button
                            key={inv!.id}
                            type="button"
                            onClick={() =>
                              openVaultDocument(`/api/v1/vault/invoices/${inv!.id}/pdf`).catch((err) =>
                                setError(err?.message || "Failed to open invoice PDF.")
                              )
                            }
                            className="inline-flex items-center gap-1 text-[#C2A878] hover:underline"
                          >
                            <FileText className="w-3 h-3" />
                            <span>{inv!.invoiceNumber}</span>
                          </button>
                        ))
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right space-x-1.5">
                      {p.brokerProfileId && (
                        <button
                          type="button"
                          onClick={async () => {
                            const val = window.prompt(
                              "Enter broker commission percentage (0-50):",
                              String(p.commissionPercent ?? 10)
                            );
                            if (val === null) return;
                            const rate = Number(val);
                            if (!Number.isFinite(rate) || rate < 0 || rate > 50) {
                              setError("Commission % must be between 0 and 50.");
                              return;
                            }
                            try {
                              const res = await fetch(`/api/v1/admin/projects/${p.id}/commission`, {
                                method: "PATCH",
                                credentials: "include",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ commissionPercent: rate }),
                              });
                              const json = await res.json();
                              if (!res.ok) throw new Error(getErrorMessage(json));
                              setFeedback(json.message || `Commission updated to ${rate}%.`);
                              await load(true);
                            } catch (err: any) {
                              setError(err?.message || "Failed to update commission.");
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200 text-[11px]"
                        >
                          Commission ({p.commissionPercent ?? 10}%)
                        </button>
                      )}
                      {p.remainingBalance > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setTarget(p);
                            setAmount(String(p.remainingBalance));
                            setLabel("Next Milestone / Balance Payment");
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#C2A878] text-[#0B0C0F] font-semibold text-[11px] inline-flex items-center gap-1"
                        >
                          <Send className="w-3 h-3" />
                          <span>Request Next Payment</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {target && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#14161B] border border-white/[0.1] rounded-2xl p-6 text-white space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Request Next Payment — {target.title}</h3>
              <button type="button" onClick={() => setTarget(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-neutral-400">
              Remaining balance: <strong className="text-white">{target.currency} {target.remainingBalance.toLocaleString("en-IN")}</strong>
            </p>
            <form onSubmit={handleRequestPayment} className="space-y-3 text-xs">
              <div>
                <label className="block text-neutral-300 mb-1">Payment Label</label>
                <input
                  required
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0C0F] border border-white/[0.1] text-white"
                />
              </div>
              <div>
                <label className="block text-neutral-300 mb-1">Due Amount ({target.currency})</label>
                <input
                  required
                  type="number"
                  min="1"
                  max={target.remainingBalance}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0C0F] border border-white/[0.1] text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTarget(null)}
                  className="px-4 py-2 rounded-lg bg-white/[0.06] text-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="px-4 py-2 rounded-lg bg-[#C2A878] text-[#0B0C0F] font-semibold"
                >
                  {sending ? "Sending..." : "Send Razorpay Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
