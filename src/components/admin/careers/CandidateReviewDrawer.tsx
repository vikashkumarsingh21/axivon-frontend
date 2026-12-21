"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  KeyRound,
  Link2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  Star,
  UserCheck,
  X,
} from "lucide-react";
import { toast } from "@/lib/notifications/toast";
import { getClientApiUrl } from "@/lib/public-api-cache";
import { getErrorMessage } from "@/lib/errors/client";
import type { OfferCandidate } from "@/components/admin/OfferLetterModal";
import {
  CAREER_APP_STATUS_CONFIG,
  type CareerApplicationItem,
  type CareerConfirmedRole,
  type CareerPasswordMode,
} from "./types";

interface CandidateReviewDrawerProps {
  application: CareerApplicationItem | null;
  postId?: string;
  postTitle?: string;
  postDepartment?: string | null;
  onClose: () => void;
  onUpdated: (updated: CareerApplicationItem) => void;
  onOpenOfferLetter: (candidate: OfferCandidate) => void;
}

function defaultPortalDomainLabel(role: CareerConfirmedRole): string {
  return role === "INTERN"
    ? "https://intern.axivontech.in"
    : "https://employee.axivontech.in";
}

export function CandidateReviewDrawer({
  application,
  postId,
  postTitle,
  postDepartment,
  onClose,
  onUpdated,
  onOpenOfferLetter,
}: CandidateReviewDrawerProps) {
  const [reviewStatus, setReviewStatus] = useState<string>("NEW");
  const [reviewNotes, setReviewNotes] = useState<string>("");
  const [reviewRating, setReviewRating] = useState<number>(0);
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedSuccess, setNotesSavedSuccess] = useState(false);

  // M2 Explicit Role Confirmation & Provisioning (never defaulted!)
  const [confirmedRole, setConfirmedRole] = useState<CareerConfirmedRole | "">("");
  const [passwordMode, setPasswordMode] = useState<CareerPasswordMode>("TEMPORARY_PASSWORD");
  const [departmentInput, setDepartmentInput] = useState<string>("");
  const [designationInput, setDesignationInput] = useState<string>("");
  const [provisioning, setProvisioning] = useState(false);
  const [resending, setResending] = useState(false);
  const [pollingStatus, setPollingStatus] = useState(false);
  const [provisionError, setProvisionError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!application) return;
    setReviewStatus(application.status);
    setReviewNotes(application.adminNotes || "");
    setReviewRating(application.rating || 0);
    setNotesSavedSuccess(false);
    setConfirmedRole("");
    setPasswordMode("TEMPORARY_PASSWORD");
    setDepartmentInput(postDepartment || application.post?.department || application.job?.department || "Engineering");
    setDesignationInput(postTitle || application.post?.title || application.job?.title || application.jobTitle || "");
    setProvisionError(null);
    setPollingStatus(false);
  }, [application?.id]);

  if (!application) return null;

  const badge = CAREER_APP_STATUS_CONFIG[application.status] || CAREER_APP_STATUS_CONFIG.NEW;
  const resolvedRoleTitle =
    postTitle || application.post?.title || application.job?.title || application.jobTitle;

  const scopedPostId = postId || application.postId || application.jobId || "";
  const buildApplicationActionUrl = (appId: string, suffix: string) =>
    scopedPostId
      ? getClientApiUrl(
          `/api/v1/admin/careers/posts/${encodeURIComponent(scopedPostId)}/applications/${encodeURIComponent(appId)}/${suffix}`
        )
      : getClientApiUrl(`/api/v1/admin/careers/applications/${encodeURIComponent(appId)}/${suffix}`);

  const fetchProvisioningStatusOnce = async (
    appId: string,
    baseApplication: CareerApplicationItem
  ) => {
    const res = await fetch(buildApplicationActionUrl(appId, "provisioning-status"), {
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = await res.json();
    const prov = data?.provisioning;
    if (!prov) return null;
    const merged: CareerApplicationItem = {
      ...baseApplication,
      status: prov.status ?? baseApplication.status,
      targetRole: prov.targetRole,
      provisionedRole: prov.provisionedRole,
      provisionedUserId: prov.provisionedUserId,
      provisionedPortalUrl: prov.provisionedPortalUrl,
      provisionedAt: prov.provisionedAt,
      credentialEmailStatus: prov.credentialEmailStatus,
      credentialEmailSentAt: prov.credentialEmailSentAt,
      credentialEmailError: prov.credentialEmailError,
    };
    onUpdated(merged);
    return merged;
  };

  const pollCredentialDelivery = async (
    appId: string,
    baseApplication: CareerApplicationItem
  ) => {
    setPollingStatus(true);
    let latestSnapshot = baseApplication;
    for (let attempt = 0; attempt < 8; attempt++) {
      await new Promise((r) => setTimeout(r, 900));
      if (!mountedRef.current) return;
      try {
        const merged = await fetchProvisioningStatusOnce(appId, latestSnapshot);
        if (!merged) break;
        latestSnapshot = merged;
        if (merged.credentialEmailStatus && merged.credentialEmailStatus !== "QUEUED") {
          if (merged.credentialEmailStatus === "SENT" || merged.credentialEmailStatus === "ACCEPTED") {
            toast.success(`Credential email delivered to ${merged.email}.`);
          } else if (merged.credentialEmailStatus === "FAILED") {
            toast.error(merged.credentialEmailError || "Credential email delivery failed.");
          }
          break;
        }
      } catch {
        break;
      }
    }
    if (mountedRef.current) setPollingStatus(false);
  };

  const handleSaveEvaluation = async () => {
    const scopedPostId = postId || application.postId || application.jobId;
    if (!scopedPostId) {
      toast.error("Cannot save evaluation without a CareerPost scope.");
      return;
    }

    setSavingNotes(true);
    setNotesSavedSuccess(false);
    try {
      const res = await fetch(
        getClientApiUrl(
          `/api/v1/admin/careers/posts/${encodeURIComponent(scopedPostId)}/applications/${encodeURIComponent(application.id)}`
        ),
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            postId: scopedPostId,
            ...(reviewStatus !== application.status ? { status: reviewStatus } : {}),
            adminNotes: reviewNotes,
            rating: reviewRating || null,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(getErrorMessage(data) || "Failed to update evaluation.");
      }
      onUpdated(data.application);
      setNotesSavedSuccess(true);
      toast.success("Candidate evaluation saved.");
    } catch (e: unknown) {
      toast.error(getErrorMessage(e) || "Failed to update evaluation.");
    } finally {
      setSavingNotes(false);
    }
  };

  const handleConfirmProvision = async () => {
    if (confirmedRole !== "INTERN" && confirmedRole !== "EMPLOYEE") {
      setProvisionError("Please explicitly select Intern Portal (INTERN) or Employee Portal (EMPLOYEE) first.");
      return;
    }

    setProvisioning(true);
    setProvisionError(null);

    try {
      const res = await fetch(buildApplicationActionUrl(application.id, "provision"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...(scopedPostId ? { postId: scopedPostId } : {}),
          role: confirmedRole,
          passwordMode,
          department: departmentInput.trim() || undefined,
          designation: designationInput.trim() || undefined,
          ...(confirmedRole === "INTERN"
            ? { track: designationInput.trim() || resolvedRoleTitle }
            : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(getErrorMessage(data) || "Failed to provision portal credentials.");
      }

      const nextApp = data.application
        ? { ...application, ...data.application }
        : application;
      if (data.application) {
        onUpdated(nextApp);
      }

      if (data.emailQueued) {
        toast.success(
          `${data.provisionedRole} portal created (${data.portalUrl}). Sending credentials via Resend…`
        );
        void pollCredentialDelivery(application.id, nextApp);
      } else {
        toast.warning(data.emailError || "Account created, but email delivery failed.");
      }
    } catch (e: unknown) {
      const msg = getErrorMessage(e) || "Provisioning failed.";
      setProvisionError(msg);
      toast.error(msg);
    } finally {
      setProvisioning(false);
    }
  };

  const handleResendCredentials = async () => {
    setResending(true);
    setProvisionError(null);
    try {
      const res = await fetch(
        buildApplicationActionUrl(application.id, "resend-credentials"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            ...(scopedPostId ? { postId: scopedPostId } : {}),
            passwordMode,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(getErrorMessage(data) || "Failed to resend credentials.");
      }
      const nextApp = data.application
        ? { ...application, ...data.application }
        : application;
      if (data.application) {
        onUpdated(nextApp);
      }
      if (data.emailQueued) {
        toast.success(`Credential email queued (${data.portalUrl}).`);
        void pollCredentialDelivery(application.id, nextApp);
      } else {
        toast.warning(data.emailError || "Email delivery is unavailable.");
      }
    } catch (e: unknown) {
      const msg = getErrorMessage(e) || "Resend failed.";
      setProvisionError(msg);
      toast.error(msg);
    } finally {
      setResending(false);
    }
  };

  const isProvisioned = Boolean(application.provisionedUserId);
  const isRejected = application.status === "REJECTED";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Review ${application.fullName}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#111215] border-l border-white/[0.08] w-full max-w-xl h-full flex flex-col overflow-hidden text-xs">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/[0.07] flex items-center justify-between bg-[#0B0C0F]">
          <div className="min-w-0 pr-3">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-white truncate">
                {application.fullName}
              </h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg} ${badge.color}`}
              >
                {badge.label}
              </span>
            </div>
            <p className="text-xs text-emerald-400 font-medium mt-0.5 truncate">
              Post: {resolvedRoleTitle}
            </p>
            <p className="text-[10px] text-[#7E8997] mt-0.5">
              Submitted {new Date(application.createdAt).toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-2 text-[#7E8997] hover:text-white rounded-xl hover:bg-[#1B222B] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-[#0B0C0F] border border-white/[0.07] rounded-2xl">
            <div className="flex items-center gap-2 text-[#A7B0BC] min-w-0">
              <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{application.email}</span>
            </div>
            {application.phone && (
              <div className="flex items-center gap-2 text-[#A7B0BC]">
                <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{application.phone}</span>
              </div>
            )}
            {application.location && (
              <div className="flex items-center gap-2 text-[#A7B0BC]">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{application.location}</span>
              </div>
            )}
            {application.experience && (
              <div className="flex items-center gap-2 text-[#A7B0BC]">
                <Clock className="w-3.5 h-3.5 text-[#D6B779] shrink-0" />
                <span>{application.experience}</span>
              </div>
            )}
          </div>

          {/* Resume Bar */}
          <div className="p-4 bg-[#16191D] border border-white/[0.07] rounded-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-white text-xs">Candidate Resume / CV</p>
                <p className="text-[10px] text-[#7E8997] truncate">
                  {application.resumeFileName || "External Document Link"}
                </p>
              </div>
            </div>
            <a
              href={application.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 bg-[#F4F4F5] hover:bg-white text-[#09090B] font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shrink-0"
            >
              View Resume <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* External Profiles */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-[#A7B0BC] uppercase tracking-wider">
              Professional Profiles
            </p>
            <div className="flex flex-wrap gap-2">
              {application.linkedinUrl && (
                <a
                  href={application.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B0C0F] hover:bg-[#1B222B] border border-white/[0.07] text-[#A7B0BC] hover:text-white transition-colors"
                >
                  <Link2 className="w-3.5 h-3.5 text-emerald-400" /> LinkedIn Profile
                </a>
              )}
              {application.githubUrl && (
                <a
                  href={application.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B0C0F] hover:bg-[#1B222B] border border-white/[0.07] text-[#A7B0BC] hover:text-white transition-colors"
                >
                  <Link2 className="w-3.5 h-3.5 text-white" /> GitHub
                </a>
              )}
              {application.portfolioUrl && (
                <a
                  href={application.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B0C0F] hover:bg-[#1B222B] border border-white/[0.07] text-[#A7B0BC] hover:text-white transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-400" /> Portfolio
                </a>
              )}
              {!application.linkedinUrl &&
                !application.githubUrl &&
                !application.portfolioUrl && (
                  <span className="text-[#566171] italic text-xs">
                    No external links supplied.
                  </span>
                )}
            </div>
          </div>

          {application.coverLetter && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-[#A7B0BC] uppercase tracking-wider">
                Cover Note / Motivation
              </p>
              <div className="p-4 bg-[#0B0C0F] border border-white/[0.07] rounded-2xl text-[#A7B0BC] leading-relaxed whitespace-pre-wrap">
                {application.coverLetter}
              </div>
            </div>
          )}

          {/* M2: Explicit Role Confirmation & Credential Provisioning */}
          <div className="pt-4 border-t border-white/[0.07] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Select Role &amp; Provision Credentials
              </p>
              {isProvisioned && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                  Provisioned as {application.provisionedRole}
                </span>
              )}
            </div>

            {isProvisioned ? (
              <div className="p-4 bg-[#0B0C0F] border border-emerald-500/25 rounded-2xl space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      {application.provisionedRole === "INTERN"
                        ? "Intern Portal Account Ready"
                        : "Employee Portal Account Ready"}
                    </p>
                    <p className="text-[11px] text-[#A7B0BC]">
                      Login ID:{" "}
                      <span className="text-white font-mono">{application.email}</span>
                    </p>
                    <p className="text-[11px] text-[#A7B0BC]">
                      Portal URL:{" "}
                      <a
                        href={
                          application.provisionedPortalUrl ||
                          defaultPortalDomainLabel(application.provisionedRole || "INTERN")
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-400 underline font-mono"
                      >
                        {application.provisionedPortalUrl ||
                          defaultPortalDomainLabel(application.provisionedRole || "INTERN")}
                      </a>
                    </p>
                    {application.provisionedAt && (
                      <p className="text-[10px] text-[#7E8997]">
                        Provisioned on {new Date(application.provisionedAt).toLocaleString()}
                      </p>
                    )}
                    {application.credentialEmailSentAt && (
                      <p className="text-[10px] text-emerald-400/90">
                        Email delivered on {new Date(application.credentialEmailSentAt).toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        application.credentialEmailStatus === "SENT" ||
                        application.credentialEmailStatus === "ACCEPTED"
                          ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                          : application.credentialEmailStatus === "QUEUED"
                          ? "bg-amber-500/10 border-amber-500/25 text-amber-300"
                          : "bg-rose-500/10 border-rose-500/25 text-rose-400"
                      }`}
                    >
                      Email: {application.credentialEmailStatus || "PENDING"}
                      {pollingStatus ? "…" : ""}
                    </span>
                    {(!application.credentialEmailStatus ||
                      application.credentialEmailStatus === "QUEUED") && (
                      <button
                        type="button"
                        onClick={() => void fetchProvisioningStatusOnce(application.id, application)}
                        disabled={pollingStatus}
                        className="text-[10px] text-[#A7B0BC] hover:text-white underline disabled:opacity-50"
                      >
                        Refresh status
                      </button>
                    )}
                  </div>
                </div>

                {application.credentialEmailError && (
                  <p className="text-[11px] text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                    {application.credentialEmailError}
                  </p>
                )}

                <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPasswordMode("TEMPORARY_PASSWORD")}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                        passwordMode === "TEMPORARY_PASSWORD"
                          ? "bg-[#1B222B] border-white/20 text-white"
                          : "bg-transparent border-white/[0.06] text-[#7E8997]"
                      }`}
                    >
                      Temporary Password
                    </button>
                    <button
                      type="button"
                      onClick={() => setPasswordMode("ACTIVATION_LINK")}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                        passwordMode === "ACTIVATION_LINK"
                          ? "bg-[#1B222B] border-white/20 text-white"
                          : "bg-transparent border-white/[0.06] text-[#7E8997]"
                      }`}
                    >
                      Activation Link (48h)
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleResendCredentials}
                    disabled={resending}
                    className="px-3.5 py-1.5 rounded-xl bg-[#1B222B] hover:bg-[#232C37] border border-white/[0.1] text-white font-semibold text-[11px] flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {resending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    Resend Credentials
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-[#0B0C0F] border border-white/[0.07] rounded-2xl space-y-4">
                <p className="text-[11px] text-[#A7B0BC] leading-relaxed">
                  Explicitly choose whether this selected candidate enters the{" "}
                  <strong className="text-white">Intern Portal</strong> or the{" "}
                  <strong className="text-white">Employee Portal</strong>. No default role is assumed.
                </p>

                {isRejected && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-[11px] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Change application status away from Rejected before provisioning credentials.
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedRole("INTERN");
                      setProvisionError(null);
                    }}
                    disabled={isRejected || provisioning}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      confirmedRole === "INTERN"
                        ? "bg-emerald-500/10 border-emerald-500/40 text-white"
                        : "bg-[#111215] border-white/[0.07] text-[#A7B0BC] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-white">Intern Portal (INTERN)</span>
                      <span className="w-3.5 h-3.5 rounded-full border border-white/30 flex items-center justify-center">
                        {confirmedRole === "INTERN" && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        )}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#7E8997] mt-1 font-mono">
                      intern.axivontech.in
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedRole("EMPLOYEE");
                      setProvisionError(null);
                    }}
                    disabled={isRejected || provisioning}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      confirmedRole === "EMPLOYEE"
                        ? "bg-[#D6B779]/10 border-[#D6B779]/45 text-white"
                        : "bg-[#111215] border-white/[0.07] text-[#A7B0BC] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-white">Employee Portal (EMPLOYEE)</span>
                      <span className="w-3.5 h-3.5 rounded-full border border-white/30 flex items-center justify-center">
                        {confirmedRole === "EMPLOYEE" && (
                          <span className="w-2 h-2 rounded-full bg-[#D6B779]" />
                        )}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#7E8997] mt-1 font-mono">
                      employee.axivontech.in
                    </p>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#A7B0BC] mb-1">
                      Department
                    </label>
                    <input
                      type="text"
                      value={departmentInput}
                      onChange={(e) => setDepartmentInput(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#111215] border border-white/[0.07] rounded-xl text-xs text-white focus:outline-none focus:border-white/25"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#A7B0BC] mb-1">
                      Designation / Track
                    </label>
                    <input
                      type="text"
                      value={designationInput}
                      onChange={(e) => setDesignationInput(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#111215] border border-white/[0.07] rounded-xl text-xs text-white focus:outline-none focus:border-white/25"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#A7B0BC] mb-1.5">
                    Credential Delivery Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPasswordMode("TEMPORARY_PASSWORD")}
                      className={`px-3 py-2 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 ${
                        passwordMode === "TEMPORARY_PASSWORD"
                          ? "bg-[#1B222B] border-white/20 text-white"
                          : "bg-[#111215] border-white/[0.07] text-[#7E8997]"
                      }`}
                    >
                      <KeyRound className="w-3.5 h-3.5" /> Temporary Password
                    </button>
                    <button
                      type="button"
                      onClick={() => setPasswordMode("ACTIVATION_LINK")}
                      className={`px-3 py-2 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 ${
                        passwordMode === "ACTIVATION_LINK"
                          ? "bg-[#1B222B] border-white/20 text-white"
                          : "bg-[#111215] border-white/[0.07] text-[#7E8997]"
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5" /> 48h Activation Link
                    </button>
                  </div>
                </div>

                {provisionError && (
                  <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-[11px] flex items-center gap-2">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {provisionError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleConfirmProvision}
                  disabled={!confirmedRole || provisioning || isRejected}
                  className="w-full py-2.5 px-4 bg-[#F4F4F5] hover:bg-white disabled:bg-[#23262B] disabled:text-[#66707F] text-[#09090B] font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  {provisioning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Creating Account &amp; Sending Email…
                    </>
                  ) : confirmedRole ? (
                    <>
                      <UserCheck className="w-4 h-4" />
                      Confirm {confirmedRole} &amp; Email Credentials ({confirmedRole === "INTERN" ? "intern.axivontech.in" : "employee.axivontech.in"})
                    </>
                  ) : (
                    "Select INTERN or EMPLOYEE Above to Continue"
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Hiring Evaluation & Status */}
          <div className="pt-4 border-t border-white/[0.07] space-y-4">
            <p className="text-xs font-bold text-white uppercase tracking-wider">
              Hiring Evaluation &amp; Status
            </p>

            <div>
              <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                Application Status
              </label>
              <select
                value={reviewStatus}
                disabled={application.status === "SELECTED"}
                onChange={(e) => setReviewStatus(e.target.value)}
                className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500/50"
              >
                <option value="NEW">New</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="SHORTLISTED">Shortlisted</option>
                <option value="INTERVIEW">Interview Scheduled</option>
                {application.status === "SELECTED" && <option value="SELECTED">Selected</option>}
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                Candidate Rating (1–5 Stars)
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className={`p-1.5 rounded-lg border transition-colors ${
                      reviewRating >= star
                        ? "bg-[#D6B779]/15 border-[#D6B779]/30 text-[#D6B779]"
                        : "bg-[#0B0C0F] border-white/[0.07] text-[#566171] hover:text-[#A7B0BC]"
                    }`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                Internal Admin Review Notes (Private)
              </label>
              <textarea
                rows={3}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Private interview notes or evaluation feedback…"
                className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            {application.reviewedBy && (
              <p className="text-[10px] text-[#566171]">
                Last reviewed by {application.reviewedBy.name} on{" "}
                {application.reviewedAt
                  ? new Date(application.reviewedAt).toLocaleDateString()
                  : "recent"}
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/[0.07] bg-[#0B0C0F] flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs text-emerald-400 font-medium">
            {notesSavedSuccess ? "Evaluation saved" : ""}
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() =>
                onOpenOfferLetter({
                  candidateName: application.fullName,
                  candidateEmail: application.email,
                  designation: resolvedRoleTitle,
                  applicationId: application.id,
                })
              }
              className="px-4 py-2 bg-[#A65336] hover:bg-[#8E452C] text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-colors"
            >
              <Mail className="w-3.5 h-3.5" /> Offer Letter
            </button>

            <button
              type="button"
              onClick={handleSaveEvaluation}
              disabled={savingNotes}
              className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-[#04130E] font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors"
            >
              {savingNotes ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" /> Save Evaluation
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
