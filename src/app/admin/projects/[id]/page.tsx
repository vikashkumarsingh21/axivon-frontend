"use client";

import { use, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { openVaultDocument } from "@/lib/vault";
import { EntityActivityTimeline } from "@/components/shared/EntityActivityTimeline";
import {
  ChevronLeft,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  RefreshCw,
  FolderGit2,
  Calendar,
  CreditCard,
  Copy,
  Check,
  ExternalLink,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  FileText,
  User,
  Building,
  TrendingUp,
  X,
  ShieldCheck,
  Sparkles,
  Banknote,
} from "lucide-react";
import { getErrorMessage } from "@/lib/errors/client";

interface Milestone {
  id: string;
  projectId: string;
  title: string;
  description?: string | null;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED";
  order: number;
  targetDate?: string | null;
  completionDate?: string | null;
  isClientVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PaymentRequest {
  id: string;
  projectId?: string | null;
  label: string;
  amount: number;
  currency: string;
  status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED";
  paymentMode?: string | null;
  cashReceiptNote?: string | null;
  cashReceivedById?: string | null;
  expiresAt: string;
  token: string;
  milestoneId?: string | null;
  milestone?: {
    id: string;
    title: string;
  } | null;
  paidAt?: string | null;
  invoice?: {
    id: string;
    invoiceNumber: string;
    pdfUrl: string;
    issuedAt: string;
  } | null;
  createdAt: string;
}

interface ProjectDetail {
  id: string;
  name: string;
  description?: string | null;
  status: string;
  startDate?: string | null;
  endDate?: string | null;
  quotedAmount?: number | null;
  progressPercentage?: number;
  qaStatus?: string | null;
  client?: {
    id: string;
    fullName?: string | null;
    name?: string | null;
    companyName?: string | null;
    email: string;
    phone?: string | null;
  } | null;
  clientUser?: {
    id: string;
    name?: string | null;
    email: string;
    status: string;
  } | null;
  _count?: {
    tasks: number;
    members: number;
    milestones: number;
    paymentRequests: number;
  };
}

export default function AdminProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const projectId = resolvedParams.id;

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"milestones" | "overview">("milestones");
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Milestone Modal State
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
  const [milestoneFormLoading, setMilestoneFormLoading] = useState(false);
  const [milestoneForm, setMilestoneForm] = useState({
    title: "",
    description: "",
    targetDate: "",
    order: 0,
    isClientVisible: true,
  });

  // Payment Request Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentFormLoading, setPaymentFormLoading] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    label: "",
    amount: "",
    currency: "INR",
    milestoneId: "",
    description: "",
    paymentMode: "ONLINE" as "ONLINE" | "CASH",
  });

  // Cash Payment Receipt Modal State
  const [cashModalOpen, setCashModalOpen] = useState(false);
  const [selectedCashPayment, setSelectedCashPayment] = useState<PaymentRequest | null>(null);
  const [cashReceiptNote, setCashReceiptNote] = useState("");
  const [markingCashPaid, setMarkingCashPaid] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [projRes, mileRes, payRes] = await Promise.all([
        fetch(`/api/v1/admin/projects/${projectId}`, { credentials: "include" }),
        fetch(`/api/v1/admin/projects/${projectId}/milestones`, { credentials: "include" }),
        fetch(`/api/v1/admin/projects/${projectId}/payment-requests`, { credentials: "include" }),
      ]);

      if (projRes.ok) {
        const projData = await projRes.json();
        setProject(projData.data || null);
      }

      if (mileRes.ok) {
        const mileData = await mileRes.json();
        setMilestones(mileData.milestones || []);
      }

      if (payRes.ok) {
        const payData = await payRes.json();
        setPaymentRequests(payData.paymentRequests || []);
      }
    } catch (err: any) {
      setFeedback({ type: "error", message: getErrorMessage(err) || "Failed to load project details." });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Milestone actions
  const handleCreateMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!milestoneForm.title.trim()) return;

    setMilestoneFormLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/projects/${projectId}/milestones`, {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...milestoneForm,
          order: Number(milestoneForm.order) || milestones.length + 1,
          targetDate: milestoneForm.targetDate ? new Date(milestoneForm.targetDate).toISOString() : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create milestone");

      setIsMilestoneModalOpen(false);
      setMilestoneForm({ title: "", description: "", targetDate: "", order: 0, isClientVisible: true });
      setFeedback({ type: "success", message: `Milestone "${data.milestone.title}" created successfully!` });
      loadAll();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to create milestone." });
    } finally {
      setMilestoneFormLoading(false);
    }
  };

  const handleUpdateMilestoneStatus = async (milestoneId: string, status: string) => {
    try {
      const res = await fetch(`/api/v1/admin/projects/${projectId}/milestones/${milestoneId}`, {
        credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          completionDate: status === "COMPLETED" ? new Date().toISOString() : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update milestone status");

      setFeedback({ type: "success", message: `Milestone status updated to ${status}` });
      loadAll();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to update milestone." });
    }
  };

  const handleReorderMilestone = async (milestoneId: string, newOrder: number) => {
    if (newOrder < 1) return;
    try {
      const res = await fetch(`/api/v1/admin/projects/${projectId}/milestones/${milestoneId}`, {
        credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: newOrder }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reorder milestone");

      loadAll();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to reorder." });
    }
  };

  const handleDeleteMilestone = async (milestoneId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete milestone "${title}"?`)) return;
    try {
      const res = await fetch(`/api/v1/admin/projects/${projectId}/milestones/${milestoneId}`, {
        credentials: "include",
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete milestone");

      setFeedback({ type: "success", message: `Milestone "${title}" deleted.` });
      loadAll();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to delete milestone." });
    }
  };

  // Payment Request actions
  const handleCreatePaymentRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentForm.label.trim() || !paymentForm.amount) return;

    setPaymentFormLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/projects/${projectId}/payment-requests`, {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: paymentForm.label.trim(),
          amount: parseFloat(paymentForm.amount),
          currency: paymentForm.currency,
          paymentMode: paymentForm.paymentMode,
          milestoneId: paymentForm.milestoneId || undefined,
          description: paymentForm.description || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create payment request");

      setIsPaymentModalOpen(false);
      setPaymentForm({
        label: "",
        amount: "",
        currency: "INR",
        milestoneId: "",
        description: "",
        paymentMode: "ONLINE",
      });
      setFeedback({
        type: "success",
        message: data.emailSent === false
          ? `Payment request "${data.paymentRequest.label}" issued (email skipped: ${data.emailError || "no client email"}).`
          : `Payment request "${data.paymentRequest.label}" issued and emailed successfully!`,
      });
      loadAll();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to create payment request." });
    } finally {
      setPaymentFormLoading(false);
    }
  };

  const handleMarkCashPaid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCashPayment) return;
    setMarkingCashPaid(true);
    try {
      const res = await fetch(`/api/v1/admin/payment-requests/${selectedCashPayment.id}/mark-cash-paid`, {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cashReceiptNote: cashReceiptNote.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to mark payment as cash paid");

      setFeedback({
        type: "success",
        message: `Payment "${selectedCashPayment.label}" successfully marked as PAID (Cash). Project kicked off & invoice generated.`,
      });
      setCashModalOpen(false);
      setSelectedCashPayment(null);
      setCashReceiptNote("");
      loadAll();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to record cash payment." });
    } finally {
      setMarkingCashPaid(false);
    }
  };

  const handleCopyPayLink = (token: string) => {
    const payUrl = `${window.location.origin}/pay/${token}`;
    navigator.clipboard.writeText(payUrl);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2500);
  };

  const openMilestoneLinkedPayment = (milestone: Milestone) => {
    setPaymentForm({
      label: `Settlement: ${milestone.title}`,
      amount: "",
      currency: "INR",
      milestoneId: milestone.id,
      description: `Disbursement for milestone completion: ${milestone.title}`,
      paymentMode: "ONLINE",
    });
    setIsPaymentModalOpen(true);
  };

  const completedMilestonesCount = milestones.filter((m) => m.status === "COMPLETED").length;
  const progressPercent = milestones.length > 0 ? Math.round((completedMilestonesCount / milestones.length) * 100) : (project?.progressPercentage || 0);

  const totalBilled = paymentRequests.reduce((acc, pr) => acc + pr.amount, 0);
  const totalPaid = paymentRequests.filter((pr) => pr.status === "PAID").reduce((acc, pr) => acc + pr.amount, 0);
  const totalPending = paymentRequests.filter((pr) => pr.status === "PENDING").reduce((acc, pr) => acc + pr.amount, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 text-white">
      {/* Top Breadcrumb & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-400 mb-2">
            <Link href="/admin/projects" className="hover:text-white flex items-center gap-1 transition-colors">
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Projects</span>
            </Link>
            <span>/</span>
            <span className="text-white font-medium">{project?.name || "Project Detail"}</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {project?.name || "Loading Project..."}
            </h1>
            {project?.status && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                {project.status.replace("_", " ")}
              </span>
            )}
          </div>
          {project?.client && (
            <p className="text-xs text-neutral-400 mt-1 flex items-center gap-2">
              <Building className="w-3.5 h-3.5 text-gray-500" />
              <span>{project.client.companyName || project.client.fullName || project.client.name}</span>
              <span>·</span>
              <span>{project.client.email}</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadAll()}
            disabled={loading}
            className="px-3 py-2 rounded-xl border border-white/10 bg-[#18191D] hover:bg-white/5 text-gray-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => setIsPaymentModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Issue Payment Request</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
              : "bg-red-500/10 border-red-500/20 text-red-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-white text-xs">
            ✕
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-white/[0.07] flex items-center gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab("milestones")}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === "milestones"
              ? "border-white text-white font-medium"
              : "border-transparent text-neutral-400 hover:text-white"
          }`}
        >
          <FolderGit2 className="w-4 h-4" />
          <span>Milestones & Billing</span>
          <span className="px-1.5 py-0.5 rounded-full text-[11px] bg-white/10 text-gray-300">
            {milestones.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("overview")}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === "overview"
              ? "border-white text-white font-medium"
              : "border-transparent text-neutral-400 hover:text-white"
          }`}
        >
          <User className="w-4 h-4" />
          <span>Project Overview & Client Info</span>
        </button>
      </div>

      {/* TAB 1: Milestones & Billing */}
      {activeTab === "milestones" && (
        <div className="space-y-8">
          {/* Metrics Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5">
              <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Milestone Progress</span>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-2xl font-extrabold text-white">
                  {completedMilestonesCount} / {milestones.length}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-400">{progressPercent}%</span>
              </div>
              <div className="w-full bg-[#18191D] h-1.5 rounded-full mt-3 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5">
              <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Total Contract Billed</span>
              <div className="text-2xl font-extrabold text-white mt-2">
                ₹{totalBilled.toLocaleString()}
              </div>
              <p className="text-xs text-neutral-400 mt-1 font-medium">{paymentRequests.length} payment requests issued</p>
            </div>

            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5">
              <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Collected / Settled</span>
              <div className="text-2xl font-extrabold text-emerald-400 mt-2">
                ₹{totalPaid.toLocaleString()}
              </div>
              <p className="text-xs text-neutral-400 mt-1 font-medium">Verified advance & milestone disbursements</p>
            </div>

            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5">
              <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Outstanding Pending</span>
              <div className="text-2xl font-extrabold text-amber-400 mt-2">
                ₹{totalPending.toLocaleString()}
              </div>
              <p className="text-xs text-neutral-400 mt-1 font-medium">Awaiting client payment link settlement</p>
            </div>
          </div>

          {/* Section 1: Milestones */}
          <div className="bg-[#111215] border border-white/[0.07] rounded-2xl overflow-hidden shadow-xs">
            <div className="p-5 sm:p-6 border-b border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <FolderGit2 className="w-5 h-5 text-emerald-400" />
                  Engineering Milestones & Deliverables
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Ordered milestone roadmap visible to client upon portal sync.
                </p>
              </div>

              <button
                onClick={() => {
                  setMilestoneForm({
                    title: "",
                    description: "",
                    targetDate: "",
                    order: milestones.length + 1,
                    isClientVisible: true,
                  });
                  setIsMilestoneModalOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Milestone</span>
              </button>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {milestones.length === 0 ? (
                <div className="p-12 text-center text-sm text-neutral-400">
                  No milestones added yet. Click &quot;Add Milestone&quot; to establish the project roadmap.
                </div>
              ) : (
                milestones.map((milestone, idx) => {
                  const isCompleted = milestone.status === "COMPLETED";
                  const isInProgress = milestone.status === "IN_PROGRESS";

                  return (
                    <div
                      key={milestone.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#18191D]/50 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        {/* Order & Reorder Controls */}
                        <div className="flex flex-col items-center gap-1 shrink-0">
                          <button
                            onClick={() => handleReorderMilestone(milestone.id, milestone.order - 1)}
                            disabled={idx === 0}
                            className="p-1 text-gray-500 hover:text-white disabled:opacity-20"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 h-7 rounded-lg bg-[#18191D] border border-white/[0.07] font-mono text-xs font-bold text-gray-300 flex items-center justify-center">
                            #{milestone.order}
                          </span>
                          <button
                            onClick={() => handleReorderMilestone(milestone.id, milestone.order + 1)}
                            disabled={idx === milestones.length - 1}
                            className="p-1 text-gray-500 hover:text-white disabled:opacity-20"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Title & Description */}
                        <div>
                          <div className="flex items-center gap-2.5">
                            <h3 className="font-semibold text-white text-sm">{milestone.title}</h3>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                isCompleted
                                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                  : isInProgress
                                  ? "bg-white/[0.05] border-white/[0.08] text-neutral-300"
                                  : milestone.status === "BLOCKED"
                                  ? "bg-red-500/10 border-red-500/20 text-red-400"
                                  : "bg-gray-500/10 border-gray-500/20 text-gray-400"
                              }`}
                            >
                              {milestone.status}
                            </span>
                            {milestone.isClientVisible && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/5 text-emerald-400/80 border border-emerald-500/10">
                                Client Visible
                              </span>
                            )}
                          </div>
                          {milestone.description && (
                            <p className="text-xs text-neutral-400 mt-1 max-w-xl">{milestone.description}</p>
                          )}
                          <div className="flex items-center gap-4 text-[11px] text-neutral-500 mt-2">
                            {milestone.targetDate && (
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-gray-400" />
                                Target: {new Date(milestone.targetDate).toLocaleDateString()}
                              </span>
                            )}
                            {milestone.completionDate && (
                              <span className="flex items-center gap-1 text-emerald-400/80">
                                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                Completed: {new Date(milestone.completionDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Milestone Actions */}
                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        {isCompleted ? (
                          <button
                            onClick={() => handleUpdateMilestoneStatus(milestone.id, "IN_PROGRESS")}
                            className="px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#18191D] hover:bg-white/10 text-xs text-gray-300 font-medium transition-colors"
                            title="Re-open Milestone"
                          >
                            Reopen
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUpdateMilestoneStatus(milestone.id, "COMPLETED")}
                            className="px-3 py-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20 text-xs text-emerald-400 font-semibold flex items-center gap-1.5 transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Mark Completed</span>
                          </button>
                        )}

                        <button
                          onClick={() => openMilestoneLinkedPayment(milestone)}
                          className="px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#18191D] hover:bg-white/10 text-xs text-gray-300 font-medium flex items-center gap-1 transition-colors"
                          title="Issue Payment Request for this Milestone"
                        >
                          <CreditCard className="w-3 h-3 text-emerald-400" />
                          <span>Bill Milestone</span>
                        </button>

                        <button
                          onClick={() => handleDeleteMilestone(milestone.id, milestone.title)}
                          className="p-1.5 rounded-lg border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs transition-colors"
                          title="Delete Milestone"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Section 2: Payment Requests & Invoices */}
          <div className="bg-[#111215] border border-white/[0.07] rounded-2xl overflow-hidden shadow-xs">
            <div className="p-5 sm:p-6 border-b border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-400" />
                  Payment Requests & GST Invoices
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Milestone-linked payment links, instant payment URLs, and auto-generated GST invoices.
                </p>
              </div>

              <button
                onClick={() => {
                  setPaymentForm({
                    label: "",
                    amount: "",
                    currency: "INR",
                    milestoneId: "",
                    description: "",
                    paymentMode: "ONLINE",
                  });
                  setIsPaymentModalOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-medium flex items-center gap-1.5 transition-colors self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Issue Payment Request</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#A7B0BC]">
                <thead className="bg-[#101318]/80 text-neutral-400 text-[11px] uppercase font-bold tracking-wider border-b border-white/[0.07]">
                  <tr>
                    <th className="px-6 py-3.5">Payment Label / Milestone</th>
                    <th className="px-6 py-3.5">Amount</th>
                    <th className="px-6 py-3.5">Mode</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Pay Link / Admin Action</th>
                    <th className="px-6 py-3.5">GST Tax Invoice</th>
                    <th className="px-6 py-3.5 text-right">Date Issued</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {paymentRequests.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-12 text-center text-sm text-neutral-400">
                        No payment requests issued for this project yet.
                      </td>
                    </tr>
                  ) : (
                    paymentRequests.map((pr) => {
                      const isPaid = pr.status === "PAID";
                      const isPending = pr.status === "PENDING";
                      const isExpired = pr.status === "EXPIRED";

                      return (
                        <tr key={pr.id} className="hover:bg-[#18191D]/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-semibold text-white">{pr.label}</div>
                            {pr.milestone && (
                              <span className="inline-block mt-0.5 text-[11px] text-emerald-400 font-medium">
                                Linked: {pr.milestone.title}
                              </span>
                            )}
                          </td>

                          <td className="px-6 py-4 font-mono font-bold text-white text-sm whitespace-nowrap">
                            {pr.currency === "INR" ? "₹" : pr.currency}{" "}
                            {pr.amount.toLocaleString()}
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                                pr.paymentMode === "CASH"
                                  ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                                  : "bg-white/[0.05] border-white/[0.08] text-neutral-300"
                              }`}
                            >
                              {pr.paymentMode || "ONLINE"}
                            </span>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                isPaid
                                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                  : isPending
                                  ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                                  : isExpired
                                  ? "bg-red-500/10 border-red-500/20 text-red-400"
                                  : "bg-gray-500/10 border-gray-500/20 text-gray-400"
                              }`}
                            >
                              {pr.status}
                            </span>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              {isPending && (
                                <button
                                  onClick={() => {
                                    setSelectedCashPayment(pr);
                                    setCashReceiptNote("");
                                    setCashModalOpen(true);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-xs text-amber-300 font-semibold flex items-center gap-1 transition-colors"
                                  title="Admin: Mark Paid via Cash or Direct Bank Deposit"
                                >
                                  <Banknote className="w-3.5 h-3.5 text-amber-400" />
                                  <span>Mark Paid (Cash)</span>
                                </button>
                              )}
                              <button
                                onClick={() => handleCopyPayLink(pr.token)}
                                className="px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#18191D] hover:bg-white/10 text-xs text-gray-300 font-mono flex items-center gap-1.5 transition-colors"
                                title="Copy Pay Link to Clipboard"
                              >
                                {copiedToken === pr.token ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    <span className="text-emerald-400 font-sans">Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5 text-gray-400" />
                                    <span>/pay/{pr.token.slice(0, 8)}...</span>
                                  </>
                                )}
                              </button>
                              <a
                                href={`/pay/${pr.token}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg border border-white/10 bg-[#18191D] hover:bg-white/10 text-gray-400 hover:text-white"
                                title="Open Pay Link"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                            {pr.cashReceiptNote && (
                              <div className="text-[10px] text-gray-400 mt-1 max-w-xs truncate" title={pr.cashReceiptNote}>
                                Note: {pr.cashReceiptNote}
                              </div>
                            )}
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            {pr.invoice ? (
                              <button
                                type="button"
                                onClick={() =>
                                  openVaultDocument(`/api/v1/vault/invoices/${pr.invoice!.id}/pdf`).catch(
                                    (err) => alert(err?.message || "Failed to open invoice PDF.")
                                  )
                                }
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/20 transition-colors"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>{pr.invoice.invoiceNumber} (PDF)</span>
                              </button>
                            ) : isPaid ? (
                              <span className="text-xs text-neutral-400 italic">Invoice Generating...</span>
                            ) : (
                              <span className="text-xs text-neutral-500 italic">Pending Payment</span>
                            )}
                          </td>

                          <td className="px-6 py-4 text-right text-neutral-400 whitespace-nowrap">
                            {new Date(pr.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Overview & Client Info */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-emerald-400" />
              Project Specifications
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-neutral-500 uppercase tracking-wider font-bold">Project Name</span>
                <p className="text-white text-sm font-semibold mt-0.5">{project?.name}</p>
              </div>
              <div>
                <span className="text-neutral-500 uppercase tracking-wider font-bold">Scope / Description</span>
                <p className="text-gray-300 mt-0.5">{project?.description || "No description provided."}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <span className="text-neutral-500 uppercase tracking-wider font-bold">Start Date</span>
                  <p className="text-gray-300 mt-0.5">
                    {project?.startDate ? new Date(project.startDate).toLocaleDateString() : "—"}
                  </p>
                </div>
                <div>
                  <span className="text-neutral-500 uppercase tracking-wider font-bold">End Date</span>
                  <p className="text-gray-300 mt-0.5">
                    {project?.endDate ? new Date(project.endDate).toLocaleDateString() : "—"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Building className="w-4 h-4 text-emerald-400" />
              Client & Portal Account
            </h3>
            {project?.client ? (
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-neutral-500 uppercase tracking-wider font-bold">Company / Organization</span>
                  <p className="text-white text-sm font-semibold mt-0.5">
                    {project.client.companyName || project.client.fullName || project.client.name}
                  </p>
                </div>
                <div>
                  <span className="text-neutral-500 uppercase tracking-wider font-bold">Primary Contact Email</span>
                  <p className="text-gray-300 mt-0.5">{project.client.email}</p>
                </div>
                <div>
                  <span className="text-neutral-500 uppercase tracking-wider font-bold">Client Portal Login Account</span>
                  <p className="text-emerald-400 font-medium mt-0.5">
                    {project.clientUser ? (
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        Activated User ({project.clientUser.email}) · Status: {project.clientUser.status}
                      </span>
                    ) : (
                      <span className="text-amber-400">
                        Pending Kickoff Advance / Contract Execution Provisioning
                      </span>
                    )}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500">No client profile directly linked to this project record.</p>
            )}
          </div>
        </div>
      )}

      {/* CREATE MILESTONE MODAL */}
      {isMilestoneModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="bg-[#111215] border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-emerald-400" />
                Add Project Milestone
              </h2>
              <button
                onClick={() => setIsMilestoneModalOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMilestone} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Milestone Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Core API Architecture & Database Setup"
                  value={milestoneForm.title}
                  onChange={(e) => setMilestoneForm({ ...milestoneForm, title: e.target.value })}
                  className="w-full h-10 px-3 bg-[#18191D] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-white/20"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Description / Deliverables</label>
                <textarea
                  rows={3}
                  placeholder="Key deliverables and acceptance criteria for this milestone..."
                  value={milestoneForm.description}
                  onChange={(e) => setMilestoneForm({ ...milestoneForm, description: e.target.value })}
                  className="w-full p-3 bg-[#18191D] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-white/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Target Date</label>
                  <input
                    type="date"
                    value={milestoneForm.targetDate}
                    onChange={(e) => setMilestoneForm({ ...milestoneForm, targetDate: e.target.value })}
                    className="w-full h-10 px-3 bg-[#18191D] border border-white/[0.07] rounded-xl text-xs text-white focus:outline-none focus:border-white/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Sequence Order</label>
                  <input
                    type="number"
                    min="1"
                    value={milestoneForm.order}
                    onChange={(e) => setMilestoneForm({ ...milestoneForm, order: parseInt(e.target.value) || 1 })}
                    className="w-full h-10 px-3 bg-[#18191D] border border-white/[0.07] rounded-xl text-xs text-white focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="clientVisible"
                  checked={milestoneForm.isClientVisible}
                  onChange={(e) => setMilestoneForm({ ...milestoneForm, isClientVisible: e.target.checked })}
                  className="w-4 h-4 rounded accent-emerald-500"
                />
                <label htmlFor="clientVisible" className="text-xs text-gray-300">
                  Visible to client on Client Portal roadmap
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsMilestoneModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs text-gray-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={milestoneFormLoading}
                  className="px-4 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white disabled:opacity-50 text-[#09090B] text-xs font-medium flex items-center gap-1.5"
                >
                  {milestoneFormLoading ? "Saving..." : "Add Milestone"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ISSUE PAYMENT REQUEST MODAL */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="bg-[#111215] border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                Issue Milestone Payment Request
              </h2>
              <button
                onClick={() => setIsPaymentModalOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePaymentRequest} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Payment Label <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Milestone 1 Acceptance Settlement (30%)"
                  value={paymentForm.label}
                  onChange={(e) => setPaymentForm({ ...paymentForm, label: e.target.value })}
                  className="w-full h-10 px-3 bg-[#18191D] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-white/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Amount <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 50000"
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                    className="w-full h-10 px-3 bg-[#18191D] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-white/20 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Currency</label>
                  <select
                    value={paymentForm.currency}
                    onChange={(e) => setPaymentForm({ ...paymentForm, currency: e.target.value })}
                    className="w-full h-10 px-3 bg-[#18191D] border border-white/[0.07] rounded-xl text-xs text-white focus:outline-none focus:border-white/20"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Payment Mode</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentForm({ ...paymentForm, paymentMode: "ONLINE" })}
                    className={`p-3 rounded-xl border text-left text-xs transition-all ${
                      paymentForm.paymentMode === "ONLINE"
                        ? "border-white/[0.15] bg-white/[0.08] text-white font-medium"
                        : "border-white/[0.07] bg-[#18191D] text-gray-400 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Online Payment</span>
                    </div>
                    <p className="text-[11px] text-neutral-400">Razorpay / Stripe link with public pay page</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentForm({ ...paymentForm, paymentMode: "CASH" })}
                    className={`p-3 rounded-xl border text-left text-xs transition-all ${
                      paymentForm.paymentMode === "CASH"
                        ? "border-amber-500 bg-amber-500/10 text-white font-semibold"
                        : "border-white/[0.07] bg-[#18191D] text-gray-400 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Banknote className="w-3.5 h-3.5 text-amber-400" />
                      <span>Cash / Offline</span>
                    </div>
                    <p className="text-[11px] text-neutral-400">Admin direct cash receipt or bank settlement</p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Link to Milestone (Optional)
                </label>
                <select
                  value={paymentForm.milestoneId}
                  onChange={(e) => setPaymentForm({ ...paymentForm, milestoneId: e.target.value })}
                  className="w-full h-10 px-3 bg-[#18191D] border border-white/[0.07] rounded-xl text-xs text-white focus:outline-none focus:border-white/20"
                >
                  <option value="">-- No Milestone Linked (General Direct Payment) --</option>
                  {milestones.map((m) => (
                    <option key={m.id} value={m.id}>
                      #{m.order}: {m.title} ({m.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Description / Notes</label>
                <textarea
                  rows={2}
                  placeholder="Additional commercial details or payment terms..."
                  value={paymentForm.description}
                  onChange={(e) => setPaymentForm({ ...paymentForm, description: e.target.value })}
                  className="w-full p-3 bg-[#18191D] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-white/20"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs text-gray-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paymentFormLoading}
                  className="px-4 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white disabled:opacity-50 text-[#09090B] text-xs font-medium flex items-center gap-1.5"
                >
                  {paymentFormLoading ? "Generating..." : paymentForm.paymentMode === "CASH" ? "Create Cash Payment Record" : "Generate Payment Link"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MARK CASH PAID CONFIRMATION MODAL */}
      {cashModalOpen && selectedCashPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="bg-[#111215] border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Banknote className="w-5 h-5 text-amber-400" />
                Record Cash / Offline Payment
              </h2>
              <button
                onClick={() => {
                  setCashModalOpen(false);
                  setSelectedCashPayment(null);
                }}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleMarkCashPaid} className="p-6 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 space-y-1">
                <div className="font-semibold text-sm">
                  {selectedCashPayment.label}
                </div>
                <div className="font-mono text-base font-bold text-white">
                  {selectedCashPayment.currency === "INR" ? "₹" : selectedCashPayment.currency}{" "}
                  {selectedCashPayment.amount.toLocaleString()}
                </div>
                <p className="text-[11px] text-amber-300/80">
                  This action marks this disbursement as PAID in full, automatically generates a verified GST Commercial Invoice / Bill of Supply, provisions the client portal (if needed), and transitions the project to IN_PROGRESS.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Cash Receipt Reference / Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Received INR 50,000 cash at office counter / via direct IMPS ref 234190..."
                  value={cashReceiptNote}
                  onChange={(e) => setCashReceiptNote(e.target.value)}
                  className="w-full p-3 bg-[#18191D] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-white/20"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setCashModalOpen(false);
                    setSelectedCashPayment(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs text-gray-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={markingCashPaid}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-black text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  {markingCashPaid ? "Confirming..." : "Confirm & Mark Paid (Cash)"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <EntityActivityTimeline
        entityType="PROJECT"
        entityId={resolvedParams.id}
        title="Project Activity Audit Trail"
      />
    </div>
  );
}
