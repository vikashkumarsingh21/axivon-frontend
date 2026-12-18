"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { openVaultDocument } from "@/lib/vault";
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  MapPin,
  Receipt,
  Calendar,
  Clock,
  Briefcase,
  FileText,
  Send,
  CreditCard,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Award,
  ChevronDown,
  Sparkles,
  User,
  ShieldCheck,
  Edit2,
  X,
  ExternalLink,
  MessageSquare,
  Activity,
  Copy,
  Check,
  Eye,
  Download,
  FileCheck,
  Loader2,
} from "lucide-react";
import {
  ClientSourceBadge,
  ClientStatusBadge,
  ProjectStatusBadge,
  ServiceTypeBadge,
  ContractStatusBadge,
  PaymentRequestStatusBadge,
  PaymentGatewayBadge,
} from "@/components/admin/clients/Badges";
import {
  CLIENT_STATUS_LABELS,
  PROJECT_STATUS_LABELS,
  SERVICE_TYPE_LABELS,
} from "@/lib/clients/client-service";
import { ClientStatus, ProjectStatus, ServiceType } from "@/types/client-enums";
import { getClientApiUrl } from "@/lib/public-api-cache";

interface ContractItem {
  id: string;
  signToken?: string | null;
  status: "DRAFT" | "SENT" | "SENT_FOR_SIGNATURE" | "VIEWED" | "SIGNED" | "DECLINED" | "EXPIRED";
  templateUsed: string;
  pdfUrl: string;
  signedPdfUrl?: string | null;
  sentAt?: string | null;
  signedAt?: string | null;
  signerName?: string | null;
  signerEmail?: string | null;
  signatureMethod?: string | null;
  expiresAt?: string | null;
  createdAt: string;
  project?: {
    id: string;
    title: string;
    serviceType: string;
    quotedAmount: number;
    currency: string;
  };
}

interface PaymentRequestItem {
  id: string;
  label: string;
  amount: number;
  currency: string;
  status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED";
  expiresAt: string;
  gateway: "RAZORPAY" | "STRIPE";
  gatewayLinkId?: string | null;
  gatewayLinkUrl?: string | null;
  token: string;
  paidAt?: string | null;
  gatewayPaymentId?: string | null;
  createdAt: string;
  invoice?: {
    id: string;
    invoiceNumber: string;
    pdfUrl: string;
    issuedAt: string;
  } | null;
  project?: {
    id: string;
    title: string;
    serviceType: string;
  };
}

interface ClientDetail {
  id: string;
  fullName: string;
  companyName?: string | null;
  email: string;
  phone: string;
  source: string;
  status: ClientStatus;
  address?: string | null;
  gstNumber?: string | null;
  createdAt: string;
  updatedAt: string;
  createdByUser?: {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
  } | null;
  projects: Array<{
    id: string;
    title: string;
    description?: string | null;
    serviceType: ServiceType;
    status: ProjectStatus;
    quotedAmount: number;
    currency: string;
    startDate?: string | null;
    dueDate?: string | null;
    createdAt: string;
    contracts?: ContractItem[];
    paymentRequests?: PaymentRequestItem[];
  }>;
  notes: Array<{
    id: string;
    note: string;
    createdAt: string;
    author: {
      id: string;
      name: string;
      email: string;
      designation?: string | null;
    };
  }>;
  activityLogs: Array<{
    id: string;
    action: string;
    meta: any;
    createdAt: string;
    project?: {
      id: string;
      title: string;
      status: string;
    } | null;
  }>;
  emailLogs?: Array<{
    id: string;
    toEmail: string;
    recipientEmail?: string | null;
    templateKey: string;
    type?: string | null;
    subject: string;
    status: string;
    sentAt: string;
  }>;
}

