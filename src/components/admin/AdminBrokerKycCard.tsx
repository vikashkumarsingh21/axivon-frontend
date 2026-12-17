"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, CheckCircle2, X, Eye, EyeOff, AlertCircle } from "lucide-react";
import { getErrorMessage } from "@/lib/errors/client";
import { openVaultDocument } from "@/lib/vault";
import { EntityActivityTimeline } from "@/components/shared/EntityActivityTimeline";
import { getClientApiUrl } from "@/lib/public-api-cache";

export function AdminBrokerKycCard({ brokerId }: { brokerId: string }) {
  const [broker, setBroker] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showFullAadhaar, setShowFullAadhaar] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const load = async (unmask = false) => {
    try {
      setLoading(true);
      const url = getClientApiUrl(
        unmask ? `/api/v1/admin/brokers/${brokerId}?unmask=true` : `/api/v1/admin/brokers/${brokerId}`
      );
      const res = await fetch(url, { credentials: "include" });
      const json = await res.json();
      if (res.ok && json?.data) {
        setBroker(json.data);
      }
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [brokerId]);

  const handleKycAction = async (action: "VERIFY" | "REJECT") => {
    const remarks =
      action === "REJECT"
        ? window.prompt("Enter KYC rejection reason:") || ""
        : undefined;
    if (action === "REJECT" && !remarks) return;

    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(getClientApiUrl(`/api/v1/admin/brokers/${brokerId}/kyc`), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, remarks }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(json));
      setFeedback({ type: "success", message: json.message || "KYC status updated." });
      await load();
    } catch (err: any) {
      setFeedback({ type: "error", message: err?.message || "Failed to update KYC." });
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 rounded-xl bg-[#111317] border border-white/[0.08] text-xs text-neutral-400">
        Loading Broker Aadhaar & KYC dossier...
      </div>
    );
  }

  if (!broker) return null;

  return (
    <div className="p-5 rounded-xl bg-[#111317] border border-white/[0.08] space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#C2A878]" />
          <h3 className="text-sm font-semibold text-white">Aadhaar KYC & Single-Slot Payout Verification</h3>
        </div>
        <span className="px-2.5 py-0.5 rounded bg-white/[0.06] text-neutral-200 font-mono">
          {broker.kycStatus || "PENDING"}
        </span>
      </div>

      {feedback && (
        <div
          className={`p-2.5 rounded-lg border flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
              : "bg-red-500/10 border-red-500/25 text-red-300"
          }`}
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-3 rounded-lg bg-[#0B0C0F] border border-white/[0.06] space-y-2">
          <div className="text-neutral-400">Aadhaar Number</div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-white text-sm">
              {showFullAadhaar
                ? broker.aadhaarNumber || "Not Submitted"
                : broker.aadhaarMasked || "Not Submitted"}
            </span>
            {broker.hasAadhaar !== false && broker.aadhaarMasked && (
              <button
                type="button"
                onClick={async () => {
                  if (!showFullAadhaar) {
                    await load(true);
                    setShowFullAadhaar(true);
                  } else {
                    setShowFullAadhaar(false);
                  }
                }}
                className="text-[#C2A878] hover:underline inline-flex items-center gap-1"
              >
                {showFullAadhaar ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showFullAadhaar ? "Mask" : "Reveal"}</span>
              </button>
            )}
          </div>
          {broker.kycRemarks && (
            <div className="text-[11px] text-amber-300">Remarks: {broker.kycRemarks}</div>
          )}
        </div>

        <div className="p-3 rounded-lg bg-[#0B0C0F] border border-white/[0.06] space-y-2">
          <div className="text-neutral-400">Aadhaar Card Image</div>
          {broker.aadhaarImageUrl ? (
            <button
              type="button"
              onClick={() =>
                openVaultDocument(broker.aadhaarImageUrl).catch((err) =>
                  setFeedback({ type: "error", message: err?.message || "Failed to open Aadhaar document." })
                )
              }
              className="text-[#C2A878] hover:underline block text-left"
            >
              View Uploaded Aadhaar Document (Private Vault)
            </button>
          ) : (
            <div className="text-neutral-500">No Aadhaar image uploaded yet.</div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => handleKycAction("VERIFY")}
          className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 font-medium inline-flex items-center gap-1.5"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Verify KYC</span>
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => handleKycAction("REJECT")}
          className="px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 font-medium inline-flex items-center gap-1.5"
        >
          <X className="w-3.5 h-3.5" />
          <span>Reject KYC</span>
        </button>
      </div>

      <EntityActivityTimeline
        entityType="BROKER_PAYOUT"
        entityId={brokerId}
        title="Broker KYC & Payout Audit Trail"
      />
    </div>
  );
}
