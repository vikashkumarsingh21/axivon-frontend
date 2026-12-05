"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Briefcase, 
  FolderCheck, 
  FileText, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  TrendingUp, 
  Download, 
  Calendar, 
  Layers, 
  Sparkles,
  CreditCard,
  ExternalLink,
  ShieldCheck,
  Check,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAppMode } from "@/features/app-mode/useAppMode";
import { MobileClientHome } from "@/components/mobile";
import { normalizeClientProjects, normalizeClientCommercial } from "@/lib/clients/normalize";
import { getClientApiUrl } from "@/lib/public-api-cache";
import { openVaultDocument } from "@/lib/vault";

interface ProjectItem {
  id: string;
  projectCode: string;
  projectName: string;
  status: string;
  progressPercentage: number;
  expectedDeliveryDate?: string | null;
  requiredService?: string | null;
  companyName?: string | null;
  createdAt: string;
}

interface MilestoneItem {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  order: number;
  targetDate?: string | null;
  completionDate?: string | null;
}

interface ActiveCommercialProject {
  id: string;
  projectCode: string;
  projectName: string;
  status: string;
  progressPercentage: number;
  expectedDeliveryDate?: string | null;
  requiredService?: string | null;
  companyName?: string | null;
  milestones: MilestoneItem[];
}

interface PendingPayment {
  id: string;
  label: string;
  amount: number;
  currency: string;
  status: string;
  token: string;
  payUrl: string;
  expiresAt: string;
  projectName: string;
  milestoneTitle?: string | null;
  createdAt: string;
}

interface SettledInvoice {
  id: string;
  invoiceNumber: string;
  paymentRequestId: string;
  label: string;
  amount: number;
  currency: string;
  paymentMode?: string | null;
  paidAt: string;
  pdfUrl: string;
  projectName: string;
}

