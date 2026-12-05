"use client";

import { useState } from "react";
import { X, Send, AlertCircle } from "lucide-react";
import { getErrorMessage } from "@/lib/errors/client";
import { getClientApiUrl } from "@/lib/public-api-cache";

export interface QualifyAndSendResult {
  message: string;
  emailSent?: boolean;
  emailProvider?: string;
  emailError?: string | null;
  razorpayConfigured?: boolean;
  razorpayPaymentLink?: string;
  contractPdfUrl?: string;
}

interface QualifyAndSendModalProps {
  leadId: string;
  leadName: string;
  defaultScope?: string;
  defaultTimeline?: string;
  defaultTotalCost?: number | string;
  hasBroker?: boolean;
  onClose: () => void;
  onSuccess: (message: string, details?: QualifyAndSendResult) => void;
}

export function QualifyAndSendModal({
  leadId,
  leadName,
  defaultScope = "",
  defaultTimeline = "6 Weeks",
  defaultTotalCost = "",
  hasBroker = false,
  onClose,
  onSuccess,
}: QualifyAndSendModalProps) {
  const [projectTitle, setProjectTitle] = useState(`${leadName} — Software Project`);
  const [scope, setScope] = useState(defaultScope || "Custom software architecture, UI/UX implementation, API integration, and deployment.");
  const [timeline, setTimeline] = useState(defaultTimeline || "6 Weeks");
  const [expectedCompletionDate, setExpectedCompletionDate] = useState("");
  const [totalCost, setTotalCost] = useState(String(defaultTotalCost || ""));
  const [advanceAmount, setAdvanceAmount] = useState("");
  const [commissionPercent, setCommissionPercent] = useState("10");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const totalNum = Number(totalCost);
    const advNum = Number(advanceAmount);
    if (!Number.isFinite(totalNum) || totalNum <= 0) {
      setError("Please enter a valid total project cost.");
      return;
    }
    if (!Number.isFinite(advNum) || advNum <= 0 || advNum > totalNum) {
      setError("Advance amount must be greater than 0 and not exceed total project cost.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(getClientApiUrl(`/api/v1/crm/leads/${leadId}/qualify-and-send`), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectTitle,
          scope,
          timeline,
          expectedCompletionDate: expectedCompletionDate || null,
          totalCost: totalNum,
          advanceAmount: advNum,
          currency: "INR",
          ...(hasBroker ? { commissionPercent: Number(commissionPercent) || 10 } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(json));
      onSuccess(json.message || "Lead qualified, contract PDF & Razorpay advance email sent.", {
        message: json.message,
        emailSent: json.emailSent,
        emailProvider: json.emailProvider,
        emailError: json.emailError,
        razorpayConfigured: json.razorpayConfigured,
        razorpayPaymentLink: json.razorpayPaymentLink,
        contractPdfUrl: json.contractPdfUrl,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to qualify lead and send contract.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#14161B] border border-white/[0.1] rounded-2xl p-6 text-white space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold">Qualify Lead & Send Contract + Razorpay Link</h3>
            <p className="text-xs text-neutral-400">
              Generates Contract PDF and emails the client to sign & return to info@axivontech.in with Razorpay advance link.
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/[0.06]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block text-neutral-300 mb-1">Project Title</label>
            <input
              required
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0B0C0F] border border-white/[0.1] text-white"
            />
          </div>
          <div>
            <label className="block text-neutral-300 mb-1">Project Scope</label>
            <textarea
              required
              rows={3}
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0B0C0F] border border-white/[0.1] text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-300 mb-1">Timeline</label>
              <input
                required
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0C0F] border border-white/[0.1] text-white"
              />
            </div>
            <div>
              <label className="block text-neutral-300 mb-1">Expected Completion Date</label>
              <input
                type="date"
                value={expectedCompletionDate}
                onChange={(e) => setExpectedCompletionDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0C0F] border border-white/[0.1] text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-300 mb-1">Total Project Cost (INR)</label>
              <input
                required
                type="number"
                min="1"
                value={totalCost}
                onChange={(e) => setTotalCost(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0C0F] border border-white/[0.1] text-white"
              />
            </div>
            <div>
              <label className="block text-neutral-300 mb-1">Advance Payment Amount (INR)</label>
              <input
                required
                type="number"
                min="1"
                value={advanceAmount}
                onChange={(e) => setAdvanceAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0C0F] border border-white/[0.1] text-white"
              />
            </div>
          </div>
          {hasBroker && (
            <div>
              <label className="block text-neutral-300 mb-1">Broker Commission (%)</label>
              <input
                type="number"
                min="0"
                max="50"
                step="0.5"
                value={commissionPercent}
                onChange={(e) => setCommissionPercent(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0C0F] border border-white/[0.1] text-white"
              />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-neutral-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-[#C2A878] text-[#0B0C0F] font-semibold inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? "Sending..." : "Qualify & Send Contract + Razorpay"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
