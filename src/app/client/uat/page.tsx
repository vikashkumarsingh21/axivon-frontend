"use client";

import { toast } from "@/lib/notifications/toast";
import { getErrorMessage } from "@/lib/errors/client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FolderCheck,
  CheckCircle2,
  Clock,
  Download,
  AlertCircle,
  Briefcase,
  ChevronRight,
  ShieldCheck,
  CheckCircle,
  Loader2,
  FileText,
  ExternalLink,
  Bug,
  X,
  Send,
  AlertTriangle,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

interface DeliverableDoc {
  id: string;
  title: string;
  description?: string | null;
  fileUrl: string;
  mimeType?: string | null;
  sizeBytes?: number | null;
  createdAt: string;
}

interface ProjectUat {
  id: string;
  projectCode: string;
  projectName: string;
  status: string;
  qaStatus?: string | null;
  progressPercentage: number;
  expectedDeliveryDate?: string | null;
  deliveredAt?: string | null;
  documents: DeliverableDoc[];
  isDirectProject?: boolean;
}

export default function ClientUatPage() {
  const [projects, setProjects] = useState<ProjectUat[]>([]);
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  // Issue reporting modal state
  const [reportingProject, setReportingProject] = useState<ProjectUat | null>(null);
  const [issueSubject, setIssueSubject] = useState("");
  const [issueMessage, setIssueMessage] = useState("");
  const [issuePriority, setIssuePriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "CRITICAL">("MEDIUM");
  const [submittingIssue, setSubmittingIssue] = useState(false);

  const fetchUatData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/v1/client/uat", { credentials: "include" });
      if (res.ok) {
        const json = await res.json();
        setProjects(json.data || []);
      }
    } catch (err) {
      console.error("Error loading UAT deliverables:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUatData();
  }, []);

  const handleApprove = async (projectId: string) => {
    try {
      setApprovingId(projectId);
      const res = await fetch(`/api/v1/client/projects/${projectId}/uat`, { credentials: "include",
        method: "POST",
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Approval failed");
      }
      toast.success("UAT Acceptance successfully recorded! Our team has been notified.");
      fetchUatData();
    } catch (err: any) {
      toast.error(getErrorMessage(err));
    } finally {
      setApprovingId(null);
    }
  };

  const handleOpenReportModal = (project: ProjectUat) => {
    setReportingProject(project);
    setIssueSubject(`Revision Request: ${project.projectName}`);
    setIssueMessage("");
    setIssuePriority("MEDIUM");
  };

  const handleSubmitIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingProject) return;

    try {
      setSubmittingIssue(true);
      const res = await fetch("/api/v1/client/support", { credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: reportingProject.id,
          subject: issueSubject,
          message: issueMessage,
          priority: issuePriority,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit issue report");
      }

      toast.success("Issue registered successfully. Engineering has been alerted.");
      setReportingProject(null);
    } catch (err: any) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingIssue(false);
    }
  };

  const pendingApprovals = projects.filter((p) => p.qaStatus === "UAT_READY");
  const approvedProjects = projects.filter((p) => p.qaStatus === "UAT_APPROVED");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F3F5F7] tracking-tight">
            Deliverables & UAT Review Center
          </h1>
          <p className="text-sm text-[#7E8997] mt-0.5">
            Inspect compiled builds, test release packages, and authorize formal acceptance sign-offs or request revisions.
          </p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-[#151A21] border-[#29313B]">
          <CardContent className="p-5">
            <span className="text-xs font-bold text-[#566171] uppercase tracking-wider">
              Ready for Review
            </span>
            <p className="text-2xl font-extrabold text-amber-400 mt-2">
              {loading ? "—" : pendingApprovals.length}
            </p>
            <p className="text-xs text-[#7E8997] mt-1">Requires client acceptance</p>
          </CardContent>
        </Card>

        <Card className="bg-[#151A21] border-[#29313B]">
          <CardContent className="p-5">
            <span className="text-xs font-bold text-[#566171] uppercase tracking-wider">
              UAT Approved
            </span>
            <p className="text-2xl font-extrabold text-emerald-400 mt-2">
              {loading ? "—" : approvedProjects.length}
            </p>
            <p className="text-xs text-[#7E8997] mt-1">Accepted deliverables</p>
          </CardContent>
        </Card>

        <Card className="bg-[#151A21] border-[#29313B]">
          <CardContent className="p-5">
            <span className="text-xs font-bold text-[#566171] uppercase tracking-wider">
              Total Engagements
            </span>
            <p className="text-2xl font-extrabold text-[#F3F5F7] mt-2">
              {loading ? "—" : projects.length}
            </p>
            <p className="text-xs text-[#7E8997] mt-1">Active client contracts</p>
          </CardContent>
        </Card>
      </div>

      {/* Projects Deliverables List */}
      {loading ? (
        <div className="p-16 text-center text-sm text-[#7E8997]">
          Loading client deliverables...
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderCheck}
          title="No Deliverables Available Yet"
          description="Deliverables ready for your inspection or user acceptance testing will appear here once published by engineering."
        />
      ) : (
        <div className="space-y-6">
          {projects.map((proj) => {
            const isReadyForUat = proj.qaStatus === "UAT_READY";
            const isApproved = proj.qaStatus === "UAT_APPROVED";

            return (
              <Card key={proj.id} className="bg-[#151A21] border-[#29313B]">
                <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1E2530] pb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-emerald-400">
                        {proj.projectCode}
                      </span>
                      <span className="text-[#29313B]">•</span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          isApproved
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : isReadyForUat
                            ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            : "bg-[#1B222B] text-[#7E8997] border-[#29313B]"
                        }`}
                      >
                        {proj.qaStatus?.replace("_", " ") || "INTERNAL QA"}
                      </span>
                    </div>
                    <CardTitle className="text-base font-bold text-[#F3F5F7]">
                      {proj.projectName}
                    </CardTitle>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => handleOpenReportModal(proj)}
                      className="px-3 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <Bug className="w-3.5 h-3.5" />
                      <span>Report Issue / Revision</span>
                    </button>

                    {isReadyForUat && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleApprove(proj.id)}
                        disabled={approvingId === proj.id}
                      >
                        {approvingId === proj.id ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                        ) : (
                          <CheckCircle className="w-4 h-4 mr-1.5" />
                        )}
                        <span>{approvingId === proj.id ? "Saving..." : "Accept & Approve"}</span>
                      </Button>
                    )}

                    <Link href={`/client/projects/${proj.id}`}>
                      <Button variant="outline" size="sm">
                        <span>Workspace</span>
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardHeader>

                <CardContent className="p-6 space-y-4">
                  {proj.documents.length === 0 ? (
                    <p className="text-xs text-[#7E8997] italic">
                      No standalone downloadable release packages published for this sprint yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {proj.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="bg-[#101318] border border-[#29313B] rounded-xl p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-[#F3F5F7] truncate">{doc.title}</h4>
                              <p className="text-[10px] text-[#566171]">
                                Shared: {new Date(doc.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>

                          <Link
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button variant="secondary" size="sm">
                              <Download className="w-3.5 h-3.5 mr-1" />
                              <span>View / Download</span>
                            </Button>
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Report Issue / Request Revision Modal */}
      {reportingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#141414] border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Bug className="w-4 h-4 text-red-400" />
                <h3 className="text-sm font-bold text-white">
                  Report UAT Issue: {reportingProject.projectCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReportingProject(null)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitIssue} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Issue Summary <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={issueSubject}
                  onChange={(e) => setIssueSubject(e.target.value)}
                  placeholder="e.g. Navigation bar misaligned on iPhone Safari"
                  className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-red-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Severity Level
                </label>
                <select
                  value={issuePriority}
                  onChange={(e) => setIssuePriority(e.target.value as any)}
                  className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-red-500/50"
                >
                  <option value="LOW">Low (Cosmetic / Minor Text)</option>
                  <option value="MEDIUM">Medium (Normal Bug)</option>
                  <option value="HIGH">High (Functional Breakdown)</option>
                  <option value="CRITICAL">Critical (Blocker / Release Halted)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Steps to Reproduce &amp; Expected Behavior <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={issueMessage}
                  onChange={(e) => setIssueMessage(e.target.value)}
                  placeholder="Describe exact steps taken, device/browser used, and what you expected vs what occurred..."
                  className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-red-500/50 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setReportingProject(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={submittingIssue}
                >
                  {submittingIssue ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                  ) : (
                    <Send className="w-3.5 h-3.5 mr-1.5" />
                  )}
                  <span>{submittingIssue ? "Registering..." : "Submit to Engineering"}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