export default function ClientDashboardPage() {
  const { isAppMode } = useAppMode();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [commercialData, setCommercialData] = useState<{
    activeProjects: ActiveCommercialProject[];
    pendingPaymentRequests: PendingPayment[];
    settledInvoices: SettledInvoice[];
  }>({
    activeProjects: [],
    pendingPaymentRequests: [],
    settledInvoices: [],
  });
  const [loading, setLoading] = useState(true);
  const [clientSummary, setClientSummary] = useState<any>(null);

  useEffect(() => {
    Promise.all([
      fetch(getClientApiUrl("/api/v1/client/projects"), { credentials: "include" }).then((res) => (res.ok ? res.json() : { data: [] })),
      fetch(getClientApiUrl("/api/v1/client/commercial"), { credentials: "include" }).then((res) => (res.ok ? res.json() : { data: {} })),
      fetch(getClientApiUrl("/api/v1/client/dashboard"), { credentials: "include" }).then((res) => (res.ok ? res.json() : { data: null })),
    ])
      .then(([projJson, commJson, summaryJson]) => {
        if (projJson?.data !== undefined) {
          setProjects(normalizeClientProjects(projJson.data));
        }
        if (commJson?.data) {
          setCommercialData(normalizeClientCommercial(commJson.data));
        }
        if (summaryJson?.data) {
          setClientSummary(summaryJson.data);
        }
      })
      .catch((err) => console.error("Error loading client dashboard data:", err))
      .finally(() => setLoading(false));
  }, []);

  if (isAppMode) {
    return <MobileClientHome initialProjects={projects} />;
  }

  const totalProjects = projects.length;
  const activeProjectsCount = projects.filter((p) => p.status === "IN_PROGRESS" || p.status === "ACTIVE" || p.status === "CONTRACT_SIGNED").length;
  const completedProjectsCount = projects.filter((p) => p.status === "COMPLETED" || p.status === "DELIVERED").length;
  const inReviewProjectsCount = projects.filter((p) => p.status === "UNDER_REVIEW" || p.status === "UAT").length;

  const getStatusBadgeVariant = (status: string): "neutral" | "brand" | "success" | "warning" | "danger" | "info" => {
    switch (status) {
      case "COMPLETED":
      case "DELIVERED":
        return "success";
      case "IN_PROGRESS":
      case "ACTIVE":
        return "brand";
      case "CONTRACT_SIGNED":
      case "UNDER_REVIEW":
      case "UAT":
        return "warning";
      default:
        return "neutral";
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#111215] border border-white/[0.07] rounded-2xl p-6 sm:p-8 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Dedicated Client Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F3F5F7] tracking-tight">
            Client Project Command
          </h1>
          <p className="text-sm text-[#7E8997] mt-1 max-w-xl">
            Track active engineering engagements, inspect milestone deliverables, approve UAT releases, and review financial project records.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Link href="/client/projects" className="w-full sm:w-auto">
            <Button variant="primary" className="w-full sm:w-auto">
              <Briefcase className="w-4 h-4 mr-2" />
              <span>View All Projects</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Actionable Project, Contract, Billing & Latest Invoice Strip */}
      {clientSummary?.activeProject && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-xl bg-[#111215] border border-white/[0.07] p-4 space-y-1">
            <div className="text-[11px] text-neutral-400 uppercase tracking-wider">Active Project Stage</div>
            <div className="text-sm font-semibold text-white truncate">{clientSummary.activeProject.title}</div>
            <div className="text-xs text-[#C2A878]">
              {clientSummary.activeProject.status} · {clientSummary.activeProject.progressPercentage ?? 0}%
            </div>
          </div>

          <div className="rounded-xl bg-[#111215] border border-white/[0.07] p-4 space-y-1">
            <div className="text-[11px] text-neutral-400 uppercase tracking-wider">Contract Status</div>
            <div className="text-sm font-semibold text-white">
              {clientSummary.contract?.status || "Not Issued"}
            </div>
            {clientSummary.contract?.pdfUrl && (
              <button
                type="button"
                onClick={() => openVaultDocument(clientSummary.contract.pdfUrl).catch(() => {})}
                className="text-xs text-[#C2A878] hover:underline"
              >
                View Contract PDF
              </button>
            )}
          </div>

          <div className="rounded-xl bg-[#111215] border border-white/[0.07] p-4 space-y-1">
            <div className="text-[11px] text-neutral-400 uppercase tracking-wider">Total vs. Remaining</div>
            <div className="text-sm font-semibold font-mono text-white">
              {clientSummary.billing.currency} {(clientSummary.billing.totalCost || 0).toLocaleString("en-IN")}
            </div>
            <div className="text-xs text-amber-300 font-mono">
              Remaining: {clientSummary.billing.currency} {(clientSummary.billing.remainingBalance || 0).toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-xl bg-[#111215] border border-white/[0.07] p-4 space-y-1">
            <div className="text-[11px] text-neutral-400 uppercase tracking-wider">Invoice & Payment</div>
            {clientSummary.pendingPayment ? (
              <>
                <div className="text-sm font-semibold text-amber-300 font-mono">
                  Due: {clientSummary.pendingPayment.currency} {clientSummary.pendingPayment.amount.toLocaleString("en-IN")}
                </div>
                <Link href={clientSummary.pendingPayment.payUrl} className="text-xs text-[#C2A878] hover:underline font-semibold">
                  Pay Now →
                </Link>
              </>
            ) : clientSummary.latestInvoice ? (
              <>
                <div className="text-sm font-semibold text-emerald-400 font-mono">
                  {clientSummary.latestInvoice.invoiceNumber}
                </div>
                <button
                  type="button"
                  onClick={() => openVaultDocument(clientSummary.latestInvoice.pdfUrl).catch(() => {})}
                  className="text-xs text-[#C2A878] hover:underline"
                >
                  Download Latest Invoice
                </button>
              </>
            ) : (
              <div className="text-xs text-neutral-400">No invoices issued yet</div>
            )}
          </div>
        </div>
      )}

      {/* PENDING PAYMENT REQUESTS (Direct "Pay Now" Action Card) */}
      {commercialData.pendingPaymentRequests.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500/10 via-[#111215] to-emerald-500/10 border border-amber-500/30 rounded-2xl p-6 shadow-xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <CreditCard className="w-3.5 h-3.5" />
                Action Required: Pending Payment
              </div>
              <h2 className="text-lg font-bold text-white">
                Commercial Settlement Ready for Payment
              </h2>
              <p className="text-xs text-gray-300">
                Completing your pending advance or milestone invoice unlocks the next sprint release and activates project deliverables.
              </p>
            </div>
          </div>

          <div className="mt-4 divide-y divide-white/10 bg-[#0B0C0F] rounded-xl border border-white/10 overflow-hidden">
            {commercialData.pendingPaymentRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white text-sm">{req.label}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      PENDING
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Project: <span className="text-gray-300 font-medium">{req.projectName}</span>
                    {req.milestoneTitle && (
                      <span> · Milestone: <span className="text-emerald-400">{req.milestoneTitle}</span></span>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-auto">
                  <div className="text-right">
                    <span className="font-mono text-base font-extrabold text-white">
                      {req.currency === "INR" ? "₹" : req.currency} {req.amount.toLocaleString()}
                    </span>
                    <span className="block text-[11px] text-gray-400">GST Inclusive</span>
                  </div>

                  <a
                    href={req.payUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-[#04130E] font-bold text-xs shadow-lg shadow-emerald-500/10 transition-colors"
                  >
                    <span>Pay Now</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ACTIVE PROJECTS COMMERCIAL VIEW & MILESTONE TRACKER */}
      {commercialData.activeProjects.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#F3F5F7] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              Active Engagements & Milestone Roadmap
            </h2>
          </div>

          <div className="space-y-4">
            {commercialData.activeProjects.map((project) => {
              const isContractSigned = project.status === "CONTRACT_SIGNED";
              const isInProgress = project.status === "IN_PROGRESS" || project.status === "ACTIVE";

              return (
                <Card key={project.id} className="bg-[#111215] border-white/[0.07]">
                  <CardContent className="p-6">
                    {/* Project Header */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-white/[0.07]">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                            {project.projectCode}
                          </span>
                          <h3 className="text-base font-bold text-white">{project.projectName}</h3>
                        </div>
                        <p className="text-xs text-[#7E8997] mt-1">
                          Service: <span className="text-gray-300">{project.requiredService}</span>
                          {project.companyName && <span> · Client: {project.companyName}</span>}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        {isContractSigned ? (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 border border-amber-500/20 text-amber-300 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            CONTRACT SIGNED · AWAITING KICKOFF
                          </span>
                        ) : isInProgress ? (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5" />
                            SPRINT IN PROGRESS
                          </span>
                        ) : (
                          <Badge variant={getStatusBadgeVariant(project.status)}>
                            {project.status.replace("_", " ")}
                          </Badge>
                        )}
                        <Link href={`/client/projects/${project.id}`}>
                          <Button variant="outline" size="sm">
                            Inspect
                          </Button>
                        </Link>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="pt-4 pb-4">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-[#7E8997] font-medium">Sprint Completion</span>
                        <span className="font-mono font-bold text-emerald-400">{project.progressPercentage}%</span>
                      </div>
                      <div className="w-full h-2 bg-[#0B0C0F] rounded-full overflow-hidden border border-white/[0.07]">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(project.progressPercentage || 0, 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* Milestone Roadmap */}
                    {project.milestones.length > 0 && (
                      <div className="mt-2 pt-3 border-t border-white/[0.07]">
                        <div className="text-[11px] font-bold text-[#566171] uppercase tracking-wider mb-3">
                          Milestone Delivery Roadmap ({project.milestones.filter(m => m.status === "COMPLETED").length} of {project.milestones.length} Completed)
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {project.milestones.map((milestone) => {
                            const isCompleted = milestone.status === "COMPLETED";
                            const isCurrent = milestone.status === "IN_PROGRESS";

                            return (
                              <div
                                key={milestone.id}
                                className={`p-3.5 rounded-xl border transition-colors ${
                                  isCompleted
                                    ? "bg-emerald-500/5 border-emerald-500/20"
                                    : isCurrent
                                    ? "bg-[#18191D] border-white/[0.15] ring-1 ring-white/10"
                                    : "bg-[#0B0C0F] border-white/[0.07]"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className="text-xs font-mono font-bold text-[#566171]">
                                    #{milestone.order}
                                  </span>
                                  {isCompleted ? (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-1">
                                      <Check className="w-3 h-3" />
                                      Done
                                    </span>
                                  ) : isCurrent ? (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/[0.08] border border-white/20 text-white">
                                      Active
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-500/10 text-gray-400">
                                      Pending
                                    </span>
                                  )}
                                </div>
                                <h4 className="text-xs font-semibold text-white mt-1.5 line-clamp-1">
                                  {milestone.title}
                                </h4>
                                {milestone.description && (
                                  <p className="text-[11px] text-[#7E8997] mt-1 line-clamp-2">
                                    {milestone.description}
                                  </p>
                                )}
                                {milestone.targetDate && (
                                  <div className="text-[10px] text-[#566171] mt-2 flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    <span>Target: {new Date(milestone.targetDate).toLocaleDateString()}</span>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* SETTLED PAYMENTS & GST INVOICES */}
      {commercialData.settledInvoices.length > 0 && (
        <Card className="bg-[#111215] border-white/[0.07]">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/[0.07] pb-4">
            <div>
              <CardTitle className="text-[#F3F5F7] flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                Settled Tax Invoices & Payment Receipts
              </CardTitle>
              <CardDescription className="text-[#7E8997]">
                Official GST-compliant tax invoices for your verified disbursements.
              </CardDescription>
            </div>
            <Link href="/client/invoices" className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
              <span>All Invoices</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs text-[#A7B0BC]">
                <thead className="bg-[#0B0C0F]/80 text-[#7E8997] text-[11px] uppercase font-bold tracking-wider border-b border-white/[0.07]">
                  <tr>
                    <th className="px-6 py-3.5">Invoice Number</th>
                    <th className="px-6 py-3.5">Project / Label</th>
                    <th className="px-6 py-3.5">Mode</th>
                    <th className="px-6 py-3.5">Settled Amount</th>
                    <th className="px-6 py-3.5">Payment Date</th>
                    <th className="px-6 py-3.5 text-right">GST Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E2530]">
                  {commercialData.settledInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-white whitespace-nowrap">
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-white">{inv.label}</div>
                        <span className="text-[11px] text-[#7E8997]">{inv.projectName}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                            inv.paymentMode === "CASH"
                              ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                              : "bg-white/[0.06] border-white/10 text-neutral-300"
                          }`}
                        >
                          {inv.paymentMode === "CASH" ? "Cash" : "Online"}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono font-bold text-emerald-400 whitespace-nowrap">
                        {inv.currency === "INR" ? "₹" : inv.currency} {inv.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-[#7E8997] whitespace-nowrap">
                        {new Date(inv.paidAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <a
                          href={inv.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold hover:bg-emerald-500/20 transition-colors whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download GST Invoice</span>
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Engagements */}
        <Card className="bg-[#111215] border-white/[0.07] h-full flex flex-col justify-between">
          <CardContent className="p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#566171] uppercase tracking-wider">
                  Total Projects
                </span>
                <div className="w-9 h-9 rounded-xl bg-[#0B0C0F] border border-white/[0.07] flex items-center justify-center text-[#A7B0BC]">
                  <Briefcase className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#F3F5F7] tracking-tight">
                {loading ? "—" : totalProjects}
              </p>
            </div>
            <p className="text-xs text-[#7E8997] mt-2 font-medium">
              Contracted software deliveries
            </p>
          </CardContent>
        </Card>

        {/* Active In Progress */}
        <Card className="bg-[#111215] border-white/[0.07] h-full flex flex-col justify-between">
          <CardContent className="p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#566171] uppercase tracking-wider">
                  Active Sprints
                </span>
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#F3F5F7] tracking-tight">
                {loading ? "—" : activeProjectsCount}
              </p>
            </div>
            <p className="text-xs text-[#7E8997] mt-2 font-medium">
              Engineering in active development
            </p>
          </CardContent>
        </Card>

        {/* In Review / UAT */}
        <Card className="bg-[#111215] border-white/[0.07] h-full flex flex-col justify-between">
          <CardContent className="p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#566171] uppercase tracking-wider">
                  Awaiting UAT
                </span>
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <FolderCheck className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#F3F5F7] tracking-tight">
                {loading ? "—" : inReviewProjectsCount}
              </p>
            </div>
            <p className="text-xs text-[#7E8997] mt-2 font-medium">
              Deliverables ready for your approval
            </p>
          </CardContent>
        </Card>

        {/* Completed */}
        <Card className="bg-[#111215] border-white/[0.07] h-full flex flex-col justify-between">
          <CardContent className="p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#566171] uppercase tracking-wider">
                  Delivered
                </span>
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#F3F5F7] tracking-tight">
                {loading ? "—" : completedProjectsCount}
              </p>
            </div>
            <p className="text-xs text-[#7E8997] mt-2 font-medium">
              Successfully delivered systems
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Projects Showcase Table */}
      <Card className="bg-[#111215] border-white/[0.07]">
        <CardHeader className="flex flex-row items-center justify-between border-b border-white/[0.07] pb-4">
          <div>
            <CardTitle className="text-[#F3F5F7]">Engagements & Deliverables</CardTitle>
            <CardDescription className="text-[#7E8997]">
              Status tracking, sprint completion percentages, and milestone delivery dates.
            </CardDescription>
          </div>
          <Link href="/client/projects" className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
            <span>All Projects</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="p-12 text-center text-sm text-[#7E8997]">
              Loading project deliverables...
            </div>
          ) : projects.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Briefcase}
                title="No Active Projects Yet"
                description="Once an engineering agreement is finalized with Axivon Technologies, your project milestones and live code deliverables will appear here."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs text-[#A7B0BC]">
                <thead className="bg-[#0B0C0F]/80 text-[#7E8997] text-[11px] uppercase font-bold tracking-wider border-b border-white/[0.07]">
                  <tr>
                    <th className="px-6 py-3.5">Code</th>
                    <th className="px-6 py-3.5">Project Name</th>
                    <th className="px-6 py-3.5">Service Stream</th>
                    <th className="px-6 py-3.5">Progress</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Est. Delivery</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E2530]">
                  {projects.map((project) => (
                    <tr key={project.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-emerald-400 whitespace-nowrap">
                        {project.projectCode}
                      </td>
                      <td className="px-6 py-4 font-semibold text-[#F3F5F7] max-w-[220px]">
                        <div className="truncate">{project.projectName}</div>
                        {project.companyName && (
                          <span className="block text-[11px] text-[#566171] font-normal truncate">
                            {project.companyName}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-[#A7B0BC] whitespace-nowrap">
                        {project.requiredService || "Custom Development"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap w-44">
                        <div className="flex items-center gap-2.5">
                          <div className="flex-1 h-2 bg-[#0B0C0F] rounded-full overflow-hidden border border-white/[0.07]">
                            <div
                              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                              style={{ width: `${Math.min(project.progressPercentage || 0, 100)}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs font-bold text-[#A7B0BC] w-8 text-right">
                            {project.progressPercentage || 0}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={getStatusBadgeVariant(project.status)}>
                          {project.status.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-[#7E8997] whitespace-nowrap">
                        {project.expectedDeliveryDate
                          ? new Date(project.expectedDeliveryDate).toLocaleDateString()
                          : "Scheduled"}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <Link href={`/client/projects/${project.id}`}>
                          <Button variant="outline" size="sm">
                            Inspect
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
