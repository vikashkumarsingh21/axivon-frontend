"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Copy, Check, ExternalLink, XCircle, Loader2, Link2, AlertCircle } from "lucide-react";
import { getClientApiUrl } from "@/lib/public-api-cache";
import { getErrorMessage } from "@/lib/errors/client";

interface DirectPaymentLink {
  id: string;
  token: string;
  title: string;
  description?: string | null;
  amount: number;
  currency: string;
  status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED";
  expiresAt: string;
  paidAt?: string | null;
  payerName?: string | null;
  payerEmail?: string | null;
  payerPhone?: string | null;
  payUrl: string;
  createdAt: string;
}

export function AdminDirectPaymentLinks() {
  const [links, setLinks] = useState<DirectPaymentLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [expiresInHours, setExpiresInHours] = useState("168");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadLinks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(getClientApiUrl("/api/v1/admin/payment-links"), {
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(json) || "Failed to load payment links");
      setLinks(json.data || []);
    } catch (err: any) {
      setError(err?.message || "Failed to load payment links.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLinks();
  }, [loadLinks]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const numAmount = Number(amount);
    if (!title.trim() || title.trim().length < 2) {
      setFormError("Please enter a payment title or purpose.");
      return;
    }
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setFormError("Please enter a valid amount in INR.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch(getClientApiUrl("/api/v1/admin/payment-links"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          amount: numAmount,
          description: description.trim() || undefined,
          expiresInHours: Number(expiresInHours) || 168,
          currency: "INR",
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(json) || "Failed to create payment link");
      setTitle("");
      setAmount("");
      setDescription("");
      setExpiresInHours("168");
      setShowForm(false);
      await loadLinks();
    } catch (err: any) {
      setFormError(err?.message || "Failed to create payment link.");
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async (link: DirectPaymentLink) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://axivontech.in";
    const shareUrl = `${origin}${link.payUrl}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(link.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleCancel = async (id: string) => {
    try {
      const res = await fetch(getClientApiUrl(`/api/v1/admin/payment-links/${id}/cancel`), {
        method: "PATCH",
        credentials: "include",
      });
      if (res.ok) {
        await loadLinks();
      }
    } catch {
      // Ignore
    }
  };

  const statusBadge = (status: DirectPaymentLink["status"]) => {
    if (status === "PAID") return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    if (status === "EXPIRED") return "bg-amber-500/10 text-amber-300 border-amber-500/20";
    if (status === "CANCELLED") return "bg-red-500/10 text-red-400 border-red-500/20";
    return "bg-white/[0.05] text-[#C2A878] border-[#C2A878]/30";
  };

  return (
    <div className="bg-[#111215] border border-white/[0.07] rounded-2xl overflow-hidden shadow-2xl">
      <div className="p-5 border-b border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#14161B]/60">
        <div>
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#C2A878]" />
            <span>Direct Payment Links</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Create shareable Razorpay payment links that collect payer Phone &amp; Email before checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#F4F4F5] hover:bg-white text-[#0B0C0F] transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showForm ? "Close" : "Create Payment Link"}</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="p-5 border-b border-white/[0.07] bg-[#0B0C0F]/60 space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Title / Purpose <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Website Development Advance"
                className="w-full bg-[#111215] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/25"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Amount (INR) <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="15000"
                className="w-full bg-[#111215] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/25"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Description (Optional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Milestone details or invoice note shown on payment page"
                className="w-full bg-[#111215] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/25"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Expiry Window
              </label>
              <select
                value={expiresInHours}
                onChange={(e) => setExpiresInHours(e.target.value)}
                className="w-full bg-[#111215] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-neutral-200 focus:outline-none focus:border-white/25"
              >
                <option value="24">24 Hours</option>
                <option value="72">3 Days</option>
                <option value="168">7 Days</option>
                <option value="336">14 Days</option>
                <option value="720">30 Days</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#e8a064] hover:bg-[#d69055] text-[#0B0C0F] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{creating ? "Generating Link..." : "Generate Shareable Link"}</span>
            </button>
          </div>
        </form>
      )}

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm text-neutral-400">
          <thead className="bg-[#14161B] text-xs uppercase text-neutral-400 font-medium border-b border-white/[0.07]">
            <tr>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Amount</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Payer Contact</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-neutral-500">
                  Loading payment links...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-red-400">
                  {error}
                </td>
              </tr>
            ) : links.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-neutral-500">
                  No direct payment links created yet.
                </td>
              </tr>
            ) : (
              links.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-white">{item.title}</div>
                    {item.description && (
                      <div className="text-xs text-neutral-500 truncate max-w-xs">{item.description}</div>
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-white">
                    {item.currency} {item.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${statusBadge(item.status)}`}>
                      {item.status === "PENDING" ? "Pending" : item.status === "PAID" ? "Paid" : item.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    {item.payerEmail || item.payerPhone ? (
                      <div className="space-y-0.5">
                        {item.payerEmail && <div className="text-neutral-200">{item.payerEmail}</div>}
                        {item.payerPhone && <div className="text-neutral-400 font-mono">{item.payerPhone}</div>}
                      </div>
                    ) : (
                      <span className="text-neutral-600">Awaiting payer</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs text-neutral-200 cursor-pointer"
                      >
                        {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedId === item.id ? "Copied" : "Copy"}</span>
                      </button>
                      <a
                        href={item.payUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs text-neutral-200"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open</span>
                      </a>
                      {item.status === "PENDING" && (
                        <button
                          type="button"
                          onClick={() => handleCancel(item.id)}
                          title="Cancel link"
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
