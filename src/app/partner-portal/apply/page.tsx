"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Handshake, AlertCircle, Loader2, Sparkles, ShieldCheck } from "lucide-react";
import { getClientApiUrl } from "@/lib/public-api-cache";

export default function PartnerPortalApplyPage() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedPartner, setSubmittedPartner] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(getClientApiUrl("/api/v1/public/partner-portal/apply"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to submit application");
      }

      setSubmittedPartner(json.data);
    } catch (err: any) {
      setError(err.message || "Failed to submit application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0B0D10] text-[#F3F5F7] flex flex-col justify-center items-center p-4 py-16 selection:bg-[#e8a064] selection:text-[#0B0D10]">
      <div className="w-full max-w-lg">
        <div className="mb-6">
          <Link
            href="/business-partner"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#7E8997] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Partner Program</span>
          </Link>
        </div>

        <div className="bg-[#141820] border border-[#222730] rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
          {/* Subtle accent glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

          {submittedPartner ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-white">Application Submitted!</h2>
              <p className="text-xs text-[#A7B0BC] max-w-sm mx-auto leading-relaxed">
                Thank you, <span className="text-white font-medium">{submittedPartner.fullName}</span>. Your application has been logged under Partner ID{" "}
                <span className="font-mono text-amber-400 font-semibold">{submittedPartner.id.slice(-6).toUpperCase()}</span>.
              </p>
              <div className="bg-[#0b0d10] border border-[#222730] rounded-xl p-4 text-left text-xs text-[#7E8997] space-y-2">
                <div className="flex items-center gap-2 text-white font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Next Steps in the Lifecycle:</span>
                </div>
                <p>1. Our partnerships team reviews your contact credentials within 24 hours.</p>
                <p>2. Once approved, you will receive invitation access to the <strong className="text-white">Partner Portal</strong> to submit referrals and earn commissions.</p>
              </div>

              <div className="pt-2">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold transition-colors"
                >
                  Partner Sign-In
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Handshake className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-white">Business Partner Application</h1>
                  <p className="text-xs text-[#7E8997]">Join the Axivon Technologies partner ecosystem</p>
                </div>
              </div>

              {error && (
                <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#A7B0BC] font-medium mb-1.5">
                    Full Legal Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full bg-[#0b0d10] border border-[#29313B] rounded-xl px-3.5 py-2.5 text-xs text-[#F3F5F7] placeholder-[#556070] focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[#A7B0BC] font-medium mb-1.5">
                    Official Email Address <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="rahul@example.com"
                    className="w-full bg-[#0b0d10] border border-[#29313B] rounded-xl px-3.5 py-2.5 text-xs text-[#F3F5F7] placeholder-[#556070] focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[#A7B0BC] font-medium mb-1.5">
                    Contact Phone / WhatsApp <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full bg-[#0b0d10] border border-[#29313B] rounded-xl px-3.5 py-2.5 text-xs text-[#F3F5F7] placeholder-[#556070] focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>

                <div className="bg-[#0b0d10] border border-[#222730] rounded-xl p-3 text-[11px] text-[#7E8997] space-y-1">
                  <div className="flex items-center gap-1.5 text-[#A7B0BC] font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>How Partner Payouts Work:</span>
                  </div>
                  <p>• Refer businesses seeking Web, Mobile, Custom Software, AI, or Cloud solutions.</p>
                  <p>• When Axivon executes contracts and collects payments, you receive an automated 10% commission payout.</p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold disabled:opacity-50 transition-colors flex items-center justify-center gap-2 mt-2 shadow-lg shadow-amber-500/10"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Application...</span>
                    </>
                  ) : (
                    <span>Submit Partner Application</span>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
