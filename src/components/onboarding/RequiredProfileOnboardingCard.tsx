"use client";

import { useEffect, useId, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Link2,
  Loader2,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Upload,
  User,
} from "lucide-react";
import { getClientApiUrl } from "@/lib/public-api-cache";
import { getErrorMessage } from "@/lib/errors/client";

interface ProfilePayload {
  fullName: string;
  email: string;
  phone: string;
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  resumeUrl: string;
  headline?: string;
  bio?: string;
}

interface RequiredProfileOnboardingCardProps {
  roleHint?: "INTERN" | "EMPLOYEE";
  unlockRedirectOnComplete?: boolean;
  onCompleted?: (data: {
    redirectUrl?: string;
    profile?: ProfilePayload;
    onboardingState?: string;
  }) => void;
}

function isValidHttpsUrl(val: string): boolean {
  try {
    const parsed = new URL(val);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

function matchesHost(val: string, hostSuffix: string): boolean {
  try {
    const h = new URL(val).hostname.toLowerCase();
    return h === hostSuffix || h.endsWith(`.${hostSuffix}`);
  } catch {
    return false;
  }
}

export function RequiredProfileOnboardingCard({
  roleHint = "EMPLOYEE",
  unlockRedirectOnComplete = true,
  onCompleted,
}: RequiredProfileOnboardingCardProps) {
  const emailId = useId();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [onboardingState, setOnboardingState] = useState<string>("COMPLETED");
  const [profileComplete, setProfileComplete] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [changeEmail, setChangeEmail] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [requestingEmail, setRequestingEmail] = useState(false);

  async function requestVerifiedEmail() {
    setRequestingEmail(true);
    setError(null);
    try {
      const response = await fetch(getClientApiUrl("/api/v1/me/profile/email-change/request"), {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newEmail, currentPassword }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(getErrorMessage(result) || "Email change request failed.");
      setSuccess("Check your new mailbox to verify the change, then reload your profile.");
      setChangeEmail(false);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Email change request failed.");
    } finally {
      setCurrentPassword("");
      setRequestingEmail(false);
    }
  }

  const [form, setForm] = useState<ProfilePayload>({
    fullName: "",
    email: "",
    phone: "",
    githubUrl: "",
    linkedinUrl: "",
    portfolioUrl: "",
    resumeUrl: "",
  });

  useEffect(() => {
    let cancelled = false;
    async function loadProfile() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(getClientApiUrl("/api/v1/auth/onboarding/profile"), {
          credentials: "include",
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(getErrorMessage(data) || "Failed to load onboarding profile.");
        }
        if (cancelled) return;
        const p = data.profile || {};
        setOnboardingState(String(data.onboardingState || "COMPLETED"));
        setProfileComplete(Boolean(data.profileComplete));
        setForm({
          fullName: p.fullName || p.name || "",
          email: p.email || "",
          phone: p.phone || "",
          githubUrl: p.githubUrl || "",
          linkedinUrl: p.linkedinUrl || "",
          portfolioUrl: p.portfolioUrl || "",
          resumeUrl: p.resumeUrl || "",
        });
      } catch (e: unknown) {
        if (!cancelled) {
          setError(getErrorMessage(e) || "Failed to load profile fields.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateField = (key: keyof ProfilePayload, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
    if (error) setError(null);
    if (success) setSuccess(null);
  };

  const handleResumeUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      setFieldErrors((prev) => ({
        ...prev,
        resumeUrl: "Resume file upload must be a PDF document.",
      }));
      return;
    }

    setUploadingResume(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(getClientApiUrl("/api/v1/auth/onboarding/resume"), {
        method: "POST",
        credentials: "include",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(getErrorMessage(data) || "Resume upload failed.");
      }
      if (data.resumeUrl) {
        updateField("resumeUrl", String(data.resumeUrl));
        setSuccess(`Uploaded resume PDF (${file.name}). Save profile to confirm.`);
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err) || "Failed to upload resume PDF.");
    } finally {
      setUploadingResume(false);
      e.target.value = "";
    }
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (form.fullName.trim().length < 2) {
      errs.fullName = "Full Name must be at least 2 characters.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Enter a valid Email ID.";
    }
    if (!/^\+?[0-9()\-\s]{7,20}$/.test(form.phone.trim()) || !/^\d{7,15}$/.test(form.phone.replace(/\D/g, ""))) {
      errs.phone = "Enter a valid Phone Number (7–15 digits).";
    }
    if (!isValidHttpsUrl(form.githubUrl.trim()) || !matchesHost(form.githubUrl.trim(), "github.com")) {
      errs.githubUrl = "Enter a valid https://github.com/... profile URL.";
    }
    if (!isValidHttpsUrl(form.linkedinUrl.trim()) || !matchesHost(form.linkedinUrl.trim(), "linkedin.com")) {
      errs.linkedinUrl = "Enter a valid https://linkedin.com/... profile URL.";
    }
    if (!isValidHttpsUrl(form.portfolioUrl.trim())) {
      errs.portfolioUrl = "Enter a valid https:// Portfolio URL.";
    }
    const resume = form.resumeUrl.trim();
    const validResume =
      isValidHttpsUrl(resume) || /^\/api\/v1\/(vault|auth\/onboarding\/resume)\//.test(resume);
    if (!validResume) {
      errs.resumeUrl = "Provide an https:// resume link or upload a PDF document.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate() || saving) return;

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const wasPending = onboardingState === "S1_PROFILE_PENDING" || !profileComplete;
      const res = await fetch(getClientApiUrl("/api/v1/auth/onboarding/profile"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          githubUrl: form.githubUrl.trim(),
          linkedinUrl: form.linkedinUrl.trim(),
          portfolioUrl: form.portfolioUrl.trim(),
          resumeUrl: form.resumeUrl.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data?.fields && typeof data.fields === "object") {
          const mapped: Record<string, string> = {};
          for (const [k, v] of Object.entries(data.fields)) {
            if (Array.isArray(v) && v[0]) mapped[k] = String(v[0]);
          }
          if (Object.keys(mapped).length) setFieldErrors(mapped);
        }
        throw new Error(getErrorMessage(data) || "Failed to save onboarding profile.");
      }

      const resolvedState = String(data.onboardingState || "COMPLETED");
      setOnboardingState(resolvedState);
      setProfileComplete(true);
      setSuccess(
        resolvedState === "S2_FEE_LOCKED"
          ? "Mandatory profile saved. Complete the ₹499 onboarding system fee to unlock tasks, offer letter, and certificates."
          : "Mandatory profile completed. Your portal workspace is unlocked."
      );

      onCompleted?.({
        redirectUrl: data.redirectUrl,
        profile: form,
        onboardingState: resolvedState,
      });

      if (unlockRedirectOnComplete && wasPending) {
        const target =
          typeof data.redirectUrl === "string" && data.redirectUrl.startsWith("/")
            ? data.redirectUrl
            : roleHint === "INTERN"
            ? "/intern/dashboard"
            : "/employee/dashboard";
        setTimeout(() => {
          window.location.assign(target);
        }, 500);
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err) || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div data-intern-profile={roleHint === "INTERN" ? true : undefined} className="bg-[#111215] border border-white/[0.08] rounded-2xl p-6 flex items-center gap-3 text-xs text-[#A7B0BC]">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
        Loading required onboarding profile…
      </div>
    );
  }

  const isS1Pending = onboardingState === "S1_PROFILE_PENDING" || !profileComplete;

  return (
    <div data-intern-profile={roleHint === "INTERN" ? true : undefined} className="bg-[#111215] border border-white/[0.08] rounded-2xl p-6 space-y-5 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-bold text-white">
                {isS1Pending
                  ? "Step 2 of 2: Complete Mandatory Onboarding Profile"
                  : "Verified Portal Profile & Links"}
              </h2>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  isS1Pending
                    ? "bg-amber-500/10 border-amber-500/25 text-amber-300"
                    : "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                }`}
              >
                {isS1Pending ? "Profile Required" : "Profile Verified"}
              </span>
            </div>
            <p className="text-[11px] text-[#7E8997] mt-1">
              All fields below are required to unlock your{" "}
              {roleHint === "INTERN" ? "Intern Portal" : "Employee Portal"} workspace.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={emailId+"-name"} className="block text-[11px] font-medium text-[#A7B0BC] mb-1.5">
              Full Name <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <User className="w-3.5 h-3.5 text-[#566171] absolute left-3 top-1/2 -translate-y-1/2" />
              <input id={emailId+"-name"}
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={(e) => updateField("fullName", e.target.value)}
                placeholder="Your full legal name"
                data-icon-field className="w-full pl-10 pr-3 py-2 bg-[#0B0C0F] border border-white/[0.08] rounded-xl text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
              />
            </div>
            {fieldErrors.fullName && (
              <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.fullName}</p>
            )}
          </div>

          <div>
            <label htmlFor={emailId} className="block text-[11px] font-medium text-[#A7B0BC] mb-1.5">
              Email ID <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 text-[#566171] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id={emailId}
                type="email"
                readOnly
                title="Email changes require account verification"
                name="email"
                value={form.email}
                placeholder="you@example.com"
                data-icon-field className="w-full pl-10 pr-3 py-2 bg-[#0B0C0F] border border-white/[0.08] rounded-xl text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
              />
            </div>
            <button type="button" className="mt-2 text-xs underline" onClick={() => { setChangeEmail(!changeEmail); setCurrentPassword(""); }}>
              {changeEmail ? "Cancel email change" : "Change email"}
            </button>
            {changeEmail && <div className="grid gap-2 mt-2 text-sm">
              <label>New email <input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} autoComplete="email" /></label>
              <label>Current password <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" /></label>
              <button type="button" onClick={requestVerifiedEmail} disabled={requestingEmail || !newEmail || !currentPassword}>Send verification email</button>
            </div>}
            {fieldErrors.email && (
              <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.email}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={emailId+"-phone"} className="block text-[11px] font-medium text-[#A7B0BC] mb-1.5">
              Phone Number <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 text-[#566171] absolute left-3 top-1/2 -translate-y-1/2" />
              <input id={emailId+"-phone"}
                type="tel"
                name="phone"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="+91 98765 43210"
                data-icon-field className="w-full pl-10 pr-3 py-2 bg-[#0B0C0F] border border-white/[0.08] rounded-xl text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
              />
            </div>
            {fieldErrors.phone && (
              <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor={emailId+"-github"} className="block text-[11px] font-medium text-[#A7B0BC] mb-1.5">
              GitHub Profile URL <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <Link2 className="w-3.5 h-3.5 text-[#566171] absolute left-3 top-1/2 -translate-y-1/2" />
              <input id={emailId+"-github"}
                type="url"
                name="githubUrl"
                value={form.githubUrl}
                onChange={(e) => updateField("githubUrl", e.target.value)}
                placeholder="https://github.com/username"
                data-icon-field className="w-full pl-10 pr-3 py-2 bg-[#0B0C0F] border border-white/[0.08] rounded-xl text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
              />
            </div>
            {fieldErrors.githubUrl && (
              <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.githubUrl}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={emailId+"-linkedin"} className="block text-[11px] font-medium text-[#A7B0BC] mb-1.5">
              LinkedIn Profile URL <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <Briefcase className="w-3.5 h-3.5 text-[#566171] absolute left-3 top-1/2 -translate-y-1/2" />
              <input id={emailId+"-linkedin"}
                type="url"
                name="linkedinUrl"
                value={form.linkedinUrl}
                onChange={(e) => updateField("linkedinUrl", e.target.value)}
                placeholder="https://linkedin.com/in/username"
                data-icon-field className="w-full pl-10 pr-3 py-2 bg-[#0B0C0F] border border-white/[0.08] rounded-xl text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
              />
            </div>
            {fieldErrors.linkedinUrl && (
              <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.linkedinUrl}</p>
            )}
          </div>

          <div>
            <label htmlFor={emailId+"-portfolio"} className="block text-[11px] font-medium text-[#A7B0BC] mb-1.5">
              Portfolio Website URL <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <Globe className="w-3.5 h-3.5 text-[#566171] absolute left-3 top-1/2 -translate-y-1/2" />
              <input id={emailId+"-portfolio"}
                type="url"
                name="portfolioUrl"
                value={form.portfolioUrl}
                onChange={(e) => updateField("portfolioUrl", e.target.value)}
                placeholder="https://yourportfolio.dev"
                data-icon-field className="w-full pl-10 pr-3 py-2 bg-[#0B0C0F] border border-white/[0.08] rounded-xl text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
              />
            </div>
            {fieldErrors.portfolioUrl && (
              <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.portfolioUrl}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor={emailId+"-resume"} className="block text-[11px] font-medium text-[#A7B0BC] mb-1.5">
            Resume (HTTPS Link or PDF Upload) <span className="text-rose-400">*</span>
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <FileText className="w-3.5 h-3.5 text-[#566171] absolute left-3 top-1/2 -translate-y-1/2" />
              <input id={emailId+"-resume"}
                type="text"
                name="resumeUrl"
                value={form.resumeUrl}
                onChange={(e) => updateField("resumeUrl", e.target.value)}
                placeholder="https://drive.google.com/... or upload PDF"
                data-icon-field className="w-full pl-10 pr-3 py-2 bg-[#0B0C0F] border border-white/[0.08] rounded-xl text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
              />
            </div>

            <label className="px-3.5 py-2 rounded-xl bg-[#1B222B] hover:bg-[#232C38] border border-white/[0.08] text-white font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
              {uploadingResume ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span>{uploadingResume ? "Uploading…" : "Upload PDF"}</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleResumeUpload}
                disabled={uploadingResume}
                className="hidden"
              />
            </label>

            {form.resumeUrl.trim() && (
              <a
                href={
                  form.resumeUrl.startsWith("/api/")
                    ? getClientApiUrl(form.resumeUrl)
                    : form.resumeUrl
                }
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded-xl bg-[#0B0C0F] border border-white/[0.08] text-[#A7B0BC] hover:text-white inline-flex items-center justify-center gap-1 shrink-0"
              >
                Preview <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          {fieldErrors.resumeUrl && (
            <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.resumeUrl}</p>
          )}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving || uploadingResume}
            className="px-5 py-2.5 bg-[#F4F4F5] hover:bg-white disabled:opacity-50 text-[#09090B] font-bold rounded-xl text-xs inline-flex items-center gap-2 transition-colors"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Saving Profile…
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                {isS1Pending
                  ? "Save Profile & Unlock Workspace"
                  : "Update Onboarding Profile"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