export default function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const clientId = resolvedParams.id;

  const [client, setClient] = useState<ClientDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "success" | "error" | "info"; message: string } | null>(null);

  // Note Compose State
  const [noteContent, setNoteContent] = useState("");
  const [submittingNote, setSubmittingNote] = useState(false);

  // Status Change State
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // New Project Modal State
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: "",
    serviceType: "WEB_DEV" as ServiceType,
    status: "INQUIRY" as ProjectStatus,
    quotedAmount: "",
    currency: "INR",
    startDate: "",
    dueDate: "",
    description: "",
  });
  const [submittingProject, setSubmittingProject] = useState(false);

  // Edit Profile Modal State
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    companyName: "",
    email: "",
    phone: "",
    address: "",
    gstNumber: "",
  });
  const [submittingProfile, setSubmittingProfile] = useState(false);

  // Contract Generation & Management State (Phase 2)
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [contractForm, setContractForm] = useState({
    projectId: "",
    amount: "",
    currency: "INR",
    scope: "",
    startDate: "",
    dueDate: "",
    advanceAmount: "",
    paymentTerms: "",
  });
  const [submittingContract, setSubmittingContract] = useState(false);
  const [sendingContractId, setSendingContractId] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  // Payment Request State (Phase 3 Live)
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    projectId: "",
    label: "Advance Payment (50%)",
    amount: "",
    currency: "INR",
    expiresInDays: "2",
    gateway: "RAZORPAY",
  });
  const [submittingPaymentRequest, setSubmittingPaymentRequest] = useState(false);
  const [resendingPaymentId, setResendingPaymentId] = useState<string | null>(null);
  const [copiedPayToken, setCopiedPayToken] = useState<string | null>(null);

  const fetchClientDetails = useCallback(async () => {
    try {
      const res = await fetch(getClientApiUrl(`/api/v1/admin/clients/${clientId}`), {
        credentials: "include",
      });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setClient({
          ...json.data,
          projects: Array.isArray(json.data.projects) ? json.data.projects : [],
          notes: Array.isArray(json.data.notes) ? json.data.notes : [],
          activityLogs: Array.isArray(json.data.activityLogs) ? json.data.activityLogs : [],
          emailLogs: Array.isArray(json.data.emailLogs) ? json.data.emailLogs : [],
        });
        setProfileForm({
          fullName: json.data.fullName || "",
          companyName: json.data.companyName || "",
          email: json.data.email || "",
          phone: json.data.phone || "",
          address: json.data.address || "",
          gstNumber: json.data.gstNumber || "",
        });
      } else {
        setFeedback({ type: "error", message: json.error || "Client not found." });
      }
    } catch (err: any) {
      setFeedback({ type: "error", message: "Failed to load client details." });
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    fetchClientDetails();
  }, [fetchClientDetails]);

  // Handle Client Status Change
  const handleClientStatusChange = async (newStatus: ClientStatus) => {
    if (!client || client.status === newStatus) return;
    setUpdatingStatus(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/admin/clients/${clientId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to update status");

      setFeedback({
        type: "success",
        message: `Client status updated to ${CLIENT_STATUS_LABELS[newStatus]}. Recorded in activity log.`,
      });
      fetchClientDetails();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to update client status." });
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Handle Project Status Change
  const handleProjectStatusChange = async (projectId: string, newStatus: ProjectStatus) => {
    try {
      const res = await fetch(`/api/v1/admin/clients/${clientId}/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to update project status");

      setFeedback({
        type: "success",
        message: `Project status updated to ${PROJECT_STATUS_LABELS[newStatus]}. Recorded in activity log.`,
      });
      fetchClientDetails();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to update project status." });
    }
  };

  // Handle Note Submission
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;

    setSubmittingNote(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/admin/clients/${clientId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ note: noteContent.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to add note");

      setNoteContent("");
      setFeedback({ type: "success", message: "Internal note added to client timeline." });
      fetchClientDetails();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to add note." });
    } finally {
      setSubmittingNote(false);
    }
  };

  // Handle New Project Creation
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingProject(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/admin/clients/${clientId}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(projectForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to create project");

      setIsProjectModalOpen(false);
      setProjectForm({
        title: "",
        serviceType: "WEB_DEV",
        status: "INQUIRY",
        quotedAmount: "",
        currency: "INR",
        startDate: "",
        dueDate: "",
        description: "",
      });
      setFeedback({ type: "success", message: "New project created and linked to client." });
      fetchClientDetails();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to create project." });
    } finally {
      setSubmittingProject(false);
    }
  };

  // Handle Edit Profile Submission
  const handleEditProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingProfile(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/admin/clients/${clientId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(profileForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to update profile");

      setIsEditProfileOpen(false);
      setFeedback({ type: "success", message: "Client profile updated successfully." });
      fetchClientDetails();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to update profile." });
    } finally {
      setSubmittingProfile(false);
    }
  };

  // Open Contract Generator
  const openGenerateContractModal = (project?: any) => {
    if (!client) return;
    const targetProject = project || (client.projects.length > 0 ? client.projects[0] : null);
    setContractForm({
      projectId: targetProject?.id || "",
      amount: targetProject?.quotedAmount ? String(targetProject.quotedAmount) : "",
      currency: targetProject?.currency || "INR",
      scope: targetProject?.description || "",
      startDate: targetProject?.startDate ? targetProject.startDate.split("T")[0] : "",
      dueDate: targetProject?.dueDate ? targetProject.dueDate.split("T")[0] : "",
      advanceAmount: "",
      paymentTerms: "",
    });
    setIsContractModalOpen(true);
  };

  // Submit Contract Generation
  const handleGenerateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!client) return;
    setSubmittingContract(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/admin/clients/${clientId}/contracts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(contractForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || json.error || "Failed to generate contract");

      setIsContractModalOpen(false);
      setFeedback({
        type: "success",
        message: `Contract draft ${json.data?.id ? `(${json.data.id.slice(-6).toUpperCase()})` : ""} generated successfully. Ready for review or email dispatch.`,
      });
      fetchClientDetails();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to generate contract." });
    } finally {
      setSubmittingContract(false);
    }
  };

  // Dispatch Contract to Client via Transactional Email
  const handleSendContract = async (contractId: string) => {
    if (!client) return;
    setSendingContractId(contractId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/admin/contracts/${contractId}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || json.error || "Failed to send contract");

      setFeedback({
        type: "success",
        message: json.message || `Agreement sent to ${client.email}.`,
      });
      fetchClientDetails();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to send contract." });
    } finally {
      setSendingContractId(null);
    }
  };

  // Copy Sign Link
  const handleCopySignLink = (token: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://axivontech.in";
    const signUrl = `${origin}/contracts/${token}`;
    navigator.clipboard.writeText(signUrl);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2500);
  };

  // Open Payment Request Modal
  const openPaymentModal = (project?: any) => {
    if (!client) return;
    const targetProject = project || (client.projects.length > 0 ? client.projects[0] : null);
    const defaultAmount = targetProject?.quotedAmount ? Math.round(targetProject.quotedAmount * 0.5) : "";
    setPaymentForm({
      projectId: targetProject?.id || "",
      label: "Advance Payment (50%)",
      amount: defaultAmount ? String(defaultAmount) : "",
      currency: targetProject?.currency || "INR",
      expiresInDays: "2",
      gateway: (targetProject?.currency || "INR") === "INR" ? "RAZORPAY" : "STRIPE",
    });
    setIsPaymentModalOpen(true);
  };

  // Submit Payment Request Generation
  const handleCreatePaymentRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!client) return;
    setSubmittingPaymentRequest(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/admin/clients/${clientId}/payment-requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(paymentForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to create payment request");

      setIsPaymentModalOpen(false);
      setFeedback({
        type: "success",
        message: json.emailSent === false
          ? `Payment request created. Email was not delivered (${json.emailError || "check email settings"}).`
          : `Payment request link created and sent to ${client.email}.`,
      });
      fetchClientDetails();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to create payment request." });
    } finally {
      setSubmittingPaymentRequest(false);
    }
  };

  // Resend Payment Request
  const handleResendPaymentRequest = async (paymentId: string) => {
    if (!client) return;
    setResendingPaymentId(paymentId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/admin/payment-requests/${paymentId}/resend`, {
        method: "POST",
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || json.message || "Failed to resend payment link");

      setFeedback({
        type: "success",
        message: `Payment request link successfully resent to ${client.email}.`,
      });
      fetchClientDetails();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to resend payment link." });
    } finally {
      setResendingPaymentId(null);
    }
  };

  // Copy Pay Link
  const handleCopyPayLink = (token: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://axivontech.in";
    const payUrl = `${origin}/pay/${token}`;
    navigator.clipboard.writeText(payUrl);
    setCopiedPayToken(token);
    setTimeout(() => setCopiedPayToken(null), 2500);
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <RefreshCw className="w-8 h-8 animate-spin text-neutral-400 mx-auto mb-3" />
        <p className="text-sm text-neutral-400">Loading client profile &amp; activity history...</p>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
        <h2 className="text-lg font-bold text-white">Client Not Found</h2>
        <p className="text-sm text-neutral-400">
          The client account you requested does not exist or may have been removed.
        </p>
        <Link
          href="/admin/clients"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-800 text-sm text-white hover:bg-zinc-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Clients Directory</span>
        </Link>
      </div>
    );
  }

  const allContracts = client.projects.flatMap((p) =>
    (p.contracts || []).map((c) => ({ ...c, project: p }))
  );

  const allPaymentRequests = client.projects.flatMap((p) =>
    (p.paymentRequests || []).map((pr) => ({ ...pr, project: p }))
  );

  return (
    <div className="space-y-6 pb-24">
      {/* ─── Top Navigation Breadcrumb ─── */}
      <div className="flex items-center justify-between gap-4 text-xs text-neutral-400">
        <div className="flex items-center gap-2">
          <Link href="/admin/clients" className="hover:text-white transition-colors flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Clients Directory</span>
          </Link>
          <span>/</span>
          <span className="text-white font-medium">{client.fullName}</span>
        </div>

        <button
          onClick={fetchClientDetails}
          title="Refresh"
          className="p-1.5 rounded-lg border border-white/[0.08] bg-[#111215] text-neutral-300 hover:text-white transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Feedback banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center justify-between gap-3 ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
              : feedback.type === "info"
              ? "bg-white/[0.05] border border-white/[0.08] text-neutral-300"
              : "bg-red-500/10 border border-red-500/20 text-red-400"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="opacity-60 hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ─── Header Hero Card ─── */}
      <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#18191D] border border-white/[0.08] flex items-center justify-center text-xl font-bold text-neutral-300 shrink-0">
              {client.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-white tracking-tight">{client.fullName}</h1>
                <ClientSourceBadge source={client.source} />
              </div>

              {client.companyName ? (
                <p className="text-sm text-neutral-300 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-neutral-400" />
                  <span className="font-medium text-white">{client.companyName}</span>
                </p>
              ) : (
                <p className="text-xs text-neutral-400 italic">Individual Client</p>
              )}

              <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-400 pt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>
                    Intake: {new Date(client.createdAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </span>
                {client.createdByUser && (
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Added by: {client.createdByUser.name}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions & Status Control */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Status Dropdown */}
            <div className="flex items-center gap-2 bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2">
              <span className="text-xs font-medium text-neutral-400">Status:</span>
              <select
                disabled={updatingStatus}
                value={client.status}
                onChange={(e) => handleClientStatusChange(e.target.value as ClientStatus)}
                className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer"
              >
                {Object.entries(CLIENT_STATUS_LABELS).map(([k, label]) => (
                  <option key={k} value={k} className="bg-[#111215] text-white">
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              {/* Contract Action (Phase 2 Live) */}
              <button
                type="button"
                onClick={() => openGenerateContractModal()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/[0.05] hover:bg-white/[0.08] text-neutral-300 border border-white/[0.08] shadow-sm transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-neutral-400" />
                <span>Generate Contract</span>
              </button>

              {/* Payment Request Action (Phase 3 Live) */}
              <button
                type="button"
                onClick={() => openPaymentModal()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F4F4F5] hover:bg-white text-[#09090B] font-medium transition-colors"
              >
                <CreditCard className="w-3.5 h-3.5 text-[#09090B]" />
                <span>Request Payment</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 2-Column Core Interface ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ─── LEFT COLUMN: Profile Info & Linked Projects (5 cols) ─── */}
        <div className="lg:col-span-5 space-y-6">
          {/* Profile Card */}
          <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-neutral-300" />
                <h3 className="text-sm font-bold text-white">Client Profile</h3>
              </div>
              <button
                onClick={() => setIsEditProfileOpen(true)}
                className="inline-flex items-center gap-1 text-xs text-neutral-400 hover:text-white transition-colors"
              >
                <Edit2 className="w-3 h-3" />
                <span>Edit</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-neutral-400">Email</p>
                  <a
                    href={`mailto:${client.email}`}
                    className="font-medium text-white hover:text-white hover:underline break-all"
                  >
                    {client.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-neutral-400">Phone</p>
                  <a
                    href={`tel:${client.phone}`}
                    className="font-medium text-white hover:text-white hover:underline"
                  >
                    {client.phone}
                  </a>
                </div>
              </div>

              {client.companyName && (
                <div className="flex items-start gap-3">
                  <Building2 className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-neutral-400">Company</p>
                    <p className="font-medium text-white">{client.companyName}</p>
                  </div>
                </div>
              )}

              {client.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-neutral-400">Address</p>
                    <p className="font-medium text-white">{client.address}</p>
                  </div>
                </div>
              )}

              {client.gstNumber && (
                <div className="flex items-start gap-3">
                  <Receipt className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-neutral-400">GST Number</p>
                    <p className="font-mono font-medium text-white">{client.gstNumber}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Linked Projects Card */}
          <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">
                  Linked Projects ({client.projects.length})
                </h3>
              </div>
              <button
                onClick={() => setIsProjectModalOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#18191D] text-neutral-200 hover:bg-[#22242A] border border-white/[0.08] transition-colors"
              >
                <Plus className="w-3 h-3" />
                <span>New Project</span>
              </button>
            </div>

            {client.projects.length === 0 ? (
              <div className="py-6 text-center text-xs text-neutral-400">
                <p>No projects linked to this client yet.</p>
                <button
                  onClick={() => setIsProjectModalOpen(true)}
                  className="mt-2 text-neutral-300 hover:underline"
                >
                  Create initial project scope
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {client.projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-4 rounded-xl bg-[#18191D] border border-white/[0.07] hover:border-white/[0.08] transition-colors space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-white">{proj.title}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <ServiceTypeBadge serviceType={proj.serviceType} />
                          <span className="text-xs font-mono font-semibold text-neutral-300">
                            ₹{proj.quotedAmount.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>

                      {/* Project Status Dropdown */}
                      <select
                        value={proj.status}
                        onChange={(e) =>
                          handleProjectStatusChange(proj.id, e.target.value as ProjectStatus)
                        }
                        className="bg-[#111215] border border-white/[0.08] rounded-lg px-2.5 py-1 text-[11px] font-semibold text-zinc-300 focus:outline-none focus:border-white/20 cursor-pointer"
                      >
                        {Object.entries(PROJECT_STATUS_LABELS).map(([k, label]) => (
                          <option key={k} value={k}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {proj.description && (
                      <p className="text-xs text-neutral-300 leading-relaxed line-clamp-3">
                        {proj.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-neutral-400 pt-2 border-t border-white/[0.06]">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>Created: {new Date(proj.createdAt).toLocaleDateString("en-IN")}</span>
                      </span>
                      {proj.dueDate && (
                        <span className="text-neutral-300 flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" />
                          <span>Due: {new Date(proj.dueDate).toLocaleDateString("en-IN")}</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Contracts & Agreements Card (Phase 2) */}
          <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-neutral-400" />
                <h3 className="text-sm font-bold text-white">Contracts &amp; Agreements</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#18191D] text-neutral-300 border border-white/[0.08]">
                  {allContracts.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => openGenerateContractModal()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/[0.05] text-neutral-300 hover:bg-white/[0.08] border border-white/[0.08] transition-colors"
              >
                <Plus className="w-3 h-3" />
                <span>Generate Contract</span>
              </button>
            </div>

            {allContracts.length === 0 ? (
              <div className="py-6 text-center text-xs text-neutral-400">
                <p>No contracts generated for this client yet.</p>
                <button
                  type="button"
                  onClick={() => openGenerateContractModal()}
                  className="mt-2 text-neutral-400 hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Generate initial service agreement</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {allContracts.map((cnt) => (
                  <div
                    key={cnt.id}
                    className="p-4 rounded-xl bg-[#18191D] border border-white/[0.07] hover:border-white/[0.08] transition-colors space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-white">
                            AXV-CNT-{cnt.id.slice(-6).toUpperCase()}
                          </span>
                          <ContractStatusBadge status={cnt.status} />
                        </div>
                        <p className="text-xs text-neutral-300 mt-1 font-medium">
                          {cnt.project?.title || "Custom Software Project"}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-mono font-semibold text-emerald-400">
                          {cnt.project?.currency || "INR"} {cnt.project?.quotedAmount?.toLocaleString("en-IN") || "0"}
                        </span>
                      </div>
                    </div>

                    {cnt.status === "SIGNED" && (
                      <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Signed by {cnt.signerName || "Client"}
                            {cnt.signedAt && ` on ${new Date(cnt.signedAt).toLocaleDateString("en-IN")}`}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            openVaultDocument(
                              cnt.signedPdfUrl || `/api/v1/vault/contracts/${cnt.id}/pdf`
                            ).catch((err) => alert(err?.message || "Failed to open contract PDF."))
                          }
                          className="text-xs font-semibold underline hover:text-emerald-300"
                        >
                          View Copy
                        </button>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06] text-[11px]">
                      <div className="flex items-center gap-3 text-neutral-400">
                        <span>
                          Created: {new Date(cnt.createdAt).toLocaleDateString("en-IN")}
                        </span>
                        {cnt.sentAt && (
                          <span className="text-neutral-400">
                            Sent: {new Date(cnt.sentAt).toLocaleDateString("en-IN")}
                          </span>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2">
                        {/* Preview PDF */}
                        <button
                          type="button"
                          onClick={() =>
                            openVaultDocument(`/api/v1/vault/contracts/${cnt.id}/pdf`).catch((err) =>
                              alert(err?.message || "Failed to open contract PDF.")
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#111215] text-zinc-300 hover:text-white border border-white/[0.08] transition-colors"
                        >
                          <Eye className="w-3 h-3 text-neutral-300" />
                          <span>PDF</span>
                        </button>

                        {/* Send via Email (if DRAFT or SENT) */}
                        {(cnt.status === "DRAFT" || cnt.status === "SENT" || cnt.status === "SENT_FOR_SIGNATURE" || cnt.status === "VIEWED") && (
                          <button
                            type="button"
                            disabled={sendingContractId === cnt.id}
                            onClick={() => handleSendContract(cnt.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] text-neutral-300 hover:bg-white/[0.08] border border-white/[0.08] transition-colors disabled:opacity-50"
                          >
                            {sendingContractId === cnt.id ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <Send className="w-3 h-3" />
                            )}
                            <span>{cnt.sentAt ? "Resend" : "Send Email"}</span>
                          </button>
                        )}

                        {/* Copy Sign Link */}
                        <button
                          type="button"
                          onClick={() => handleCopySignLink(cnt.signToken || cnt.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#111215] text-zinc-300 hover:text-white border border-white/[0.08] transition-colors"
                          title="Copy public client review & sign link"
                        >
                          {copiedToken === (cnt.signToken || cnt.id) ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400 font-semibold">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-neutral-300" />
                              <span>Link</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payment Requests & Invoices Card (Phase 3) */}
          <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Payment Requests &amp; Invoices</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#18191D] text-neutral-300 border border-white/[0.08]">
                  {allPaymentRequests.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => openPaymentModal()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#18191D] text-neutral-200 hover:bg-[#22242A] border border-white/[0.08] transition-colors"
              >
                <Plus className="w-3 h-3" />
                <span>Request Payment</span>
              </button>
            </div>

            {allPaymentRequests.length === 0 ? (
              <div className="py-6 text-center text-xs text-neutral-400">
                <p>No payment requests issued for this client yet.</p>
                <button
                  type="button"
                  onClick={() => openPaymentModal()}
                  className="mt-2 text-emerald-400 hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Issue milestone payment link</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {allPaymentRequests.map((pr) => {
                  const isExpired = pr.status === "EXPIRED" || new Date(pr.expiresAt) < new Date();
                  const isPaid = pr.status === "PAID";
                  const isPending = pr.status === "PENDING" && !isExpired;

                  return (
                    <div
                      key={pr.id}
                      className="p-4 rounded-xl bg-[#18191D] border border-white/[0.07] hover:border-white/[0.08] transition-colors space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{pr.label}</span>
                            <PaymentRequestStatusBadge status={pr.status} />
                            <PaymentGatewayBadge gateway={pr.gateway} />
                          </div>
                          <p className="text-xs text-neutral-300 mt-1 font-medium">
                            {pr.project?.title || "Custom Project Scope"}
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-mono font-bold text-emerald-400">
                            {pr.currency} {pr.amount.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>

                      {/* Paid & Invoiced info */}
                      {isPaid && (
                        <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-center justify-between">
                          <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              Settled on {pr.paidAt ? new Date(pr.paidAt).toLocaleDateString("en-IN") : "Record"}
                              {pr.invoice?.invoiceNumber && ` • Ref: ${pr.invoice.invoiceNumber}`}
                            </span>
                          </span>
                          {pr.invoice && (
                            <button
                              type="button"
                              onClick={() =>
                                openVaultDocument(`/api/v1/vault/invoices/${pr.invoice!.id}/pdf`, {
                                  download: true,
                                  filename: `${pr.invoice!.invoiceNumber}.pdf`,
                                }).catch((err) => alert(err?.message || "Failed to download invoice PDF."))
                              }
                              className="text-xs font-semibold underline hover:text-emerald-300 flex items-center gap-1"
                            >
                              <Download className="w-3 h-3" />
                              <span>Invoice PDF</span>
                            </button>
                          )}
                        </div>
                      )}

                      {/* Expiry / Pending notice */}
                      {isPending && (
                        <div className="text-[11px] text-neutral-300 flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-amber-400 shrink-0" />
                          <span>
                            Expires: {new Date(pr.expiresAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      )}

                      {/* Actions row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06] text-[11px]">
                        <span className="text-[10px] font-mono text-neutral-400">
                          Created: {new Date(pr.createdAt).toLocaleDateString("en-IN")}
                        </span>

                        <div className="flex items-center gap-2">
                          {/* If Pending: Copy link, Open pay page, Resend */}
                          {isPending && (
                            <>
                              <button
                                type="button"
                                disabled={resendingPaymentId === pr.id}
                                onClick={() => handleResendPaymentRequest(pr.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] text-neutral-300 hover:bg-white/[0.08] border border-white/[0.08] transition-colors disabled:opacity-50"
                                title="Resend payment link email to client"
                              >
                                {resendingPaymentId === pr.id ? (
                                  <RefreshCw className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Send className="w-3 h-3" />
                                )}
                                <span>Resend</span>
                              </button>

                              <a
                                href={`/pay/${pr.token}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#111215] text-zinc-300 hover:text-white border border-white/[0.08] transition-colors"
                              >
                                <ExternalLink className="w-3 h-3 text-neutral-300" />
                                <span>Pay Page</span>
                              </a>

                              <button
                                type="button"
                                onClick={() => handleCopyPayLink(pr.token)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#111215] text-zinc-300 hover:text-white border border-white/[0.08] transition-colors"
                                title="Copy secure short pay URL"
                              >
                                {copiedPayToken === pr.token ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span className="text-emerald-400 font-semibold">Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3 text-neutral-300" />
                                    <span>Link</span>
                                  </>
                                )}
                              </button>
                            </>
                          )}

                          {/* If Expired: Recreate link */}
                          {isExpired && !isPaid && (
                            <button
                              type="button"
                              onClick={() =>
                                openPaymentModal({
                                  id: pr.project?.id,
                                  quotedAmount: pr.amount,
                                  currency: pr.currency,
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20 transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Create New Link</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ─── RIGHT COLUMN: Notes & Activity Timeline (7 cols) ─── */}
        <div className="lg:col-span-7 space-y-6">
          {/* Note Input Box */}
          <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-neutral-300" />
              <h3 className="text-sm font-bold text-white">Internal Team Note</h3>
            </div>
            <form onSubmit={handleAddNote} className="space-y-3">
              <textarea
                rows={3}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Log client discussion, phone call summary, deal update, or reminder for team members..."
                className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl p-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
              />
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-neutral-400">
                  Notes are permanently logged with your admin identity.
                </span>
                <button
                  type="submit"
                  disabled={submittingNote || !noteContent.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-medium  disabled:opacity-50 transition-all"
                >
                  {submittingNote ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>Post Note</span>
                </button>
              </div>
            </form>
          </div>

          {/* Unified Timeline (Notes & Activity Logs combined chronologically) */}
          <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-5 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-neutral-400" />
                <h3 className="text-sm font-bold text-white">Activity &amp; Audit Trail</h3>
              </div>
              <span className="text-xs text-neutral-400">
                {client.activityLogs.length} events logged
              </span>
            </div>

            {/* Combined Timeline Feed */}
            {client.activityLogs.length === 0 && client.notes.length === 0 && (!client.emailLogs || client.emailLogs.length === 0) ? (
              <p className="text-xs text-neutral-400 py-6 text-center">No activity recorded yet.</p>
            ) : (
              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#222730]">
                {/* Merge and sort activity logs, notes, and transactional emails chronologically descending */}
                {[
                  ...client.notes.map((n) => ({ type: "NOTE" as const, item: n, date: new Date(n.createdAt) })),
                  ...client.activityLogs.map((a) => ({ type: "LOG" as const, item: a, date: new Date(a.createdAt) })),
                  ...(client.emailLogs || []).map((e) => ({ type: "EMAIL" as const, item: e, date: new Date(e.sentAt) })),
                ]
                  .sort((a, b) => b.date.getTime() - a.date.getTime())
                  .map((entry, idx) => {
                    if (entry.type === "NOTE") {
                      const n = entry.item;
                      return (
                        <div key={`note-${n.id}-${idx}`} className="relative group">
                          {/* Timeline node */}
                          <div className="absolute -left-6 top-1.5 w-3.5 h-3.5 rounded-full bg-amber-500/20 border-2 border-amber-400 ring-4 ring-[#141820]" />
                          <div className="bg-[#18191D] border border-white/[0.08] rounded-xl p-4 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-white">
                                  {n.author?.name || "Admin"}
                                </span>
                                {n.author?.designation && (
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                                    {n.author.designation}
                                  </span>
                                )}
                                <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                                  Internal Note
                                </span>
                              </div>
                              <span className="text-[10px] font-mono text-neutral-400">
                                {new Date(n.createdAt).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-200 leading-relaxed whitespace-pre-wrap">
                              {n.note}
                            </p>
                          </div>
                        </div>
                      );
                    }

                    if (entry.type === "EMAIL") {
                      const email = entry.item;
                      const isSent = email.status === "SENT";
                      return (
                        <div key={`email-${email.id}-${idx}`} className="relative group">
                          <div className="absolute -left-6 top-1.5 w-3.5 h-3.5 rounded-full bg-white/[0.08] border-2 border-white/20 ring-4 ring-[#141820]" />
                          <div className="bg-[#18191D] border border-white/[0.08] rounded-xl p-4 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <Mail className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                                <span className="text-xs font-bold text-white truncate max-w-xs">
                                  {email.subject}
                                </span>
                                <span
                                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                    isSent
                                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                      : "bg-red-500/10 text-red-400 border border-red-500/20"
                                  }`}
                                >
                                  {email.status}
                                </span>
                              </div>
                              <span className="text-[10px] font-mono text-neutral-400">
                                {new Date(email.sentAt).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                            <div className="text-[11px] text-neutral-300 flex items-center justify-between">
                              <span>
                                Recipient: <span className="text-white font-mono">{email.toEmail || email.recipientEmail}</span>
                              </span>
                              {email.type && (
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                                  {email.type}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    }

                    // Otherwise an Activity Log
                    const act = entry.item;
                    let iconColor = "bg-white/[0.08] border-white/[0.12]";
                    let actionTitle = act.action.replace(/_/g, " ");

                    if (act.action === "CLIENT_STATUS_UPDATED") {
                      iconColor = "bg-teal-500/20 border-teal-400";
                      actionTitle = `Status updated to ${act.meta?.newStatus || "New Status"}`;
                    } else if (act.action === "PROJECT_STATUS_UPDATED") {
                      iconColor = "bg-emerald-500/20 border-emerald-400";
                      actionTitle = `Project status updated to ${act.meta?.newStatus || "New Status"}`;
                    } else if (act.action === "CLIENT_INQUIRY_RECEIVED") {
                      iconColor = "bg-white/[0.08] border-white/[0.12]";
                      actionTitle = "Public Website Inquiry Received";
                    } else if (act.action === "CLIENT_MANUAL_ENTRY_CREATED") {
                      iconColor = "bg-purple-500/20 border-purple-400";
                      actionTitle = "Client Added Manually by Admin";
                    } else if (act.action === "PROJECT_CREATED") {
                      iconColor = "bg-white/[0.08] border-white/[0.12]";
                      actionTitle = `Project Created: ${act.meta?.title || "Untitled"}`;
                    } else if (act.action === "CONTRACT_GENERATED") {
                      iconColor = "bg-amber-500/20 border-amber-400";
                      actionTitle = `Contract Draft Generated: ${act.meta?.projectTitle || "Agreement"}`;
                    } else if (act.action === "CONTRACT_SENT") {
                      iconColor = "bg-white/[0.08] border-white/[0.12]";
                      actionTitle = `Contract Sent to ${act.meta?.recipientEmail || act.meta?.sentTo || "Client"}`;
                    } else if (act.action === "CONTRACT_VIEWED") {
                      iconColor = "bg-purple-500/20 border-purple-400";
                      actionTitle = "Client Opened & Viewed Contract Link";
                    } else if (act.action === "CONTRACT_SIGNED") {
                      iconColor = "bg-emerald-500/20 border-emerald-400";
                      actionTitle = `Contract Executed by ${act.meta?.signerName || "Client"}`;
                    } else if (act.action === "PAYMENT_REQUEST_CREATED") {
                      iconColor = "bg-amber-500/20 border-amber-400";
                      actionTitle = `Payment Link Generated: ${act.meta?.label || "Payment Request"}`;
                    } else if (act.action === "PAYMENT_RECEIVED") {
                      iconColor = "bg-emerald-500/20 border-emerald-400";
                      actionTitle = `Payment Received: ${act.meta?.currency || "INR"} ${act.meta?.amount ? Number(act.meta.amount).toLocaleString("en-IN") : ""}`;
                    } else if (act.action === "PAYMENT_LINK_EXPIRED") {
                      iconColor = "bg-rose-500/20 border-rose-400";
                      actionTitle = `Payment Link Expired: ${act.meta?.label || "Payment Request"}`;
                    } else if (act.action === "PAYMENT_REQUEST_RESENT") {
                      iconColor = "bg-white/[0.08] border-white/[0.12]";
                      actionTitle = "Payment Request Link Resent";
                    }

                    return (
                      <div key={`log-${act.id}-${idx}`} className="relative group">
                        <div
                          className={`absolute -left-6 top-1.5 w-3.5 h-3.5 rounded-full ${iconColor} border-2 ring-4 ring-[#141820]`}
                        />
                        <div className="bg-[#18191D]/60 border border-white/[0.07] rounded-xl p-3.5 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white capitalize">
                              {actionTitle}
                            </span>
                            <span className="text-[10px] font-mono text-neutral-400">
                              {new Date(act.createdAt).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>

                          {/* Specific action metadata */}
                          {act.action === "CLIENT_STATUS_UPDATED" && (
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-zinc-400 line-through">
                                {CLIENT_STATUS_LABELS[act.meta?.previousStatus as ClientStatus] ||
                                  act.meta?.previousStatus}
                              </span>
                              <span className="text-zinc-500">→</span>
                              <span className="text-emerald-400 font-semibold">
                                {CLIENT_STATUS_LABELS[act.meta?.newStatus as ClientStatus] ||
                                  act.meta?.newStatus}
                              </span>
                              {act.meta?.updatedBy?.name && (
                                <span className="text-[10px] text-neutral-400">
                                  (by {act.meta.updatedBy.name})
                                </span>
                              )}
                            </div>
                          )}

                          {act.action === "PROJECT_STATUS_UPDATED" && (
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-zinc-400 line-through">
                                {PROJECT_STATUS_LABELS[act.meta?.previousStatus as ProjectStatus] ||
                                  act.meta?.previousStatus}
                              </span>
                              <span className="text-zinc-500">→</span>
                              <span className="text-emerald-400 font-semibold">
                                {PROJECT_STATUS_LABELS[act.meta?.newStatus as ProjectStatus] ||
                                  act.meta?.newStatus}
                              </span>
                              {act.meta?.updatedBy?.name && (
                                <span className="text-[10px] text-neutral-400">
                                  (by {act.meta.updatedBy.name})
                                </span>
                              )}
                            </div>
                          )}

                          {act.action === "CLIENT_INQUIRY_RECEIVED" && act.meta && (
                            <div className="text-[11px] text-neutral-300 space-y-1">
                              <p>
                                <span className="text-neutral-400">Service:</span>{" "}
                                <span className="text-white font-medium">
                                  {act.meta.serviceRequested || act.meta.serviceType}
                                </span>
                                {act.meta.budgetQuoted ? (
                                  <span>
                                    {" "}
                                    | Budget: ₹{act.meta.budgetQuoted.toLocaleString("en-IN")}
                                  </span>
                                ) : null}
                              </p>
                              {act.meta.messageSummary && (
                                <p className="italic text-neutral-400">
                                  &quot;{act.meta.messageSummary}&quot;
                                </p>
                              )}
                            </div>
                          )}

                          {act.action === "CLIENT_MANUAL_ENTRY_CREATED" && act.meta?.createdBy && (
                            <p className="text-[11px] text-neutral-300">
                              Recorded by <span className="text-white">{act.meta.createdBy.name}</span>{" "}
                              ({act.meta.createdBy.email})
                            </p>
                          )}

                          {act.action === "CONTRACT_GENERATED" && act.meta && (
                            <div className="text-[11px] text-neutral-300 space-y-1">
                              <p>
                                <span className="text-neutral-400">Template:</span>{" "}
                                <span className="text-white font-mono">{act.meta.templateUsed}</span>
                                {act.meta.quotedAmount ? (
                                  <span> | Quoted: {act.meta.currency || "INR"} {act.meta.quotedAmount.toLocaleString("en-IN")}</span>
                                ) : null}
                              </p>
                              {act.meta.createdBy?.name && (
                                <p className="text-[10px] text-neutral-400">
                                  Generated by {act.meta.createdBy.name}
                                </p>
                              )}
                            </div>
                          )}

                          {act.action === "CONTRACT_SENT" && act.meta && (
                            <div className="text-[11px] text-neutral-300 space-y-1">
                              <p>
                                <span className="text-neutral-400">Dispatched to:</span>{" "}
                                <span className="text-white font-mono">{act.meta.recipientEmail || act.meta.sentTo}</span>
                              </p>
                              {act.meta.sentBy?.name && (
                                <p className="text-[10px] text-neutral-400">
                                  Sent by {act.meta.sentBy.name}
                                </p>
                              )}
                            </div>
                          )}

                          {act.action === "CONTRACT_VIEWED" && act.meta && (
                            <div className="text-[11px] text-neutral-300">
                              <p className="text-purple-300">
                                Client accessed contract review page via secure token
                              </p>
                            </div>
                          )}

                          {act.action === "CONTRACT_SIGNED" && act.meta && (
                            <div className="text-[11px] text-emerald-400 space-y-1">
                              <p className="font-semibold">
                                Executed by {act.meta.signerName} ({act.meta.method || "Electronic Signature"})
                              </p>
                              {act.meta.signerEmail && (
                                <p className="text-[10px] text-neutral-400 font-mono">
                                  Signatory Email: {act.meta.signerEmail}
                                </p>
                              )}
                            </div>
                          )}

                          {act.action === "PAYMENT_REQUEST_CREATED" && act.meta && (
                            <div className="text-[11px] text-neutral-300 space-y-1">
                              <p>
                                <span className="text-neutral-400">Amount:</span>{" "}
                                <span className="text-emerald-400 font-semibold font-mono">
                                  {act.meta.currency || "INR"} {act.meta.amount ? Number(act.meta.amount).toLocaleString("en-IN") : ""}
                                </span>
                                {act.meta.gateway ? (
                                  <span> | Gateway: <span className="font-mono text-zinc-300">{act.meta.gateway}</span></span>
                                ) : null}
                              </p>
                              {act.meta.expiresAt && (
                                <p className="text-[10px] text-neutral-400">
                                  Expires: {new Date(act.meta.expiresAt).toLocaleDateString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </p>
                              )}
                              {act.meta.createdBy?.name && (
                                <p className="text-[10px] text-neutral-400">
                                  Created by {act.meta.createdBy.name}
                                </p>
                              )}
                            </div>
                          )}

                          {act.action === "PAYMENT_RECEIVED" && act.meta && (
                            <div className="text-[11px] text-emerald-400 space-y-1">
                              <p className="font-semibold">
                                Settled via {act.meta.gateway || "Online Gateway"} {act.meta.gatewayPaymentId ? `(${act.meta.gatewayPaymentId})` : ""}
                              </p>
                              {act.meta.invoiceNumber && (
                                <p className="text-[10px] text-neutral-300 font-mono">
                                  Tax Invoice Issued: <span className="text-white font-semibold">{act.meta.invoiceNumber}</span>
                                </p>
                              )}
                            </div>
                          )}

                          {act.action === "PAYMENT_LINK_EXPIRED" && act.meta && (
                            <div className="text-[11px] text-rose-400/90 space-y-0.5">
                              <p>Link expired automatically past cutoff date.</p>
                              {act.meta.reason && (
                                <p className="text-[10px] text-neutral-400">{act.meta.reason}</p>
                              )}
                            </div>
                          )}

                          {act.action === "PAYMENT_REQUEST_RESENT" && act.meta && (
                            <div className="text-[11px] text-neutral-300 space-y-0.5">
                              <p>
                                Payment notification re-emailed to <span className="font-mono text-white">{act.meta.recipientEmail || act.meta.sentTo}</span>
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* ─── MODAL: New Project Modal ─── */}
      {isProjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-[#111215] border border-white/[0.08] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Link New Project</h3>
              </div>
              <button
                onClick={() => setIsProjectModalOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-300 font-medium mb-1.5">
                  Service Type <span className="text-red-400">*</span>
                </label>
                <select
                  value={projectForm.serviceType}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, serviceType: e.target.value as ServiceType })
                  }
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-white/20"
                >
                  {Object.entries(SERVICE_TYPE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1.5">
                  Project Title <span className="text-neutral-400">(Optional - auto-named if blank)</span>
                </label>
                <input
                  type="text"
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  placeholder={`${client.companyName || client.fullName} — ${
                    SERVICE_TYPE_LABELS[projectForm.serviceType]
                  }`}
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1.5">
                    Initial Status
                  </label>
                  <select
                    value={projectForm.status}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, status: e.target.value as ProjectStatus })
                    }
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  >
                    {Object.entries(PROJECT_STATUS_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-neutral-300 font-medium mb-1.5">
                    Quoted Amount (INR)
                  </label>
                  <input
                    type="number"
                    value={projectForm.quotedAmount}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, quotedAmount: e.target.value })
                    }
                    placeholder="e.g. 50000"
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1.5">Start Date</label>
                  <input
                    type="date"
                    value={projectForm.startDate}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, startDate: e.target.value })
                    }
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1.5">Target Due Date</label>
                  <input
                    type="date"
                    value={projectForm.dueDate}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, dueDate: e.target.value })
                    }
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1.5">Scope / Description</label>
                <textarea
                  rows={3}
                  value={projectForm.description}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, description: e.target.value })
                  }
                  placeholder="Outline project deliverables, requirements, or architecture notes..."
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl p-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsProjectModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/[0.08] bg-[#111215] text-xs text-neutral-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingProject}
                  className="px-5 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-medium disabled:opacity-50 transition-colors"
                >
                  {submittingProject ? "Creating..." : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: Edit Profile Modal ─── */}
      {isEditProfileOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-[#111215] border border-white/[0.08] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-neutral-300" />
                <h3 className="text-base font-bold text-white">Edit Client Profile</h3>
              </div>
              <button
                onClick={() => setIsEditProfileOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditProfile} className="space-y-3 text-xs">
              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.fullName}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, fullName: e.target.value })
                  }
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-white/20"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">Company Name</label>
                <input
                  type="text"
                  value={profileForm.companyName}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, companyName: e.target.value })
                  }
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-white/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={profileForm.email}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, email: e.target.value })
                    }
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Phone</label>
                  <input
                    type="tel"
                    required
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">Address</label>
                <input
                  type="text"
                  value={profileForm.address}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, address: e.target.value })
                  }
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">GSTIN</label>
                <input
                  type="text"
                  value={profileForm.gstNumber}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, gstNumber: e.target.value })
                  }
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20 uppercase font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/[0.08] bg-[#111215] text-xs text-neutral-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingProfile}
                  className="px-5 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-medium disabled:opacity-50 transition-colors"
                >
                  {submittingProfile ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ─── MODAL: Generate Contract Modal (Phase 2) ─── */}
      {isContractModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-[#111215] border border-white/[0.08] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-neutral-400" />
                <h3 className="text-base font-bold text-white">Generate Master Services Agreement</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsContractModalOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateContract} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Target Project Scope <span className="text-red-400">*</span>
                </label>
                <select
                  required
                  value={contractForm.projectId}
                  onChange={(e) => {
                    const chosenId = e.target.value;
                    const proj = client.projects.find((p) => p.id === chosenId);
                    setContractForm({
                      ...contractForm,
                      projectId: chosenId,
                      advanceAmount: "",
                      paymentTerms: "",
                      amount: proj?.quotedAmount ? String(proj.quotedAmount) : "",
                      currency: proj?.currency || contractForm.currency,
                      scope: proj?.description || "",
                      startDate: proj?.startDate ? proj.startDate.split("T")[0] : "",
                      dueDate: proj?.dueDate ? proj.dueDate.split("T")[0] : "",
                    });
                  }}
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                >
                  {client.projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} (₹{p.quotedAmount.toLocaleString("en-IN")})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Agreed Consideration <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={contractForm.amount}
                    onChange={(e) => setContractForm({ ...contractForm, amount: e.target.value })}
                    placeholder="e.g. 150000"
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Currency</label>
                  <input
                    type="text"
                    value={contractForm.currency}
                    onChange={(e) => setContractForm({ ...contractForm, currency: e.target.value.toUpperCase() })}
                    placeholder="INR"
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Execution / Start Date</label>
                  <input
                    type="date"
                    value={contractForm.startDate}
                    onChange={(e) => setContractForm({ ...contractForm, startDate: e.target.value })}
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Milestone Due Date</label>
                  <input
                    type="date"
                    value={contractForm.dueDate}
                    onChange={(e) => setContractForm({ ...contractForm, dueDate: e.target.value })}
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">Scope Statement</label>
                <textarea
                  rows={2}
                  value={contractForm.scope}
                  onChange={(e) => setContractForm({ ...contractForm, scope: e.target.value })}
                  placeholder="Outline key deliverables, tech stack, and sprint milestones..."
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-white/20"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-3">
                  Advance due on signing
                  <input
                    type="number"
                    min="0"
                    max={contractForm.amount}
                    step="0.01"
                    placeholder="Default 40% of fee. Enter 0 for no advance."
                    value={contractForm.advanceAmount}
                    onChange={(e) => setContractForm({ ...contractForm, advanceAmount: e.target.value })}
                    className="mt-1 w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white"
                  />
                </label>
                <label className="block text-neutral-300 font-medium mb-1">Balance and milestone terms</label>
                <textarea
                  rows={2}
                  placeholder="Describe when the remaining payments are due"
                  value={contractForm.paymentTerms}
                  onChange={(e) => setContractForm({ ...contractForm, paymentTerms: e.target.value })}
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-white/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsContractModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/[0.08] bg-[#111215] text-xs text-neutral-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingContract}
                  className="px-5 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-semibold disabled:opacity-50 transition-colors"
                >
                  {submittingContract ? "Generating PDF..." : "Generate Agreement Draft"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: Request Payment Modal (Phase 3) ─── */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-[#111215] border border-white/[0.08] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Generate Secure Payment Request</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePaymentRequest} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Target Project Scope <span className="text-red-400">*</span>
                </label>
                <select
                  required
                  value={paymentForm.projectId}
                  onChange={(e) => {
                    const chosenId = e.target.value;
                    const proj = client?.projects.find((p) => p.id === chosenId);
                    const halfAmount = proj?.quotedAmount ? Math.round(proj.quotedAmount * 0.5) : "";
                    setPaymentForm({
                      ...paymentForm,
                      projectId: chosenId,
                      amount: halfAmount ? String(halfAmount) : paymentForm.amount,
                      currency: proj?.currency || paymentForm.currency,
                      gateway: (proj?.currency || paymentForm.currency) === "INR" ? "RAZORPAY" : "STRIPE",
                    });
                  }}
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                >
                  {client?.projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.currency} {p.quotedAmount.toLocaleString("en-IN")})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Milestone / Payment Label <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={paymentForm.label}
                  onChange={(e) => setPaymentForm({ ...paymentForm, label: e.target.value })}
                  placeholder="e.g. Advance Payment (50%), Sprint 1 Deliverable, Final Handover"
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Requested Amount <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="any"
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                    placeholder="e.g. 75000"
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Currency</label>
                  <select
                    value={paymentForm.currency}
                    onChange={(e) => {
                      const cur = e.target.value.toUpperCase();
                      setPaymentForm({
                        ...paymentForm,
                        currency: cur,
                        gateway: cur === "INR" ? "RAZORPAY" : "STRIPE",
                      });
                    }}
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-white/20"
                  >
                    <option value="INR">INR (₹) - Indian Rupee</option>
                    <option value="USD">USD ($) - US Dollar</option>
                    <option value="EUR">EUR (€) - Euro</option>
                    <option value="GBP">GBP (£) - British Pound</option>
                    <option value="AED">AED - UAE Dirham</option>
                    <option value="SGD">SGD ($) - Singapore Dollar</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Link Expiry Duration <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={paymentForm.expiresInDays}
                    onChange={(e) => setPaymentForm({ ...paymentForm, expiresInDays: e.target.value })}
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                  >
                    <option value="1">24 Hours (1 Day)</option>
                    <option value="2">48 Hours (2 Days) - Recommended</option>
                    <option value="7">7 Days (1 Week)</option>
                    <option value="14">14 Days (2 Weeks)</option>
                    <option value="30">30 Days (1 Month)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Payment Gateway Engine
                  </label>
                  <select
                    value={paymentForm.gateway}
                    onChange={(e) =>
                      setPaymentForm({
                        ...paymentForm,
                        gateway: e.target.value as "RAZORPAY" | "STRIPE",
                      })
                    }
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-white/20"
                  >
                    <option value="RAZORPAY">Razorpay (UPI, Netbanking, Cards, India)</option>
                    <option value="STRIPE">Stripe (International Cards, Cross-border)</option>
                  </select>
                </div>
              </div>

              <div className="bg-[#14161B] border border-white/[0.07] rounded-xl p-3 text-[11px] text-neutral-400 space-y-1">
                <div className="flex items-center gap-1.5 text-neutral-300 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Automated Workflow & Verification:</span>
                </div>
                <p>
                  1. Generates an encrypted branded short URL (<span className="text-zinc-300 font-mono">/pay/[token]</span>) with native gateway expiry.
                </p>
                <p>
                  2. Automatically emails the client with direct payment link and Axivon invoice preview.
                </p>
                <p>
                  3. Upon successful payment verification (via webhook), automatically creates an official Tax Invoice PDF, logs activity, and updates status to PAID.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/[0.08] bg-[#111215] text-xs text-neutral-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPaymentRequest}
                  className="px-5 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-medium disabled:opacity-50 transition-colors flex items-center gap-1.5"
                >
                  {submittingPaymentRequest ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating Request...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Issue Payment Request</span>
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
