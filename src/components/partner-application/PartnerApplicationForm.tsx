"use client";

import React, { useState } from "react";
import { ChevronRight, ChevronLeft, CheckCircle2, Copy, Check, Search, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { trackPartnerApplication } from "@/lib/analytics";
import { RequiredPolicyAcknowledgement } from "@/components/legal/RequiredPolicyAcknowledgement";
import { parseApiResponse, getErrorMessage } from "@/lib/errors/client";
import { toast } from "@/lib/notifications/toast";
import { getClientApiUrl } from "@/lib/public-api-cache";

export default function PartnerApplicationForm() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedAppId, setSubmittedAppId] = useState("");
  const [copiedAppId, setCopiedAppId] = useState(false);
  const [showStatusChecker, setShowStatusChecker] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState("");
  const [statusAppId, setStatusAppId] = useState("");
  const [checkedStatus, setCheckedStatus] = useState<any>(null);
  const [statusChecking, setStatusChecking] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [error, setError] = useState("");
  const [policyAcknowledged, setPolicyAcknowledged] = useState(false);
  const [policyError, setPolicyError] = useState<string | null>(null);
  const [marketingOptIn, setMarketingOptIn] = useState(false);

  const [formData, setFormData] = useState({
    // Step 1
    fullName: "",
    email: "",
    phone: "",
    country: "",
    state: "",
    city: "",
    // Step 2
    occupation: "",
    currentWork: "",
    yearsOfExperience: "",
    relevantExperience: "",
    clientNetwork: "",
    // Step 3
    edu10thSchool: "",
    edu10thBoard: "",
    edu10thYear: "",
    edu10thPercent: "",
    edu12thSchool: "",
    edu12thBoard: "",
    edu12thYear: "",
    edu12thPercent: "",
    eduUGDegree: "",
    eduUGCollege: "",
    eduUGYear: "",
    eduUGBranch: "",
    // Step 4
    motivation: "",
    contribution: "",
    additionalInfo: ""
  });

  const updateForm = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (step === 1) {
      if (!formData.fullName || !formData.email || !formData.phone || !formData.country || !formData.city) {
        setError("Please fill all required fields in Step 1.");
        return;
      }
    } else if (step === 2) {
      if (!formData.occupation) {
        setError("Please select your occupation.");
        return;
      }
    } else if (step === 3) {
      if (!formData.edu10thSchool || !formData.edu10thBoard || !formData.edu10thYear) {
        setError("10th Standard details are mandatory.");
        return;
      }
    } else if (step === 4) {
      if (!formData.motivation) {
        setError("Please tell us why you want to become a partner.");
        return;
      }
    }
    setError("");
    setStep((prev) => prev + 1);
  };

  const prevStep = () => {
    setError("");
    setStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    setError("");

    if (!policyAcknowledged) {
      setPolicyError("Please acknowledge the Privacy Policy before submitting.");
      setError("Please acknowledge the Privacy Policy before submitting.");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Build the structured payload
      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        country: formData.country,
        state: formData.state,
        city: formData.city,
        occupation: formData.occupation,
        currentWork: formData.currentWork,
        yearsOfExperience: formData.yearsOfExperience ? parseInt(formData.yearsOfExperience) : null,
        relevantExperience: formData.relevantExperience,
        clientNetwork: formData.clientNetwork,
        education10th: {
          school: formData.edu10thSchool,
          board: formData.edu10thBoard,
          passingYear: formData.edu10thYear,
          percentage: formData.edu10thPercent
        },
        education12th: formData.edu12thSchool ? {
          school: formData.edu12thSchool,
          board: formData.edu12thBoard,
          passingYear: formData.edu12thYear,
          percentage: formData.edu12thPercent
        } : null,
        educationUndergrad: formData.eduUGDegree ? {
          degree: formData.eduUGDegree,
          college: formData.eduUGCollege,
          passingYear: formData.eduUGYear,
          branch: formData.eduUGBranch
        } : null,
        motivation: formData.motivation,
        contribution: formData.contribution,
        additionalInfo: formData.additionalInfo,
        privacyPolicyAcknowledged: true,
        policyVersion: "1.0.0",
        marketingConsent: marketingOptIn,
      };

      const res = await fetch(getClientApiUrl("/api/v1/public/business-partner/applications"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const parsed = await parseApiResponse(res);
      if (!parsed.ok) {
        const msg = parsed.errorMessage || "Failed to submit application";
        setError(msg);
        toast.error(msg);
        return;
      }

      const data = parsed.data || parsed.raw;
      const resolvedAppId =
        data?.applicationId ||
        data?.application?.applicationId ||
        data?.data?.applicationId;
      if (resolvedAppId) {
        setSubmittedAppId(resolvedAppId);
        setStatusAppId(resolvedAppId);
      }
      setConfirmationMessage(data?.emailSent ? "Check your email for the verification link." : "Save your receipt. The verification email could not be sent.");
      setIsSubmitted(true);
      toast.success("Application submitted successfully!");
      trackPartnerApplication({
        businessType: formData.occupation,
        experienceLevel: formData.yearsOfExperience,
      });
    } catch (err: unknown) {
      const cleanErr = getErrorMessage(err);
      setError(cleanErr);
      toast.error(cleanErr);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCheckStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusError("");
    setCheckedStatus(null);
    try {
      setStatusChecking(true);
      const res = await fetch(getClientApiUrl("/api/v1/public/business-partner/applications/status"), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: statusAppId.trim() }),
      });
      const parsed = await parseApiResponse(res);
      if (!parsed.ok) {
        const msg = parsed.errorMessage || "Failed to check status";
        setStatusError(msg);
        toast.error(msg);
        return;
      }
      const data = parsed.data || parsed.raw;
      setCheckedStatus(data.application);
    } catch (err: unknown) {
      const cleanErr = getErrorMessage(err);
      setStatusError(cleanErr);
      toast.error(cleanErr);
    } finally {
      setStatusChecking(false);
    }
  };

  const statusChecker = (
    <div className="pt-2 text-left">
          <button
            type="button"
            onClick={() => setShowStatusChecker((prev) => !prev)}
            className="text-xs text-[#7D4A2F] hover:underline inline-flex items-center gap-1 font-mono mb-3"
          >
            <Search className="w-3 h-3" />
            {showStatusChecker ? "Hide Application Status Checker" : "Check Application Review Status Now"}
          </button>

          {showStatusChecker && (
            <form onSubmit={handleCheckStatus} className="bg-[#111317] border border-[#22262D] rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-semibold text-[#181715] flex items-center gap-1.5 font-mono uppercase">
                <ShieldCheck className="w-4 h-4 text-[#7D4A2F]" /> Live Status Check
              </h4>
              <div className="grid grid-cols-1 gap-2.5 text-xs">
                <div>
                  <label className="block text-[11px] text-[#525754] mb-1 font-mono">Private application receipt</label>
                  <input
                    type="text"
                    value={statusAppId}
                    onChange={(e) => setStatusAppId(e.target.value)}
                    required
                    placeholder="Paste the receipt from your confirmation"
                    className="w-full bg-[#F6F3EC] border border-[#DDD6C8] rounded-lg px-3 py-2 text-[#181715] font-mono text-xs focus:outline-none focus:border-[#2F4F46]"
                  />
                </div>

              </div>

              {statusError && (
                <p className="text-[11px] text-[#9A3412] font-mono">{statusError}</p>
              )}

              {checkedStatus && (
                <div className="bg-[#F6F3EC] border border-[#DDD6C8] rounded-lg p-3 text-xs space-y-1.5 font-mono">
                  <div className="flex justify-between items-center">
                    <span className="text-[#525754]">Current Status:</span>
                    <span className="px-2 py-0.5 rounded font-bold bg-[#C2A878]/10 text-[#7D4A2F] border border-[#C2A878]/30">
                      {checkedStatus.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-[#525754]">Email Verified:</span>
                    <span className={checkedStatus.emailVerified ? "text-[#2F4F46]" : "text-amber-400"}>
                      {checkedStatus.emailVerified ? "Verified ✓" : "Pending Verification"}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={statusChecking}
                className="w-full py-2 rounded-lg bg-[#2F4F46] text-[#F7F6F2] text-xs font-semibold hover:bg-[#d8c090] transition-colors disabled:opacity-50"
              >
                {statusChecking ? "Verifying..." : "Query Status"}
              </button>
            </form>
          )}
        </div>
  );

  if (isSubmitted) {
    return (
      <div className="py-8 max-w-lg mx-auto text-center space-y-6 animate-in fade-in duration-300">
        <div className="w-16 h-16 rounded-full bg-[#EBF1EE] border border-[#C3D3CD] text-[#2F4F46] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-[#181715] mb-2">Application Submitted Successfully</h2>
          <p className="text-[#525754] text-sm leading-relaxed">
            {confirmationMessage}
          </p>
        </div>

        {submittedAppId && (
          <div className="bg-[#111317] border border-[#22262D] rounded-xl p-4 text-left space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#525754] block font-medium">
              Application Reference ID
            </span>
            <div className="flex items-center justify-between gap-3 bg-[#F6F3EC] border border-[#EAE5DA] rounded-lg px-3 py-2.5">
              <span className="min-w-0 break-all font-mono text-sm font-bold text-[#7D4A2F]">
                {submittedAppId}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(submittedAppId);
                  setCopiedAppId(true);
                  setTimeout(() => setCopiedAppId(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-mono text-[#525754] hover:text-[#181715] px-2.5 py-1 rounded bg-[#EFECE4] border border-[#DDD6C8] transition-colors"
              >
                {copiedAppId ? <Check className="w-3.5 h-3.5 text-[#2F4F46]" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedAppId ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="text-[11px] text-[#525754]">
              Save this reference number to check your application review status and schedule partner meetings.
            </p>
          </div>
        )}

        {statusChecker}

        <div className="pt-4 border-t border-[#DDD6C8] flex items-center justify-center gap-4">
          <Link
            href="/business-partner"
            className="px-4 py-2 rounded-lg border border-[#DDD6C8] hover:border-[#C8C0B2] text-xs text-[#33302B] hover:text-[#181715] transition-colors"
          >
            Return to Program Overview
          </Link>
          <button
            type="button"
            onClick={() => {
              setIsSubmitted(false);
              setStep(1);
            }}
            className="text-xs text-[#7D4A2F] hover:underline font-mono"
          >
            Submit Another Application
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {statusChecker}
      {/* Progress */}
      <div className="flex items-center justify-between mb-8 pb-8 border-b border-[#DDD6C8]">
        {[1, 2, 3, 4, 5].map((s) => (
          <div key={s} className="flex flex-col items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === s 
                ? "bg-[#2F4F46] text-[#F7F6F2]" 
                : step > s 
                  ? "bg-[#EBF1EE] border border-[#C3D3CD] text-[#2F4F46]" 
                  : "bg-[#EFECE4] text-[#525754]"
            }`}>
              {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
            </div>
            <span className="text-[10px] uppercase tracking-wider text-[#525754] hidden md:block">
              {s === 1 ? "Contact" : s === 2 ? "Professional" : s === 3 ? "Education" : s === 4 ? "Motivation" : "Review"}
            </span>
          </div>
        ))}
      </div>

      {error && (
        <div className="bg-[#F6ECE5] border border-[#DEC7B7] text-[#7D4A2F] p-4 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      {/* Forms */}
      <div className="space-y-6">
        {step === 1 && (
          <div className="space-y-4 fade-in">
            <h3 className="text-xl font-medium text-[#181715] mb-6">Personal & Contact Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="bp-full-name" className="block text-sm text-[#525754] mb-1">Full Name *</label>
                <input id="bp-full-name" type="text" value={formData.fullName} onChange={(e) => updateForm("fullName", e.target.value)} className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]" />
              </div>
              <div>
                <label htmlFor="bp-email" className="block text-sm text-[#525754] mb-1">Email Address *</label>
                <input id="bp-email" type="email" value={formData.email} onChange={(e) => updateForm("email", e.target.value)} className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]" />
              </div>
              <div>
                <label htmlFor="bp-phone" className="block text-sm text-[#525754] mb-1">Phone Number *</label>
                <input id="bp-phone" type="tel" value={formData.phone} onChange={(e) => updateForm("phone", e.target.value)} className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]" />
              </div>
              <div>
                <label htmlFor="bp-country" className="block text-sm text-[#525754] mb-1">Country *</label>
                <input id="bp-country" type="text" value={formData.country} onChange={(e) => updateForm("country", e.target.value)} className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]" />
              </div>
              <div>
                <label htmlFor="bp-state" className="block text-sm text-[#525754] mb-1">State / Province</label>
                <input id="bp-state" type="text" value={formData.state} onChange={(e) => updateForm("state", e.target.value)} className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]" />
              </div>
              <div>
                <label htmlFor="bp-city" className="block text-sm text-[#525754] mb-1">City / Location *</label>
                <input id="bp-city" type="text" value={formData.city} onChange={(e) => updateForm("city", e.target.value)} className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]" />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 fade-in">
            <h3 className="text-xl font-medium text-[#181715] mb-6">Professional Background</h3>
            <div>
              <label htmlFor="bp-occupation" className="block text-sm text-[#525754] mb-1">Current Occupation *</label>
              <select id="bp-occupation" value={formData.occupation} onChange={(e) => updateForm("occupation", e.target.value)} className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]">
                <option value="">Select Occupation...</option>
                <option value="Entrepreneur">Entrepreneur</option>
                <option value="Freelancer">Freelancer</option>
                <option value="Consultant">Consultant</option>
                <option value="Business Owner">Business Owner</option>
                <option value="Employee">Employee</option>
                <option value="Student">Student</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-[#525754] mb-1">Current Work / Organization</label>
                <input type="text" value={formData.currentWork} onChange={(e) => updateForm("currentWork", e.target.value)} className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]" />
              </div>
              <div>
                <label className="block text-sm text-[#525754] mb-1">Years of Experience</label>
                <input type="number" min="0" value={formData.yearsOfExperience} onChange={(e) => updateForm("yearsOfExperience", e.target.value)} className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-[#525754] mb-1">Relevant Experience</label>
              <textarea rows={3} value={formData.relevantExperience} onChange={(e) => updateForm("relevantExperience", e.target.value)} placeholder="Tell us about your professional/business experience..." className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]" />
            </div>
            <div>
              <label className="block text-sm text-[#525754] mb-1">Client / Business Network</label>
              <textarea rows={3} value={formData.clientNetwork} onChange={(e) => updateForm("clientNetwork", e.target.value)} placeholder="What type of businesses or networks do you have access to?" className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-8 fade-in">
            <h3 className="text-xl font-medium text-[#181715] mb-2">Education Details</h3>
            
            <div className="p-4 border border-[#DDD6C8] bg-[#F6F3EC]">
              <h4 className="text-sm font-semibold text-[#7D4A2F] mb-4">10th Standard (Mandatory)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="School / Institution *" value={formData.edu10thSchool} onChange={(e) => updateForm("edu10thSchool", e.target.value)} className="w-full bg-[#F6F3EC] border border-[#DDD6C8] p-2 text-sm text-[#181715]" />
                <input type="text" placeholder="Board *" value={formData.edu10thBoard} onChange={(e) => updateForm("edu10thBoard", e.target.value)} className="w-full bg-[#F6F3EC] border border-[#DDD6C8] p-2 text-sm text-[#181715]" />
                <input type="text" placeholder="Passing Year *" value={formData.edu10thYear} onChange={(e) => updateForm("edu10thYear", e.target.value)} className="w-full bg-[#F6F3EC] border border-[#DDD6C8] p-2 text-sm text-[#181715]" />
                <input type="text" placeholder="Percentage / Grade" value={formData.edu10thPercent} onChange={(e) => updateForm("edu10thPercent", e.target.value)} className="w-full bg-[#F6F3EC] border border-[#DDD6C8] p-2 text-sm text-[#181715]" />
              </div>
            </div>

            <div className="p-4 border border-[#EAE5DA] bg-[#F6F3EC]">
              <h4 className="text-sm font-semibold text-[#525754] mb-4">12th Standard (Optional)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="School / Institution" value={formData.edu12thSchool} onChange={(e) => updateForm("edu12thSchool", e.target.value)} className="w-full bg-[#F6F3EC] border border-[#EAE5DA] p-2 text-sm text-[#181715]" />
                <input type="text" placeholder="Board" value={formData.edu12thBoard} onChange={(e) => updateForm("edu12thBoard", e.target.value)} className="w-full bg-[#F6F3EC] border border-[#EAE5DA] p-2 text-sm text-[#181715]" />
                <input type="text" placeholder="Passing Year" value={formData.edu12thYear} onChange={(e) => updateForm("edu12thYear", e.target.value)} className="w-full bg-[#F6F3EC] border border-[#EAE5DA] p-2 text-sm text-[#181715]" />
                <input type="text" placeholder="Percentage / Grade" value={formData.edu12thPercent} onChange={(e) => updateForm("edu12thPercent", e.target.value)} className="w-full bg-[#F6F3EC] border border-[#EAE5DA] p-2 text-sm text-[#181715]" />
              </div>
            </div>

            <div className="p-4 border border-[#EAE5DA] bg-[#F6F3EC]">
              <h4 className="text-sm font-semibold text-[#525754] mb-4">Undergraduate / Diploma (Optional)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="Degree (e.g. B.Tech, BBA)" value={formData.eduUGDegree} onChange={(e) => updateForm("eduUGDegree", e.target.value)} className="w-full bg-[#F6F3EC] border border-[#EAE5DA] p-2 text-sm text-[#181715]" />
                <input type="text" placeholder="College / University" value={formData.eduUGCollege} onChange={(e) => updateForm("eduUGCollege", e.target.value)} className="w-full bg-[#F6F3EC] border border-[#EAE5DA] p-2 text-sm text-[#181715]" />
                <input type="text" placeholder="Passing Year" value={formData.eduUGYear} onChange={(e) => updateForm("eduUGYear", e.target.value)} className="w-full bg-[#F6F3EC] border border-[#EAE5DA] p-2 text-sm text-[#181715]" />
                <input type="text" placeholder="Branch / Field" value={formData.eduUGBranch} onChange={(e) => updateForm("eduUGBranch", e.target.value)} className="w-full bg-[#F6F3EC] border border-[#EAE5DA] p-2 text-sm text-[#181715]" />
              </div>
            </div>

          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 fade-in">
            <h3 className="text-xl font-medium text-[#181715] mb-6">Partnership Motivation</h3>
            <div>
              <label htmlFor="bp-motivation" className="block text-sm text-[#525754] mb-1">Why do you want to become an AXIVON Business Partner? *</label>
              <textarea id="bp-motivation" rows={4} maxLength={2000} value={formData.motivation} onChange={(e) => updateForm("motivation", e.target.value)} placeholder="Tell us why you are interested..." className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]" />
            </div>
            <div>
              <label htmlFor="bp-contribution" className="block text-sm text-[#525754] mb-1">How can you contribute?</label>
              <textarea id="bp-contribution" rows={3} maxLength={2000} value={formData.contribution} onChange={(e) => updateForm("contribution", e.target.value)} placeholder="What value do you bring to the partnership?" className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]" />
            </div>
            <div>
              <label htmlFor="bp-additional" className="block text-sm text-[#525754] mb-1">Additional Information (Optional)</label>
              <textarea id="bp-additional" rows={2} maxLength={2000} value={formData.additionalInfo} onChange={(e) => updateForm("additionalInfo", e.target.value)} className="w-full rounded-lg bg-[#F6F3EC] border border-[#DDD6C8] p-3 text-sm text-[#181715] focus:outline-none focus:border-[#2F4F46]" />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-6 fade-in">
            <h3 className="text-xl font-medium text-[#181715] mb-4">Review & Submit</h3>
            <div className="bg-[#F6F3EC] p-4 border border-[#EAE5DA] text-sm space-y-4">
              <div className="border-b border-[#EAE5DA] pb-2">
                <p className="text-[#525754] mb-1 uppercase tracking-wider text-[10px]">Personal Info</p>
                <p className="text-[#181715]">{formData.fullName} ({formData.email})</p>
                <p className="text-[#525754]">{formData.city}, {formData.country}</p>
              </div>
              <div className="border-b border-[#EAE5DA] pb-2">
                <p className="text-[#525754] mb-1 uppercase tracking-wider text-[10px]">Professional</p>
                <p className="text-[#181715]">{formData.occupation} {formData.currentWork ? `at ${formData.currentWork}` : ""}</p>
              </div>
              <div className="border-b border-[#EAE5DA] pb-2">
                <p className="text-[#525754] mb-1 uppercase tracking-wider text-[10px]">Education</p>
                <p className="text-[#181715]">10th: {formData.edu10thSchool} ({formData.edu10thYear})</p>
                {formData.eduUGDegree && <p className="text-[#181715]">UG: {formData.eduUGDegree} at {formData.eduUGCollege}</p>}
              </div>
            </div>
            {/* Privacy Policy Acknowledgement */}
            <div className="pt-2">
              <RequiredPolicyAcknowledgement
                checked={policyAcknowledged}
                onChange={(val) => {
                  setPolicyAcknowledged(val);
                  setPolicyError(null);
                  setError("");
                }}
                error={policyError}
                showVersionBadge={true}
                policyVersion="1.0.0"
              />
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-10 pt-6 border-t border-[#DDD6C8]">
        <button
          onClick={prevStep}
          disabled={step === 1 || isSubmitting}
          className="flex items-center gap-2 px-4 py-2 text-sm text-[#525754] hover:text-[#181715] disabled:opacity-30 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>

        {step < 5 ? (
          <button
            onClick={nextStep}
            className="flex items-center gap-2 bg-[#2F4F46] text-[#F7F6F2] px-6 py-2.5 text-sm font-semibold rounded-lg hover:bg-[#243E37] transition-colors"
          >
            Next Step <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-2 bg-[#2F4F46] text-[#F7F6F2] px-8 py-2.5 text-sm font-semibold rounded-lg hover:bg-[#243E37] transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Submitting..." : "Submit Application"}
          </button>
        )}
      </div>

    </div>
  );
}
