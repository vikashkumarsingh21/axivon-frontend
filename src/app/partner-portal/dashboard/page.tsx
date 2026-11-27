"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Handshake,
  Users,
  Award,
  Wallet,
  Clock,
  Plus,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
  Send,
  Building,
  TrendingUp,
  ShieldCheck,
  FileCheck,
} from "lucide-react";
import {
  PartnerStatusBadge,
  ReferralStatusBadge,
  CommissionStatusBadge,
} from "@/components/admin/clients/Badges";

interface PartnerProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  status: string;
  appliedAt: string;
  approvedAt?: string | null;
}

interface PartnerMetrics {
  totalReferrals: number;
  convertedReferrals: number;
  pendingReferrals: number;
  totalEarned: number;
  pendingPayout: number;
  paidOut: number;
  currency: string;
}

interface ReferralItem {
  id: string;
  prospectName: string;
  prospectContact: string;
  serviceNeeded: string;
  notes?: string | null;
  status: string;
  submittedAt: string;
  convertedProjectId?: string | null;
  convertedProject?: {
    id: string;
    title: string;
    status: string;
    serviceType: string;
  } | null;
  commissions?: Array<{
    id: string;
    percentage?: number | null;
    amount?: number | null;
    status: string;
  }>;
}

interface CommissionItem {
  id: string;
  percentage?: number | null;
  amount?: number | null;
  commissionAmount?: number | null;
  currency: string;
  status: string;
  calculatedAt: string;
  paidAt?: string | null;
  payoutReference?: string | null;
  project?: {
    id: string;
    title: string;
    serviceType: string;
    status: string;
  } | null;
  referral?: {
    id: string;
    prospectName: string;
    serviceNeeded: string;
  } | null;
}

