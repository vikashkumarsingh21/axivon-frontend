"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { openVaultDocument } from "@/lib/vault";
import { getClientApiUrl } from "@/lib/public-api-cache";

interface AdminPartnerOnboarding {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  referralCode: string | null;
  partnerId: string | null;
  userStatus: string;
  createdAt: string;
  passwordChanged: boolean;
  passwordChangedAt: string | null;
  kycSubmitted: boolean;
  kycStatus: string;
  kycSubmittedAt: string | null;
  kycVerifiedAt: string | null;
  kycRemarks: string;
  agreementAcceptedAt: string | null;
  agreementVersion: string | null;
  aadhaarMasked: string;
  aadhaarImageUrl: string | null;
  onboardingFeePaid: boolean;
  onboardingFeePaidAt: string | null;
  onboardingFeeAmount: number;
  onboardingFeeOrderId: string | null;
  onboardingFeePaymentId: string | null;
  completedProjectsCount: number;
  refundableEligible: boolean;
  refundStatus: string | null;
  currentStep: string;
  accountOpen: boolean;
  accountStatus: string;
}

type FilterKey =
  | "ALL"
  | "PENDING_PASSWORD"
  | "PENDING_KYC"
  | "PENDING_PAYMENT"
  | "ACTIVE";

const STEP_LABELS: Record<string, string> = {
  PASSWORD: "Locked at Step 1 (Password)",
  KYC: "Locked at Step 2 (KYC)",
  PAYMENT: "Locked at Step 3 (₹499 Fee)",
  WELCOME_POPUP: "Awaiting Final Popup",
  COMPLETED: "Account Open",
};

