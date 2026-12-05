"use client";

import { useEffect, useState } from "react";
import { Building2, QrCode, CheckCircle2, AlertCircle, Trash2 } from "lucide-react";
import { BrokerCard } from "./BrokerCard";
import { BrokerButton } from "./BrokerButton";
import { getErrorMessage } from "@/lib/errors/client";
import { fetchCachedJson, invalidateApiCache } from "@/lib/public-api-cache";
import { openVaultDocument, uploadFileToVault } from "@/lib/vault";

interface BankSlot {
  accountHolderName: string;
  bankName: string;
  accountNumberMasked: string;
  ifscCode: string;
  branch?: string | null;
  accountType: string;
}

interface UpiSlot {
  upiId?: string | null;
  upiName?: string | null;
  qrCodeUrl?: string | null;
}

export function BrokerPayoutSettingsCard() {
  const [bank, setBank] = useState<BankSlot | null>(null);
  const [upi, setUpi] = useState<UpiSlot | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<"BANK" | "UPI" | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [bankForm, setBankForm] = useState({
    accountHolderName: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    branch: "",
    accountType: "SAVINGS" as "SAVINGS" | "CURRENT",
  });

  const [upiForm, setUpiForm] = useState({
    upiId: "",
    upiName: "",
    qrCodeUrl: "",
  });

  const loadMethods = async () => {
    try {
      setLoading(true);
      const json = await fetchCachedJson<any>("/api/v1/broker/payout-methods", {
        ttlMs: 60_000,
        credentials: "include",
      });
      if (json?.data) {
        setBank(json.data.bank || null);
        setUpi(json.data.upi || null);
      }
    } catch {
      // Ignore initial load error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMethods();
  }, []);

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    try {
      const res = await fetch("/api/v1/broker/payout-methods/bank", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bankForm),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(json));
      invalidateApiCache("/api/v1/broker/payout-methods");
      setBank(json.data);
      setEditing(null);
      setBankForm({
        accountHolderName: "",
        bankName: "",
        accountNumber: "",
        ifscCode: "",
        branch: "",
        accountType: "SAVINGS",
      });
      setFeedback({ type: "success", message: json.message || "Bank account updated." });
    } catch (err: any) {
      setFeedback({ type: "error", message: err?.message || "Failed to save bank account." });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    try {
      const res = await fetch("/api/v1/broker/payout-methods/upi", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(upiForm),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(json));
      invalidateApiCache("/api/v1/broker/payout-methods");
      setUpi(json.data);
      setEditing(null);
      setFeedback({ type: "success", message: json.message || "UPI / QR updated." });
    } catch (err: any) {
      setFeedback({ type: "error", message: err?.message || "Failed to save UPI / QR." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSlot = async (type: "BANK" | "UPI") => {
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/broker/payout-methods/${type}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(json));
      invalidateApiCache("/api/v1/broker/payout-methods");
      if (type === "BANK") setBank(null);
      else setUpi(null);
      setFeedback({ type: "success", message: json.message || `${type} removed.` });
    } catch (err: any) {
      setFeedback({ type: "error", message: err?.message || "Failed to remove slot." });
    }
  };

  return (
    <BrokerCard
      title="Payout Destination Settings"
      subtitle="Single active Bank Account & single active UPI / QR slot (saving replaces previous)"
    >
      <div className="space-y-4 text-xs">
        {feedback && (
          <div
            className={`p-2.5 rounded-lg border flex items-center gap-2 ${
              feedback.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                : "bg-red-500/10 border-red-500/25 text-red-300"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {loading ? (
          <div className="text-[#8B94A1]">Loading payout settings...</div>
        ) : (
          <div className="space-y-3">
            {/* Single Bank Slot */}
            <div className="p-3 rounded-lg bg-[#0E1013] border border-[#22262D] space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#E6E8EB]">
                  <Building2 className="w-3.5 h-3.5 text-[#C2A878]" />
                  <span>Bank Account Slot</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(editing === "BANK" ? null : "BANK")}
                    className="text-[#C2A878] hover:underline font-medium"
                  >
                    {bank ? "Replace" : "Add"}
                  </button>
                  {bank && (
                    <button
                      type="button"
                      onClick={() => handleDeleteSlot("BANK")}
                      className="text-red-400 hover:text-red-300"
                      title="Remove Bank Account"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              {bank ? (
                <div className="text-[#8B94A1] space-y-1">
                  <div>{bank.accountHolderName} · {bank.bankName} ({bank.accountType})</div>
                  <div className="font-mono text-[#E6E8EB]">{bank.accountNumberMasked} · IFSC: {bank.ifscCode}</div>
                </div>
              ) : (
                <div className="text-[#566171]">No bank account configured.</div>
              )}

              {editing === "BANK" && (
                <form onSubmit={handleSaveBank} className="pt-2 border-t border-[#22262D] space-y-2">
                  <input
                    required
                    placeholder="Account Holder Name"
                    value={bankForm.accountHolderName}
                    onChange={(e) => setBankForm({ ...bankForm, accountHolderName: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB]"
                  />
                  <input
                    required
                    placeholder="Bank Name"
                    value={bankForm.bankName}
                    onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      placeholder="Account Number"
                      value={bankForm.accountNumber}
                      onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB]"
                    />
                    <input
                      required
                      placeholder="IFSC Code"
                      value={bankForm.ifscCode}
                      onChange={(e) => setBankForm({ ...bankForm, ifscCode: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB] uppercase"
                    />
                  </div>
                  <select
                    value={bankForm.accountType}
                    onChange={(e) => setBankForm({ ...bankForm, accountType: e.target.value as "SAVINGS" | "CURRENT" })}
                    className="w-full px-2.5 py-1.5 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB]"
                  >
                    <option value="SAVINGS">Savings Account</option>
                    <option value="CURRENT">Current Account</option>
                  </select>
                  <div className="flex justify-end gap-2">
                    <BrokerButton type="button" variant="secondary" size="sm" onClick={() => setEditing(null)}>
                      Cancel
                    </BrokerButton>
                    <BrokerButton type="submit" size="sm" disabled={saving}>
                      {saving ? "Saving..." : "Save & Replace Bank"}
                    </BrokerButton>
                  </div>
                </form>
              )}
            </div>

            {/* Single UPI / QR Slot */}
            <div className="p-3 rounded-lg bg-[#0E1013] border border-[#22262D] space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#E6E8EB]">
                  <QrCode className="w-3.5 h-3.5 text-[#C2A878]" />
                  <span>UPI ID / QR Code Slot</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(editing === "UPI" ? null : "UPI")}
                    className="text-[#C2A878] hover:underline font-medium"
                  >
                    {upi ? "Replace" : "Add"}
                  </button>
                  {upi && (
                    <button
                      type="button"
                      onClick={() => handleDeleteSlot("UPI")}
                      className="text-red-400 hover:text-red-300"
                      title="Remove UPI / QR"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              {upi ? (
                <div className="text-[#8B94A1] space-y-1">
                  {upi.upiId && <div className="font-mono text-[#E6E8EB]">UPI: {upi.upiId}</div>}
                  {upi.upiName && <div>Registered Name: {upi.upiName}</div>}
                  {upi.qrCodeUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        openVaultDocument(upi.qrCodeUrl!).catch((err) =>
                          setFeedback({ type: "error", message: err?.message || "Failed to open QR." })
                        )
                      }
                      className="text-[#C2A878] hover:underline font-medium"
                    >
                      View Uploaded UPI QR Code
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-[#566171]">No UPI ID or QR configured.</div>
              )}

              {editing === "UPI" && (
                <form onSubmit={handleSaveUpi} className="pt-2 border-t border-[#22262D] space-y-2">
                  <input
                    placeholder="UPI ID (e.g. name@oksbi)"
                    value={upiForm.upiId}
                    onChange={(e) => setUpiForm({ ...upiForm, upiId: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB]"
                  />
                  <input
                    placeholder="Account / UPI Display Name"
                    value={upiForm.upiName}
                    onChange={(e) => setUpiForm({ ...upiForm, upiName: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB]"
                  />
                  <input
                    placeholder="Optional QR Image URL"
                    value={upiForm.qrCodeUrl}
                    onChange={(e) => setUpiForm({ ...upiForm, qrCodeUrl: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB]"
                  />
                  <div>
                    <label className="block text-[11px] text-[#8B94A1] mb-1">
                      {uploadingQr
                        ? "Uploading QR securely to vault..."
                        : "Or Upload UPI QR Image (PNG/JPG/WEBP, max 5MB)"}
                    </label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      disabled={uploadingQr}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setFeedback(null);
                        setUploadingQr(true);
                        try {
                          const uploaded = await uploadFileToVault({
                            file,
                            category: "BROKER_UPI_QR",
                          });
                          setUpiForm((prev) => ({ ...prev, qrCodeUrl: uploaded.url }));
                          setFeedback({ type: "success", message: "QR uploaded to private vault. Click Save to apply." });
                        } catch (err: any) {
                          setFeedback({ type: "error", message: err?.message || "QR upload failed." });
                        } finally {
                          setUploadingQr(false);
                        }
                      }}
                      className="w-full text-[11px] text-[#8B94A1]"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <BrokerButton type="button" variant="secondary" size="sm" onClick={() => setEditing(null)}>
                      Cancel
                    </BrokerButton>
                    <BrokerButton type="submit" size="sm" disabled={saving}>
                      {saving ? "Saving..." : "Save & Replace UPI"}
                    </BrokerButton>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </BrokerCard>
  );
}