export default function PartnerPortalDashboardPage() {
  const [partner, setPartner] = useState<PartnerProfile | null>(null);
  const [metrics, setMetrics] = useState<PartnerMetrics | null>(null);
  const [referrals, setReferrals] = useState<ReferralItem[]>([]);
  const [commissions, setCommissions] = useState<CommissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"referrals" | "commissions">("referrals");

  // Referral Modal
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);
  const [referralForm, setReferralForm] = useState({
    prospectName: "",
    prospectContact: "",
    serviceNeeded: "Custom Software Engineering",
    notes: "",
  });
  const [submittingReferral, setSubmittingReferral] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [meRes, refsRes, commsRes] = await Promise.all([
        fetch("/api/partner-portal/me"),
        fetch("/api/partner-portal/referrals"),
        fetch("/api/partner-portal/commissions"),
      ]);

      if (meRes.ok) {
        const meJson = await meRes.json();
        if (meJson.success) {
          setPartner(meJson.data.partner);
          setMetrics(meJson.data.metrics);
        }
      }

      if (refsRes.ok) {
        const refsJson = await refsRes.json();
        if (refsJson.success) {
          setReferrals(refsJson.data);
        }
      }

      if (commsRes.ok) {
        const commsJson = await commsRes.json();
        if (commsJson.success) {
          setCommissions(commsJson.data);
        }
      }
    } catch (err: any) {
      console.error("[PartnerDashboard] Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleSubmitReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReferral(true);
    setToastMessage(null);

    try {
      const res = await fetch("/api/partner-portal/referrals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(referralForm),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to submit referral");
      }

      setIsReferralModalOpen(false);
      setReferralForm({
        prospectName: "",
        prospectContact: "",
        serviceNeeded: "Custom Software Engineering",
        notes: "",
      });
      setToastMessage({
        type: "success",
        text: "Business referral submitted successfully! Our solutions team will review and qualify the opportunity.",
      });
      fetchDashboardData();
    } catch (err: any) {
      setToastMessage({ type: "error", text: err.message || "Failed to submit referral." });
    } finally {
      setSubmittingReferral(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F3F5F7] p-4 md:p-8 font-sans selection:bg-[#e8a064] selection:text-[#0B0D10]">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#222730]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Handshake className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white tracking-tight">Business Partner Portal</h1>
                {partner && <PartnerStatusBadge status={partner.status} />}
              </div>
              <p className="text-xs text-[#7E8997]">
                Welcome back, <span className="text-white font-medium">{partner?.fullName || "Partner"}</span>
                {partner?.id && <span className="font-mono text-[10px] ml-2 text-zinc-500">ID: {partner.id.slice(-6).toUpperCase()}</span>}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="p-2.5 rounded-xl border border-[#222730] bg-[#141820] text-[#A7B0BC] hover:text-white hover:border-[#2e3542] transition-colors"
              title="Refresh Dashboard"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>

            {partner?.status === "APPROVED" && (
              <button
                onClick={() => setIsReferralModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold transition-colors flex items-center gap-2 shadow-lg shadow-amber-500/10"
              >
                <Plus className="w-4 h-4" />
                <span>Submit New Referral</span>
              </button>
            )}
          </div>
        </div>

        {/* Status Alert if not approved */}
        {partner && partner.status !== "APPROVED" && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-xs text-amber-300 flex items-start gap-3">
            <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-white">Application Under Review</p>
              <p className="text-amber-300/80 leading-relaxed">
                Your partnership credentials are currently being reviewed by Axivon Partnerships. Once approved, you will be able to submit customer leads and receive automated commission attributions.
              </p>
            </div>
          </div>
        )}

        {/* Toast Feedback */}
        {toastMessage && (
          <div
            className={`p-4 rounded-xl text-xs flex items-center justify-between gap-2 ${
              toastMessage.type === "success"
                ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                : "bg-red-500/10 border border-red-500/20 text-red-400"
            }`}
          >
            <div className="flex items-center gap-2">
              {toastMessage.type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span>{toastMessage.text}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-zinc-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Metrics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          <div className="bg-[#141820] border border-[#222730] rounded-2xl p-4 space-y-1">
            <div className="flex items-center justify-between text-[#7E8997] text-[11px] font-medium">
              <span>Total Referrals</span>
              <Users className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-2xl font-bold text-white font-mono">{metrics?.totalReferrals ?? 0}</p>
            <p className="text-[10px] text-[#7E8997]">Submitted leads</p>
          </div>

          <div className="bg-[#141820] border border-[#222730] rounded-2xl p-4 space-y-1">
            <div className="flex items-center justify-between text-[#7E8997] text-[11px] font-medium">
              <span>Converted Projects</span>
              <Award className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-emerald-400 font-mono">{metrics?.convertedReferrals ?? 0}</p>
            <p className="text-[10px] text-[#7E8997]">Signed commercial contracts</p>
          </div>

          <div className="bg-[#141820] border border-[#222730] rounded-2xl p-4 space-y-1">
            <div className="flex items-center justify-between text-[#7E8997] text-[11px] font-medium">
              <span>Total Earned</span>
              <Wallet className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-bold text-white font-mono">
              ₹{(metrics?.totalEarned || 0).toLocaleString("en-IN")}
            </p>
            <p className="text-[10px] text-[#7E8997]">Cumulative commission</p>
          </div>

          <div className="bg-[#141820] border border-[#222730] rounded-2xl p-4 space-y-1">
            <div className="flex items-center justify-between text-[#7E8997] text-[11px] font-medium">
              <span>Pending Payout</span>
              <TrendingUp className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-2xl font-bold text-amber-400 font-mono">
              ₹{(metrics?.pendingPayout || 0).toLocaleString("en-IN")}
            </p>
            <p className="text-[10px] text-[#7E8997]">Ready for disbursement</p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-2 border-b border-[#222730]">
          <button
            onClick={() => setActiveTab("referrals")}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === "referrals"
                ? "border-amber-400 text-amber-400"
                : "border-transparent text-[#7E8997] hover:text-white"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>My Submitted Referrals ({referrals.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("commissions")}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === "commissions"
                ? "border-amber-400 text-amber-400"
                : "border-transparent text-[#7E8997] hover:text-white"
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>Commission &amp; Payout History ({commissions.length})</span>
          </button>
        </div>

        {/* Tab 1: Referrals Table */}
        {activeTab === "referrals" && (
          <div className="bg-[#141820] border border-[#222730] rounded-2xl overflow-hidden shadow-xl">
            {referrals.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <Users className="w-8 h-8 text-[#556070] mx-auto" />
                <h3 className="text-sm font-semibold text-white">No Referrals Submitted Yet</h3>
                <p className="text-xs text-[#7E8997] max-w-sm mx-auto">
                  Submit business prospects looking for custom software, web apps, mobile apps, or AI solutions to earn a 10% commission.
                </p>
                {partner?.status === "APPROVED" && (
                  <button
                    onClick={() => setIsReferralModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold transition-colors inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Submit First Referral</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#222730] bg-[#0e1217]/60 text-[#7E8997] text-[11px] font-semibold">
                      <th className="py-3 px-4">Prospect / Organization</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Service Needed</th>
                      <th className="py-3 px-4">Referral Status</th>
                      <th className="py-3 px-4">Converted Project</th>
                      <th className="py-3 px-4 text-right">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1e2430]">
                    {referrals.map((ref) => (
                      <tr key={ref.id} className="hover:bg-[#1a202c]/50 transition-colors">
                        <td className="py-3 px-4 font-semibold text-white">
                          {ref.prospectName}
                          {ref.notes && (
                            <p className="text-[10px] text-[#7E8997] font-normal truncate max-w-xs">{ref.notes}</p>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-[#A7B0BC]">{ref.prospectContact}</td>
                        <td className="py-3 px-4 text-[#F3F5F7]">{ref.serviceNeeded}</td>
                        <td className="py-3 px-4">
                          <ReferralStatusBadge status={ref.status} />
                        </td>
                        <td className="py-3 px-4">
                          {ref.convertedProject ? (
                            <span className="text-emerald-400 font-medium inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              {ref.convertedProject.title}
                            </span>
                          ) : (
                            <span className="text-[#556070] italic">In pipeline</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right text-[11px] text-[#7E8997] font-mono">
                          {new Date(ref.submittedAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Commissions Table */}
        {activeTab === "commissions" && (
          <div className="bg-[#141820] border border-[#222730] rounded-2xl overflow-hidden shadow-xl">
            {commissions.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <Wallet className="w-8 h-8 text-[#556070] mx-auto" />
                <h3 className="text-sm font-semibold text-white">No Commissions Yet</h3>
                <p className="text-xs text-[#7E8997] max-w-sm mx-auto">
                  When your converted client projects reach contract milestones and payments are completed, your commissions will be calculated automatically here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#222730] bg-[#0e1217]/60 text-[#7E8997] text-[11px] font-semibold">
                      <th className="py-3 px-4">Target Engagement</th>
                      <th className="py-3 px-4">Referral Lead</th>
                      <th className="py-3 px-4">Commission Rate</th>
                      <th className="py-3 px-4">Attributed Amount</th>
                      <th className="py-3 px-4">Payout Status</th>
                      <th className="py-3 px-4 text-right">Calculated Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1e2430]">
                    {commissions.map((c) => (
                      <tr key={c.id} className="hover:bg-[#1a202c]/50 transition-colors">
                        <td className="py-3 px-4 font-semibold text-white">
                          {c.project?.title || "Contract Engagement"}
                          {c.payoutReference && (
                            <p className="text-[10px] font-mono text-emerald-400">Ref: {c.payoutReference}</p>
                          )}
                        </td>
                        <td className="py-3 px-4 text-[#A7B0BC]">
                          {c.referral?.prospectName || "Referred Client"}
                        </td>
                        <td className="py-3 px-4 font-mono text-zinc-300">{c.percentage || 10}%</td>
                        <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                          {c.currency || "INR"} {Number(c.amount || c.commissionAmount || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="py-3 px-4">
                          <CommissionStatusBadge status={c.status} />
                        </td>
                        <td className="py-3 px-4 text-right text-[11px] text-[#7E8997] font-mono">
                          {new Date(c.calculatedAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── MODAL: Submit Referral Modal ─── */}
      {isReferralModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-[#141820] border border-[#29313B] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#222730]">
              <div className="flex items-center gap-2">
                <Handshake className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-[#F3F5F7]">Submit New Business Referral</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsReferralModalOpen(false)}
                className="text-[#7E8997] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReferral} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[#A7B0BC] font-medium mb-1">
                  Prospect / Business Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={referralForm.prospectName}
                  onChange={(e) => setReferralForm({ ...referralForm, prospectName: e.target.value })}
                  placeholder="e.g. Acme Logistics Pvt Ltd"
                  className="w-full bg-[#0b0d10] border border-[#29313B] rounded-xl px-3 py-2 text-xs text-[#F3F5F7] focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[#A7B0BC] font-medium mb-1">
                  Prospect Contact Details (Email or Phone) <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={referralForm.prospectContact}
                  onChange={(e) => setReferralForm({ ...referralForm, prospectContact: e.target.value })}
                  placeholder="director@acme.com or +91 98765 00000"
                  className="w-full bg-[#0b0d10] border border-[#29313B] rounded-xl px-3 py-2 text-xs text-[#F3F5F7] focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[#A7B0BC] font-medium mb-1">Service Needed</label>
                <select
                  value={referralForm.serviceNeeded}
                  onChange={(e) => setReferralForm({ ...referralForm, serviceNeeded: e.target.value })}
                  className="w-full bg-[#0b0d10] border border-[#29313B] rounded-xl px-3 py-2 text-xs text-[#F3F5F7] focus:outline-none focus:border-amber-400"
                >
                  <option value="Web Development & Next.js Platforms">Web Development &amp; Modern Web Platforms</option>
                  <option value="Mobile App Development (iOS & Android)">Mobile App Development (iOS &amp; Android)</option>
                  <option value="AI Solutions & Custom LLMs">AI Solutions &amp; Custom LLMs</option>
                  <option value="Custom Enterprise Software & ERPs">Custom Enterprise Software &amp; ERPs</option>
                  <option value="Digital Marketing & Performance SEO">Digital Marketing &amp; Performance SEO</option>
                </select>
              </div>

              <div>
                <label className="block text-[#A7B0BC] font-medium mb-1">Project Context &amp; Notes</label>
                <textarea
                  rows={3}
                  value={referralForm.notes}
                  onChange={(e) => setReferralForm({ ...referralForm, notes: e.target.value })}
                  placeholder="Brief context regarding their budget, timeline, or key technical challenges..."
                  className="w-full bg-[#0b0d10] border border-[#29313B] rounded-xl p-2.5 text-xs text-[#F3F5F7] focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReferralModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#2a3340] bg-[#141820] text-xs text-[#A7B0BC] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReferral}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold disabled:opacity-50 transition-colors flex items-center gap-1.5"
                >
                  {submittingReferral ? (
                    <span>Submitting...</span>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Referral</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
