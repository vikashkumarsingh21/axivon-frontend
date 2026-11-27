"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Award,
  Plus,
  Percent,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Sliders,
  DollarSign,
  AlertCircle,
  X,
  ShieldCheck,
} from "lucide-react";
import { toast } from "@/lib/notifications/toast";
import { getErrorMessage } from "@/lib/errors/client";

interface CommissionRule {
  id: string;
  name: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  isActive: boolean;
  createdAt: string;
}

export function CommissionRulesManager() {
  const [rules, setRules] = useState<CommissionRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New Rule Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formName, setFormName] = useState("");
  const [formType, setFormType] = useState<"PERCENTAGE" | "FIXED">("PERCENTAGE");
  const [formValue, setFormValue] = useState("");
  const [formIsActive, setFormIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchRules = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/v1/admin/commission-rules", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load commission rules");
      const json = await res.json();
      setRules(json.data || []);
    } catch (err: any) {
      setError(err?.message || "Failed to load commission rules.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    const numVal = parseFloat(formValue);
    if (!formName.trim() || isNaN(numVal) || numVal < 0) {
      toast.error("Please enter a valid rule name and numeric rate.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/admin/commission-rules", { credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName.trim(),
          type: formType,
          value: numVal,
          isActive: formIsActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(getErrorMessage(data) || "Failed to create commission rule");
      }
      toast.success("Commission rule successfully created.");
      setIsModalOpen(false);
      setFormName("");
      setFormValue("");
      fetchRules();
    } catch (err: any) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (rule: CommissionRule) => {
    try {
      setTogglingId(rule.id);
      const res = await fetch(`/api/v1/admin/commission-rules/${rule.id}`, { credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !rule.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(data) || "Failed to update rule status");
      toast.success(`Rule "${rule.name}" is now ${!rule.isActive ? "ACTIVE" : "INACTIVE"}.`);
      fetchRules();
    } catch (err: any) {
      toast.error(getErrorMessage(err));
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>Commercial Commission Tiers &amp; Rules</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Define broker payout rates (percentage of project value or fixed reward). Active rule applies automatically to new approved referrals.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchRules}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/10 transition-colors cursor-pointer"
            title="Refresh Rules"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-emerald-400" : ""}`} />
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-950/40 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Commission Rule</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Rules Table */}
      <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs text-gray-300">
          <thead className="bg-[#161618] text-gray-400 text-[11px] uppercase font-bold tracking-wider border-b border-white/10">
            <tr>
              <th className="px-5 py-3.5">Rule Name</th>
              <th className="px-5 py-3.5">Type</th>
              <th className="px-5 py-3.5">Rate / Payout</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Created</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-emerald-500" />
                  Loading commission rules...
                </td>
              </tr>
            ) : rules.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  No commission rules configured. Default system rate (10%) will be applied.
                </td>
              </tr>
            ) : (
              rules.map((r) => (
                <tr key={r.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-3.5 font-semibold text-white">
                    {r.name}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 font-mono text-[10px] text-gray-300">
                      {r.type}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-bold font-mono text-emerald-400">
                    {r.type === "PERCENTAGE" ? `${r.value}%` : `₹${r.value.toLocaleString()}`}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        r.isActive
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-gray-500/10 text-gray-400 border-gray-500/20"
                      }`}
                    >
                      {r.isActive ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      <span>{r.isActive ? "Active Default" : "Inactive"}</span>
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-gray-500 font-mono text-[11px]">
                    {new Date(r.createdAt).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleToggleActive(r)}
                      disabled={togglingId === r.id}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                        r.isActive
                          ? "bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border-amber-500/20"
                          : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20"
                      }`}
                    >
                      {togglingId === r.id ? "Updating..." : r.isActive ? "Deactivate" : "Make Active"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#151515] border border-white/10 rounded-2xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-400" />
                <span>Configure Commission Rule</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRule} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Rule Name / Tier Label
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Standard Commercial Tier (10%)"
                  required
                  className="w-full px-3.5 py-2 rounded-xl bg-[#101010] border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Calculation Type
                  </label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-[#101010] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    {formType === "PERCENTAGE" ? "Rate (%)" : "Amount (₹)"}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={formValue}
                    onChange={(e) => setFormValue(e.target.value)}
                    placeholder={formType === "PERCENTAGE" ? "10" : "50000"}
                    required
                    className="w-full px-3.5 py-2 rounded-xl bg-[#101010] border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isActiveCheck"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="rounded border-white/20 bg-[#101010] text-emerald-600 focus:ring-0"
                />
                <label htmlFor="isActiveCheck" className="text-xs text-gray-300 select-none cursor-pointer">
                  Set as primary active default rule for new referrals
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs text-gray-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-950/40 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Saving..." : "Create Rule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