function fmtDate(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminBusinessPartnersPage() {
  const [partners, setPartners] = useState<AdminPartnerOnboarding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterKey>("ALL");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<AdminPartnerOnboarding | null>(null);
  const [remarks, setRemarks] = useState("");
  const [resetNotice, setResetNotice] = useState("");
  const [savingKyc, setSavingKyc] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const f = new URLSearchParams(window.location.search).get("filter");
      if (
        f &&
        [
          "ALL",
          "PENDING_PASSWORD",
          "PENDING_KYC",
          "PENDING_PAYMENT",
          "ACTIVE",
        ].includes(f)
      ) {
        setFilter(f as FilterKey);
      }
    }
  }, []);

  const loadPartners = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        getClientApiUrl("/api/v1/admin/business-partners"),
        { credentials: "include", cache: "no-store" },
      );
      if (!res.ok) throw new Error("Failed to load business partners");
      const json = await res.json();
      setPartners(json.partners || json.data || []);
    } catch (e: any) {
      setError(e?.message || "Failed to load business partners.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPartners();
  }, [loadPartners]);

  async function handleKycDecision(
    userId: string,
    status: "VERIFIED" | "REJECTED",
  ) {
    setSavingKyc(true);
    setError(null);
    try {
      const res = await fetch(
        getClientApiUrl(`/api/v1/admin/business-partners/${userId}/kyc/verify`),
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status, kycRemarks: remarks.trim() }),
        },
      );
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.message || "Failed to update KYC");
      await loadPartners();
      setSelected((prev) =>
        prev && prev.userId === userId
          ? { ...prev, kycStatus: status, kycRemarks: remarks.trim() }
          : prev,
      );
    } catch (e: any) {
      setError(e?.message || "Could not update KYC status.");
    } finally {
      setSavingKyc(false);
    }
  }

  async function requestPasswordReset(profileId: string) {
    setSavingKyc(true);
    try {
      const response = await fetch(getClientApiUrl("/api/v1/admin/brokers/" + profileId + "/actions"), {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_password", mode: "ACTIVATION_LINK" }),
      });
      setResetNotice(response.ok ? "Password reset requested. Ask the partner to check their email." : "Could not request a password reset. Please retry.");
    } catch {
      setResetNotice("Could not reach the password reset service.");
    } finally {
      setSavingKyc(false);
    }
  }

  async function requestRefund(partner: AdminPartnerOnboarding) {
    setSavingKyc(true);
    setError(null);
    try {
      const response = await fetch(getClientApiUrl("/api/v1/admin/business-partners/" + partner.userId + "/onboarding-refund"), {
        method: "POST", credentials: "include",
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not confirm refund.");
      setSelected({ ...partner, refundStatus: body.status });
      await loadPartners();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Refund unavailable.");
    } finally {
      setSavingKyc(false);
    }
  }

  const filtered = partners.filter((p) => {
    if (filter === "PENDING_PASSWORD" && p.passwordChanged) return false;
    if (filter === "PENDING_KYC" && p.kycSubmitted) return false;
    if (filter === "PENDING_PAYMENT" && p.onboardingFeePaid) return false;
    if (filter === "ACTIVE" && !p.accountOpen) return false;
    const q = search.trim().toLowerCase();
    if (q) {
      const hay = `${p.name} ${p.email} ${p.phone} ${p.referralCode || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const counts = {
    ALL: partners.length,
    PENDING_PASSWORD: partners.filter((p) => !p.passwordChanged).length,
    PENDING_KYC: partners.filter((p) => !p.kycSubmitted).length,
    PENDING_PAYMENT: partners.filter((p) => !p.onboardingFeePaid).length,
    ACTIVE: partners.filter((p) => p.accountOpen).length,
  };

  return (
    <main className="min-h-screen bg-[#09090B] text-[#F3F5F7] p-4 sm:p-6 pb-20">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <small className="text-[#C2A878] font-mono uppercase tracking-wider text-[11px]">
              Axivon Admin Console
            </small>
            <h1 className="text-2xl font-bold text-white mt-0.5">
              Business Partners &amp; Onboarding Gate
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Inspect every partner&apos;s temporary password reset, KYC +
              Agreement Checkout, ₹499 Razorpay fee, and account status.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/business-partners/applications"
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#18191D] hover:bg-[#23252B] border border-white/[0.08] text-neutral-200"
            >
              Applications Queue
            </Link>
            <button
              type="button"
              onClick={() => void loadPartners()}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#18191D] hover:bg-[#23252B] border border-white/[0.08] text-neutral-200"
            >
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111215] border border-white/[0.07] rounded-xl p-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["ALL", `All (${counts.ALL})`],
                ["PENDING_PASSWORD", `Pending Password (${counts.PENDING_PASSWORD})`],
                ["PENDING_KYC", `Pending KYC (${counts.PENDING_KYC})`],
                ["PENDING_PAYMENT", `Pending ₹499 (${counts.PENDING_PAYMENT})`],
                ["ACTIVE", `Account Open (${counts.ACTIVE})`],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  filter === k
                    ? "bg-[#C2A878] text-[#111215] border-[#C2A878]"
                    : "bg-[#18191D] text-neutral-300 border-white/[0.08] hover:bg-[#23252B]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <input
            type="search"
            placeholder="Search name, email, phone, code…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-[#0B0C0F] border border-white/[0.08] text-xs text-white placeholder:text-neutral-500 w-full sm:w-64"
          />
        </div>

        <div className="bg-[#111215] border border-white/[0.07] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] bg-[#0B0C0F] text-neutral-400 uppercase text-[10px]">
                  <th className="px-4 py-3">Partner</th>
                  <th className="px-4 py-3">Password</th>
                  <th className="px-4 py-3">KYC + Agreement</th>
                  <th className="px-4 py-3">₹499 Payment</th>
                  <th className="px-4 py-3">Account Status</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-neutral-400">
                      Loading partner onboarding statuses…
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-neutral-400">
                      No partners match this filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-[#16181D]">
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-white">{p.name}</div>
                        <div className="text-neutral-400 font-mono text-[11px]">
                          {p.email}
                        </div>
                        <div className="text-neutral-500 text-[11px]">
                          {p.phone || "No phone"} · {p.referralCode || "No code"}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                            p.passwordChanged
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {p.passwordChanged ? "Changed" : "Pending"}
                        </span>
                        <div className="text-[10px] text-neutral-500 mt-1">
                          {fmtDate(p.passwordChangedAt)}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                            p.kycStatus === "VERIFIED"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : p.kycStatus === "REJECTED"
                                ? "bg-rose-500/15 text-rose-300"
                                : p.kycSubmitted
                                  ? "bg-amber-500/15 text-amber-200"
                                  : "bg-neutral-700/40 text-neutral-400"
                          }`}
                        >
                          {p.kycSubmitted
                            ? `Submitted (${p.kycStatus})`
                            : "Pending"}
                        </span>
                        <div className="text-[10px] text-neutral-500 mt-1">
                          {p.agreementAcceptedAt
                            ? `Agreed ${fmtDate(p.agreementAcceptedAt)}`
                            : "Agreement pending"}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                            p.onboardingFeePaid
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {p.onboardingFeePaid ? "₹499 Paid" : "₹499 Pending"}
                        </span>
                        {p.refundableEligible && (
                          <div className="text-[10px] text-[#C2A878] mt-1 font-semibold">
                            {p.refundStatus ? "Refund " + p.refundStatus : "Eligible for refund"}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-semibold ${
                            p.accountOpen
                              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                              : "bg-[#18191D] text-neutral-300 border border-white/[0.1]"
                          }`}
                        >
                          {STEP_LABELS[p.currentStep] || p.accountStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(p);
                            setResetNotice("");
                            setRemarks(p.kycRemarks || "");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#18191D] hover:bg-[#23252B] border border-white/[0.1] text-white text-xs font-semibold"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {selected && (
          <div
            className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Partner Onboarding Details"
          >
            <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#111215] border border-white/[0.12] rounded-xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-3">
                <div>
                  <small className="text-[#C2A878] uppercase text-[10px] font-mono">
                    Partner Onboarding Inspection
                  </small>
                  <h2 className="text-lg font-bold text-white">
                    {selected.name}
                  </h2>
                  <p className="text-xs text-neutral-400">
                    {selected.email} · {selected.phone || "No phone"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-2.5 py-1 rounded bg-[#18191D] border border-white/[0.1] text-neutral-300 text-xs"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-[#0B0C0F] border border-white/[0.07] rounded-lg p-3">
                  <div className="text-neutral-400">1. Password Change</div>
                  <div className="font-semibold text-white mt-1">
                    {selected.passwordChanged ? "Completed" : "Pending"}
                  </div>
                  <div className="text-neutral-500 text-[11px]">
                    {fmtDate(selected.passwordChangedAt)}
                  </div>
                  <button type="button" disabled={savingKyc || selected.userStatus !== "ACTIVE"}
                    className="mt-2 rounded border px-3 py-2" onClick={() => void requestPasswordReset(selected.id)}>
                    Request password reset
                  </button>
                  {resetNotice && <p role="status">{resetNotice}</p>}

                </div>
                <div className="bg-[#0B0C0F] border border-white/[0.07] rounded-lg p-3">
                  <div className="text-neutral-400">2. KYC + Agreement</div>
                  <div className="font-semibold text-white mt-1">
                    {selected.kycStatus} · Aadhaar {selected.aadhaarMasked}
                  </div>
                  <div className="text-neutral-500 text-[11px]">
                    Submitted {fmtDate(selected.kycSubmittedAt)}
                  </div>
                </div>
                <div className="bg-[#0B0C0F] border border-white/[0.07] rounded-lg p-3 col-span-2">
                  <div className="text-neutral-400">
                    3. ₹499 Razorpay Fee (Refundable after 1st completed project)
                  </div>
                  <div className="font-semibold text-white mt-1">
                    {selected.onboardingFeePaid
                      ? `Paid on ${fmtDate(selected.onboardingFeePaidAt)}`
                      : "Pending payment"}
                  </div>
                  {selected.onboardingFeeOrderId && (
                    <div className="text-neutral-400 font-mono text-[11px] mt-1">
                      Order: {selected.onboardingFeeOrderId} · Payment:{" "}
                      {selected.onboardingFeePaymentId || "—"}
                    </div>
                  )}
                  <div className="text-[#C2A878] text-[11px] mt-1">
                    Completed Projects: {selected.completedProjectsCount} ·{" "}
                    {selected.refundableEligible
                      ? "Eligible for ₹499 refund"
                      : "Refund unlocks after 1st completed project"}
                      {selected.refundableEligible && (
                        <div className="mt-2">
                          {selected.refundStatus && <p>Refund {selected.refundStatus}</p>}
                          {selected.refundStatus !== "processed" && (
                            <button type="button" className="rounded border px-3 py-2" disabled={savingKyc}
                              onClick={() => void requestRefund(selected)}>
                              {selected.refundStatus ? "Check refund status" : "Issue ₹499 refund"}
                            </button>
                          )}
                        </div>
                      )}
                  </div>
                </div>
              </div>

              {selected.aadhaarImageUrl && (
                <div className="bg-[#0B0C0F] border border-white/[0.07] rounded-lg p-3 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-white">
                      Uploaded Aadhaar Card Document

                    </div>
                    <div className="text-[11px] text-neutral-400">
                      Restricted to authorized ADMIN session
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void openVaultDocument(selected.aadhaarImageUrl!).catch(() => setError("The Aadhaar image could not be opened. Please retry."))}
                    className="px-3 py-1.5 rounded-lg bg-[#C2A878] text-[#111215] text-xs font-semibold"
                  >
                    View Aadhaar
                  </button>
                </div>
              )}

              {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
              <div className="space-y-2 border-t border-white/[0.08] pt-3">
                <label className="block text-xs text-neutral-300 font-medium">
                  Admin KYC Remarks
                  <textarea
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    rows={2}
                    className="w-full mt-1 p-2 rounded-lg bg-[#0B0C0F] border border-white/[0.1] text-xs text-white"
                  />
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={savingKyc}
                    onClick={() =>
                      void handleKycDecision(selected.userId, "VERIFIED")
                    }
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50"
                  >
                    Verify KYC
                  </button>
                  <button
                    type="button"
                    disabled={savingKyc}
                    onClick={() =>
                      void handleKycDecision(selected.userId, "REJECTED")
                    }
                    className="px-3.5 py-2 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold disabled:opacity-50"
                  >
                    Reject / Re-upload KYC
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
