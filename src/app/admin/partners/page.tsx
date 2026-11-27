"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Handshake,
  Users,
  Award,
  Wallet,
  CheckCircle2,
  AlertCircle,
  Clock,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Check,
  X,
  ArrowRight,
  TrendingUp,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  DollarSign,
} from "lucide-react";
import {
  PartnerStatusBadge,
  ReferralStatusBadge,
  CommissionStatusBadge,
} from "@/components/admin/clients/Badges";

export default function AdminPartnersPage() {
  const [activeTab, setActiveTab] = useState<"partners" | "referrals" | "commissions">("partners");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Partners state
  const [partners, setPartners] = useState<any[]>([]);
  const [partnerStatusFilter, setPartnerStatusFilter] = useState<string>("ALL");
  const [partnerSearch, setPartnerSearch] = useState<string>("");

  // Referrals state
  const [referrals, setReferrals] = useState<any[]>([]);
  const [referralStatusFilter, setReferralStatusFilter] = useState<string>("ALL");
  const [referralSearch, setReferralSearch] = useState<string>("");

  // Commissions state
  const [commissions, setCommissions] = useState<any[]>([]);
  const [commissionStatusFilter, setCommissionStatusFilter] = useState<string>("ALL");

  // Convert Modal state
  const [convertingReferral, setConvertingReferral] = useState<any | null>(null);
  const [convertForm, setConvertForm] = useState({
    title: "",
    quotedAmount: "",
    currency: "INR",
    serviceType: "CUSTOM_SOFTWARE",
    commissionPercentage: "10",
  });
  const [submittingConvert, setSubmittingConvert] = useState(false);

  // Payout Modal state
  const [payingCommission, setPayingCommission] = useState<any | null>(null);
  const [payoutForm, setPayoutForm] = useState({
    payoutReference: "",
    payoutNotes: "",
  });
  const [submittingPayout, setSubmittingPayout] = useState(false);

  // Fetch data
  const fetchData = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const [pRes, rRes, cRes] = await Promise.all([
        fetch(
          `/api/v1/admin/partners?status=${partnerStatusFilter !== "ALL" ? partnerStatusFilter : ""}&search=${encodeURIComponent(
            partnerSearch
          )}`, { credentials: "include" }
        ),
        fetch(
          `/api/v1/admin/partners/referrals?status=${
            referralStatusFilter !== "ALL" ? referralStatusFilter : ""
          }&search=${encodeURIComponent(referralSearch)}`, { credentials: "include" }
        ),
        fetch(
          `/api/v1/admin/partners/commissions?status=${commissionStatusFilter !== "ALL" ? commissionStatusFilter : ""}`, { credentials: "include" }
        ),
      ]);

      if (pRes.ok) {
        const pJson = await pRes.json();
        if (pJson.success) setPartners(pJson.data);
      }
      if (rRes.ok) {
        const rJson = await rRes.json();
        if (rJson.success) setReferrals(rJson.data);
      }
      if (cRes.ok) {
        const cJson = await cRes.json();
        if (cJson.success) setCommissions(cJson.data);
      }
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to load partner data." });
    } finally {
      setLoading(false);
    }
  }, [partnerStatusFilter, partnerSearch, referralStatusFilter, referralSearch, commissionStatusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Update Partner Status
  const handleUpdatePartnerStatus = async (partnerId: string, status: string) => {
    try {
      const res = await fetch(`/api/v1/admin/partners/${partnerId}`, {
        credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to update partner");

      setFeedback({ type: "success", message: `Partner status updated to ${status}.` });
      fetchData();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to update partner." });
    }
  };

  // Update Referral Status
  const handleUpdateReferralStatus = async (referralId: string, status: string) => {
    try {
      const res = await fetch(`/api/v1/admin/partners/referrals/${referralId}`, {
        credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to update referral");

      setFeedback({ type: "success", message: `Referral status updated to ${status}.` });
      fetchData();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to update referral." });
    }
  };

  // Open Convert Modal
  const openConvertModal = (ref: any) => {
    setConvertingReferral(ref);
    setConvertForm({
      title: `${ref.prospectName} - ${ref.serviceNeeded}`,
      quotedAmount: "150000",
      currency: "INR",
      serviceType: "CUSTOM_SOFTWARE",
      commissionPercentage: "10",
    });
  };

  // Submit Referral Conversion
  const handleConvertReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertingReferral) return;

    setSubmittingConvert(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/admin/partners/referrals/${convertingReferral.id}/convert`, {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(convertForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to convert referral");

      setConvertingReferral(null);
      setFeedback({
        type: "success",
        message: `Referral converted to Client '${json.data?.client?.fullName}' and Project '${json.data?.project?.title}'. Single partner link established.`,
      });
      fetchData();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to convert referral." });
    } finally {
      setSubmittingConvert(false);
    }
  };

  // Approve Commission
  const handleApproveCommission = async (commissionId: string) => {
    try {
      const res = await fetch(`/api/v1/admin/partners/commissions/${commissionId}`, {
        credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "APPROVE" }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to approve commission");

      setFeedback({ type: "success", message: "Commission approved for partner payout." });
      fetchData();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to approve commission." });
    }
  };

  // Open Payout Modal
  const openPayoutModal = (comm: any) => {
    setPayingCommission(comm);
    setPayoutForm({
      payoutReference: `NEFT-${Date.now().toString().slice(-8)}`,
      payoutNotes: "Direct Bank Transfer / UPI disbursement",
    });
  };

  // Submit Commission Payout
  const handlePayCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingCommission) return;

    setSubmittingPayout(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/admin/partners/commissions/${payingCommission.id}`, {
        credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "PAY",
          payoutReference: payoutForm.payoutReference,
          payoutNotes: payoutForm.payoutNotes,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to mark commission paid");

      setPayingCommission(null);
      setFeedback({
        type: "success",
        message: `Commission marked as PAID with reference ${payoutForm.payoutReference}.`,
      });
      fetchData();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to record payout." });
    } finally {
      setSubmittingPayout(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-white p-4 md:p-8 font-sans pb-24">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Handshake className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Business Partner Program Operations</h1>
              <p className="text-xs text-neutral-400">
                Manage Partner accounts, qualify inbound referrals, convert to real client projects, and disburse commissions.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={fetchData}
              disabled={loading}
              className="p-2.5 rounded-xl border border-white/[0.07] bg-[#111215] text-neutral-300 hover:text-white hover:border-white/[0.12] transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <Link
              href="/admin/clients"
              className="px-4 py-2 rounded-xl border border-white/[0.07] bg-[#111215] text-neutral-300 hover:text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <span>Direct Clients Module</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Feedback alert */}
        {feedback && (
          <div
            className={`p-4 rounded-xl text-xs flex items-center justify-between gap-2 ${
              feedback.type === "success"
                ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                : "bg-red-500/10 border border-red-500/20 text-red-400"
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span>{feedback.message}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-zinc-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Console Tabs */}
        <div className="flex items-center gap-2 border-b border-white/[0.07]">
          <button
            onClick={() => setActiveTab("partners")}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === "partners"
                ? "border-white text-white font-medium"
                : "border-transparent text-neutral-400 hover:text-white"
            }`}
          >
            <Handshake className="w-3.5 h-3.5" />
            <span>Partners &amp; Applications ({partners.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("referrals")}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === "referrals"
                ? "border-white text-white font-medium"
                : "border-transparent text-neutral-400 hover:text-white"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Inbound Referrals ({referrals.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("commissions")}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === "commissions"
                ? "border-white text-white font-medium"
                : "border-transparent text-neutral-400 hover:text-white"
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>Commissions &amp; Payouts ({commissions.length})</span>
          </button>
        </div>

        {/* TAB 1: Partners & Applications */}
        {activeTab === "partners" && (
          <div className="space-y-4">
            {/* Filter chips */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                {["ALL", "APPLIED", "UNDER_REVIEW", "APPROVED", "REJECTED", "SUSPENDED"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setPartnerStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      partnerStatusFilter === st
                        ? "bg-white/[0.08] text-white border border-white/[0.12] font-medium"
                        : "bg-[#111215] text-neutral-300 hover:text-white border border-white/[0.07]"
                    }`}
                  >
                    {st.replace(/_/g, " ")}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search partner name or email..."
                  value={partnerSearch}
                  onChange={(e) => setPartnerSearch(e.target.value)}
                  className="bg-[#111215] border border-white/[0.08] rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                />
              </div>
            </div>

            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl overflow-hidden shadow-xl">
              {partners.length === 0 ? (
                <div className="p-10 text-center text-xs text-neutral-400">No partners found matching criteria.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.07] bg-[#14161B] text-neutral-400 text-[11px] font-semibold">
                        <th className="py-3 px-4">Partner Name</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">Phone</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Stats</th>
                        <th className="py-3 px-4">Applied Date</th>
                        <th className="py-3 px-4 text-right">Review Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {partners.map((p) => (
                        <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3 px-4 font-semibold text-white">
                            {p.fullName}
                            <span className="block text-[10px] font-mono text-neutral-400">ID: {p.id.slice(-6).toUpperCase()}</span>
                          </td>
                          <td className="py-3 px-4 text-neutral-300 font-mono text-[11px]">{p.email}</td>
                          <td className="py-3 px-4 text-neutral-300 font-mono text-[11px]">{p.phone}</td>
                          <td className="py-3 px-4">
                            <PartnerStatusBadge status={p.status} />
                          </td>
                          <td className="py-3 px-4 text-[11px] text-neutral-300">
                            <span className="font-mono text-white">{p._count?.referrals ?? 0}</span> refs |{" "}
                            <span className="font-mono text-emerald-400">{p._count?.referredProjects ?? 0}</span> projects
                          </td>
                          <td className="py-3 px-4 text-[11px] text-neutral-400 font-mono">
                            {new Date(p.appliedAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </td>
                          <td className="py-3 px-4 text-right space-x-1.5">
                            {p.status !== "APPROVED" && (
                              <button
                                onClick={() => handleUpdatePartnerStatus(p.id, "APPROVED")}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 text-[11px] font-medium transition-colors"
                              >
                                Approve
                              </button>
                            )}
                            {p.status !== "REJECTED" && p.status !== "APPROVED" && (
                              <button
                                onClick={() => handleUpdatePartnerStatus(p.id, "REJECTED")}
                                className="px-2.5 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 text-[11px] font-medium transition-colors"
                              >
                                Reject
                              </button>
                            )}
                            {p.status === "APPROVED" && (
                              <button
                                onClick={() => handleUpdatePartnerStatus(p.id, "SUSPENDED")}
                                className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white text-[11px] font-medium transition-colors"
                              >
                                Suspend
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Inbound Referrals */}
        {activeTab === "referrals" && (
          <div className="space-y-4">
            {/* Filter chips */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                {["ALL", "SUBMITTED", "UNDER_REVIEW", "QUALIFIED", "CONVERTED", "REJECTED"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setReferralStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      referralStatusFilter === st
                        ? "bg-white/[0.08] text-white border border-white/[0.12] font-medium"
                        : "bg-[#111215] text-neutral-300 hover:text-white border border-white/[0.07]"
                    }`}
                  >
                    {st.replace(/_/g, " ")}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search prospect or partner..."
                  value={referralSearch}
                  onChange={(e) => setReferralSearch(e.target.value)}
                  className="bg-[#111215] border border-white/[0.08] rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                />
              </div>
            </div>

            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl overflow-hidden shadow-xl">
              {referrals.length === 0 ? (
                <div className="p-10 text-center text-xs text-neutral-400">No referrals found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.07] bg-[#14161B] text-neutral-400 text-[11px] font-semibold">
                        <th className="py-3 px-4">Prospect</th>
                        <th className="py-3 px-4">Contact</th>
                        <th className="py-3 px-4">Referred By Partner</th>
                        <th className="py-3 px-4">Service Needed</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Conversion Target</th>
                        <th className="py-3 px-4 text-right">Triage Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {referrals.map((r) => (
                        <tr key={r.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3 px-4 font-semibold text-white">
                            {r.prospectName}
                            {r.notes && (
                              <p className="text-[10px] text-neutral-400 font-normal truncate max-w-xs">{r.notes}</p>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-neutral-300">{r.prospectContact}</td>
                          <td className="py-3 px-4 text-amber-300 font-medium">
                            {r.partner?.fullName}
                            <span className="block text-[10px] text-neutral-400 font-mono">{r.partner?.email}</span>
                          </td>
                          <td className="py-3 px-4 text-white">{r.serviceNeeded}</td>
                          <td className="py-3 px-4">
                            <ReferralStatusBadge status={r.status} />
                          </td>
                          <td className="py-3 px-4">
                            {r.convertedProject ? (
                              <Link
                                href={`/admin/clients`}
                                className="text-emerald-400 hover:underline font-medium inline-flex items-center gap-1"
                              >
                                <span>{r.convertedProject.title}</span>
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                            ) : (
                              <span className="text-[#556070] italic">Unconverted</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                            {r.status === "SUBMITTED" && (
                              <button
                                onClick={() => handleUpdateReferralStatus(r.id, "QUALIFIED")}
                                className="px-2.5 py-1 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-400 hover:bg-teal-500/20 text-[11px] font-medium transition-colors"
                              >
                                Qualify
                              </button>
                            )}
                            {r.status !== "CONVERTED" && (
                              <button
                                onClick={() => openConvertModal(r)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 text-[11px] font-bold transition-colors inline-flex items-center gap-1"
                              >
                                <Award className="w-3 h-3" />
                                <span>Convert to Project</span>
                              </button>
                            )}
                            {r.status !== "REJECTED" && r.status !== "CONVERTED" && (
                              <button
                                onClick={() => handleUpdateReferralStatus(r.id, "REJECTED")}
                                className="px-2 py-1 rounded-lg text-zinc-500 hover:text-red-400 text-[11px] transition-colors"
                              >
                                Reject
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Commissions & Payouts */}
        {activeTab === "commissions" && (
          <div className="space-y-4">
            {/* Filter chips */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {["ALL", "PENDING", "APPROVED", "PAID"].map((st) => (
                <button
                  key={st}
                  onClick={() => setCommissionStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    commissionStatusFilter === st
                      ? "bg-white/[0.08] text-white border border-white/[0.12] font-medium"
                      : "bg-[#111215] text-neutral-300 hover:text-white border border-white/[0.07]"
                  }`}
                >
                  {st.replace(/_/g, " ")}
                </button>
              ))}
            </div>

            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl overflow-hidden shadow-xl">
              {commissions.length === 0 ? (
                <div className="p-10 text-center text-xs text-neutral-400">No commissions recorded yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.07] bg-[#14161B] text-neutral-400 text-[11px] font-semibold">
                        <th className="py-3 px-4">Beneficiary Partner</th>
                        <th className="py-3 px-4">Attributed Project</th>
                        <th className="py-3 px-4">Commission Rate</th>
                        <th className="py-3 px-4">Payable Amount</th>
                        <th className="py-3 px-4">Payout Status</th>
                        <th className="py-3 px-4">Calculated At</th>
                        <th className="py-3 px-4 text-right">Payout Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {commissions.map((c) => (
                        <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3 px-4 font-semibold text-white">
                            {c.partner?.fullName}
                            <span className="block text-[10px] font-mono text-neutral-400">{c.partner?.email}</span>
                          </td>
                          <td className="py-3 px-4 text-white">
                            {c.project?.title || "Contract Scope"}
                            {c.payoutReference && (
                              <p className="text-[10px] font-mono text-emerald-400">Ref: {c.payoutReference}</p>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-neutral-300">{c.percentage || 10}%</td>
                          <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                            {c.currency || "INR"} {Number(c.amount || c.commissionAmount || 0).toLocaleString("en-IN")}
                          </td>
                          <td className="py-3 px-4">
                            <CommissionStatusBadge status={c.status} />
                          </td>
                          <td className="py-3 px-4 text-[11px] text-neutral-400 font-mono">
                            {new Date(c.calculatedAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </td>
                          <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                            {c.status === "PENDING" && (
                              <button
                                onClick={() => handleApproveCommission(c.id)}
                                className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.08] text-neutral-300 hover:bg-white/[0.08] text-[11px] font-medium transition-colors"
                              >
                                Approve Payout
                              </button>
                            )}
                            {c.status !== "PAID" && (
                              <button
                                onClick={() => openPayoutModal(c)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 text-[11px] font-bold transition-colors inline-flex items-center gap-1"
                              >
                                <DollarSign className="w-3 h-3" />
                                <span>Mark Paid</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ─── MODAL: Convert Referral to Project ─── */}
      {convertingReferral && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-[#111215] border border-white/[0.08] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Convert Referral to Client &amp; Project</h3>
              </div>
              <button
                type="button"
                onClick={() => setConvertingReferral(null)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#0B0C0F] border border-white/[0.07] rounded-xl p-3 text-xs space-y-1">
              <p>
                <span className="text-neutral-400">Prospect:</span>{" "}
                <span className="text-white font-semibold">{convertingReferral.prospectName}</span>
              </p>
              <p>
                <span className="text-neutral-400">Contact:</span>{" "}
                <span className="text-zinc-300 font-mono">{convertingReferral.prospectContact}</span>
              </p>
              <p>
                <span className="text-neutral-400">Attributed Partner:</span>{" "}
                <span className="text-amber-400 font-medium">{convertingReferral.partner?.fullName}</span>
              </p>
            </div>

            <form onSubmit={handleConvertReferral} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Project Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={convertForm.title}
                  onChange={(e) => setConvertForm({ ...convertForm, title: e.target.value })}
                  className="w-full bg-[#0B0C0F] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Quoted Amount <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={convertForm.quotedAmount}
                    onChange={(e) => setConvertForm({ ...convertForm, quotedAmount: e.target.value })}
                    className="w-full bg-[#0B0C0F] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Currency</label>
                  <input
                    type="text"
                    value={convertForm.currency}
                    onChange={(e) => setConvertForm({ ...convertForm, currency: e.target.value.toUpperCase() })}
                    className="w-full bg-[#0B0C0F] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Service Type</label>
                  <select
                    value={convertForm.serviceType}
                    onChange={(e) => setConvertForm({ ...convertForm, serviceType: e.target.value })}
                    className="w-full bg-[#0B0C0F] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  >
                    <option value="WEB_DEV">Web Development</option>
                    <option value="MOBILE_APP">Mobile App Development</option>
                    <option value="AI_SOLUTIONS">AI Solutions</option>
                    <option value="CUSTOM_SOFTWARE">Custom Enterprise Software</option>
                    <option value="DIGITAL_MARKETING">Digital Marketing</option>
                    <option value="SEO">SEO</option>
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Partner Commission %</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={convertForm.commissionPercentage}
                    onChange={(e) => setConvertForm({ ...convertForm, commissionPercentage: e.target.value })}
                    className="w-full bg-[#0B0C0F] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>

              <div className="bg-[#0B0C0F] border border-white/[0.07] rounded-xl p-3 text-[11px] text-neutral-400 space-y-1">
                <div className="flex items-center gap-1.5 text-white font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Pipeline Continuity (Phases 1-3):</span>
                </div>
                <p>• Client is created with <code className="text-zinc-300">source: PARTNER_REFERRAL</code>.</p>
                <p>• Project is created with <code className="text-zinc-300">referredByPartnerId</code> set.</p>
                <p>• Ready for standard Contract Generation (Phase 2) and Payment Requests (Phase 3).</p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConvertingReferral(null)}
                  className="px-4 py-2 rounded-xl border border-white/[0.08] bg-[#111215] text-xs text-neutral-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingConvert}
                  className="px-5 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-medium disabled:opacity-50 transition-colors"
                >
                  {submittingConvert ? "Converting..." : "Convert to Client & Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: Mark Commission Paid ─── */}
      {payingCommission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-[#111215] border border-white/[0.08] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Record Partner Commission Payout</h3>
              </div>
              <button
                type="button"
                onClick={() => setPayingCommission(null)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#0B0C0F] border border-white/[0.07] rounded-xl p-3 text-xs space-y-1">
              <p>
                <span className="text-neutral-400">Beneficiary:</span>{" "}
                <span className="text-white font-semibold">{payingCommission.partner?.fullName}</span>
              </p>
              <p>
                <span className="text-neutral-400">Payable Amount:</span>{" "}
                <span className="text-emerald-400 font-mono font-bold">
                  {payingCommission.currency || "INR"}{" "}
                  {Number(payingCommission.amount || payingCommission.commissionAmount || 0).toLocaleString("en-IN")}
                </span>
              </p>
            </div>

            <form onSubmit={handlePayCommission} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Bank / Transaction Reference <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={payoutForm.payoutReference}
                  onChange={(e) => setPayoutForm({ ...payoutForm, payoutReference: e.target.value })}
                  placeholder="e.g. UTR123456789 or UPI/TXN_ABC"
                  className="w-full bg-[#0B0C0F] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-white/20"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">Payout Notes</label>
                <textarea
                  rows={2}
                  value={payoutForm.payoutNotes}
                  onChange={(e) => setPayoutForm({ ...payoutForm, payoutNotes: e.target.value })}
                  placeholder="Disbursement details or payment method notes..."
                  className="w-full bg-[#0B0C0F] border border-white/[0.08] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-white/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayingCommission(null)}
                  className="px-4 py-2 rounded-xl border border-white/[0.08] bg-[#111215] text-xs text-neutral-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPayout}
                  className="px-5 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-medium disabled:opacity-50 transition-colors"
                >
                  {submittingPayout ? "Recording..." : "Confirm & Mark Paid"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
