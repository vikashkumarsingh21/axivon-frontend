"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Upload, Building2, QrCode, AlertCircle, CheckCircle2, Phone } from "lucide-react";
import { BrokerPageHeader } from "@/components/broker/BrokerPageHeader";
import { BrokerCard } from "@/components/broker/BrokerCard";
import { BrokerButton } from "@/components/broker/BrokerButton";
import { getErrorMessage } from "@/lib/errors/client";
import { fetchCachedJson, invalidateApiCache } from "@/lib/public-api-cache";
import { openVaultDocument, uploadFileToVault } from "@/lib/vault";

export default function BrokerOnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAadhaar, setUploadingAadhaar] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [phone, setPhone] = useState("");
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [aadhaarImageUrl, setAadhaarImageUrl] = useState("");
  const [kycStatus, setKycStatus] = useState("PENDING");

  const [includeBank, setIncludeBank] = useState(true);
  const [bankForm, setBankForm] = useState({
    accountHolderName: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    accountType: "SAVINGS" as "SAVINGS" | "CURRENT",
  });

  const [includeUpi, setIncludeUpi] = useState(false);
  const [upiForm, setUpiForm] = useState({
    upiId: "",
    upiName: "",
    qrCodeUrl: "",
  });

  useEffect(() => {
    fetchCachedJson<any>("/api/v1/broker/profile", {
      ttlMs: 60_000,
      credentials: "include",
    })
      .then((json) => {
        const p = json?.data?.profile;
        const bp = p?.brokerProfile;
        if (p?.phone) setPhone(p.phone);
        if (bp?.aadhaarImageUrl) setAadhaarImageUrl(bp.aadhaarImageUrl);
        if (bp?.kycStatus) setKycStatus(bp.kycStatus);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAadhaarFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    setUploadingAadhaar(true);
    try {
      const uploaded = await uploadFileToVault({
        file,
        category: "BROKER_AADHAAR",
      });
      setAadhaarImageUrl(uploaded.url);
    } catch (err: any) {
      setError(err?.message || "Failed to upload Aadhaar image.");
    } finally {
      setUploadingAadhaar(false);
    }
  };

  const handleQrFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    setUploadingQr(true);
    try {
      const uploaded = await uploadFileToVault({
        file,
        category: "BROKER_UPI_QR",
      });
      setUpiForm((prev) => ({ ...prev, qrCodeUrl: uploaded.url }));
    } catch (err: any) {
      setError(err?.message || "Failed to upload UPI QR image.");
    } finally {
      setUploadingQr(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const cleanAadhaar = aadhaarNumber.replace(/[\s-]+/g, "");
    if (!/^\d{12}$/.test(cleanAadhaar)) {
      setError("Aadhaar number must be exactly 12 digits.");
      return;
    }
    if (!aadhaarImageUrl) {
      setError("Please upload your Aadhaar card image.");
      return;
    }
    if (!includeBank && !includeUpi) {
      setError("Please configure at least one payout method (Bank Account or UPI / QR).");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/v1/broker/kyc-setup", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          aadhaarNumber: cleanAadhaar,
          aadhaarImageUrl,
          bank: includeBank ? bankForm : null,
          upi: includeUpi ? upiForm : null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(json));

      invalidateApiCache("/api/v1/broker/profile");
      invalidateApiCache("/api/v1/broker/payout-methods");
      setSuccess("Account & KYC setup completed! Redirecting to Client Lead submission...");
      setTimeout(() => {
        router.replace("/broker/leads/register");
      }, 900);
    } catch (err: any) {
      setError(err?.message || "Failed to save Account & KYC setup.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      <BrokerPageHeader
        title="Account & KYC Setup"
        subtitle="Complete your phone, Aadhaar KYC, and single-slot payout destination before submitting client leads."
        breadcrumbs={[
          { label: "Dashboard", href: "/broker/dashboard" },
          { label: "Account & KYC Setup" },
        ]}
      />

      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <BrokerCard title="Loading Profile...">
          <div className="text-xs text-[#8B94A1]">Fetching account status...</div>
        </BrokerCard>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <BrokerCard
            title="1. Contact & Aadhaar KYC"
            subtitle={`Current KYC Status: ${kycStatus} · Aadhaar is masked in summaries and restricted to you & Admin`}
          >
            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-[#8B94A1] mb-1.5">Phone Number *</label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#566171]" />
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#0E1013] border border-[#22262D] text-[#E6E8EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#8B94A1] mb-1.5">Aadhaar Card Number (12 Digits) *</label>
                <input
                  required
                  maxLength={14}
                  value={aadhaarNumber}
                  onChange={(e) => setAadhaarNumber(e.target.value)}
                  placeholder="1234 5678 9012"
                  className="w-full px-3 py-2.5 rounded-lg bg-[#0E1013] border border-[#22262D] text-[#E6E8EB] font-mono"
                />
              </div>

              <div>
                <label className="block text-[#8B94A1] mb-1.5">Aadhaar Card Image Upload (PNG/JPG/WEBP, max 5MB) *</label>
                <label className="flex items-center justify-center gap-2 p-4 rounded-lg border border-dashed border-[#22262D] bg-[#0E1013] hover:border-[#C2A878]/50 cursor-pointer text-[#8B94A1]">
                  <Upload className="w-4 h-4 text-[#C2A878]" />
                  <span>
                    {uploadingAadhaar
                      ? "Uploading securely to vault..."
                      : aadhaarImageUrl
                        ? "Aadhaar stored in private vault (click to replace)"
                        : "Upload Aadhaar Card Image"}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={uploadingAadhaar}
                    onChange={(e) => handleAadhaarFile(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                {aadhaarImageUrl && (
                  <button
                    type="button"
                    onClick={() => openVaultDocument(aadhaarImageUrl).catch((e) => setError(e.message))}
                    className="mt-1.5 text-[11px] text-[#C2A878] hover:underline"
                  >
                    Preview uploaded Aadhaar document
                  </button>
                )}
              </div>
            </div>
          </BrokerCard>

          <BrokerCard
            title="2. Single-Slot Payout Destination"
            subtitle="Only 1 active Bank Account and 1 active UPI/QR slot are stored per broker"
          >
            <div className="space-y-4 text-xs">
              <div className="flex items-center gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer text-[#E6E8EB]">
                  <input
                    type="checkbox"
                    checked={includeBank}
                    onChange={(e) => setIncludeBank(e.target.checked)}
                  />
                  <Building2 className="w-3.5 h-3.5 text-[#C2A878]" />
                  <span>Configure Bank Account</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer text-[#E6E8EB]">
                  <input
                    type="checkbox"
                    checked={includeUpi}
                    onChange={(e) => setIncludeUpi(e.target.checked)}
                  />
                  <QrCode className="w-3.5 h-3.5 text-[#C2A878]" />
                  <span>Configure UPI / QR Code</span>
                </label>
              </div>

              {includeBank && (
                <div className="p-4 rounded-lg bg-[#0E1013] border border-[#22262D] space-y-3">
                  <div className="font-semibold text-[#E6E8EB]">Bank Account (Single Active Slot)</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      required={includeBank}
                      placeholder="Account Holder Name"
                      value={bankForm.accountHolderName}
                      onChange={(e) => setBankForm({ ...bankForm, accountHolderName: e.target.value })}
                      className="px-3 py-2 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB]"
                    />
                    <input
                      required={includeBank}
                      placeholder="Bank Name"
                      value={bankForm.bankName}
                      onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                      className="px-3 py-2 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB]"
                    />
                    <input
                      required={includeBank}
                      placeholder="Account Number"
                      value={bankForm.accountNumber}
                      onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                      className="px-3 py-2 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB] font-mono"
                    />
                    <input
                      required={includeBank}
                      placeholder="IFSC Code (e.g. HDFC0001234)"
                      value={bankForm.ifscCode}
                      onChange={(e) => setBankForm({ ...bankForm, ifscCode: e.target.value.toUpperCase() })}
                      className="px-3 py-2 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB] font-mono uppercase"
                    />
                  </div>
                </div>
              )}

              {includeUpi && (
                <div className="p-4 rounded-lg bg-[#0E1013] border border-[#22262D] space-y-3">
                  <div className="font-semibold text-[#E6E8EB]">UPI ID / QR Code (Single Active Slot)</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      placeholder="UPI ID (e.g. name@oksbi)"
                      value={upiForm.upiId}
                      onChange={(e) => setUpiForm({ ...upiForm, upiId: e.target.value })}
                      className="px-3 py-2 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB]"
                    />
                    <input
                      placeholder="Registered UPI Name"
                      value={upiForm.upiName}
                      onChange={(e) => setUpiForm({ ...upiForm, upiName: e.target.value })}
                      className="px-3 py-2 rounded bg-[#111317] border border-[#22262D] text-[#E6E8EB]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[#8B94A1]">Upload UPI QR Code Image (PNG/JPG/WEBP, max 5MB)</label>
                    <label className="flex items-center justify-center gap-2 p-3 rounded-lg border border-dashed border-[#22262D] bg-[#111317] hover:border-[#C2A878]/50 cursor-pointer text-[#8B94A1]">
                      <Upload className="w-3.5 h-3.5 text-[#C2A878]" />
                      <span>
                        {uploadingQr
                          ? "Uploading QR to private vault..."
                          : upiForm.qrCodeUrl
                            ? "UPI QR stored in vault (click to replace)"
                            : "Upload UPI QR Image"}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        disabled={uploadingQr}
                        onChange={(e) => handleQrFile(e.target.files?.[0])}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </BrokerCard>

          <div className="flex justify-end">
            <BrokerButton
              type="submit"
              disabled={saving}
              icon={<ShieldCheck className="w-4 h-4" />}
            >
              {saving ? "Saving KYC & Account..." : "Save Account & Unlock Client Lead Form"}
            </BrokerButton>
          </div>
        </form>
      )}
    </div>
  );
}
