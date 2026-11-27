"use client";

import { useEffect, useState } from "react";
import {
  X,
  ExternalLink,
  Calendar,
  Building,
  CheckCircle,
  FileText,
  Layers,
  Lock,
  Sparkles,
  Edit2,
  Archive,
  RotateCcw,
  Clock,
  User,
  ShieldAlert,
  FolderGit2,
} from "lucide-react";

interface ProjectDetailModalProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (project: any) => void;
  onPresent?: (projectId: string) => void;
  onArchive?: (projectId: string) => void;
  onRestore?: (projectId: string) => void;
}

export function ProjectDetailModal({
  projectId,
  isOpen,
  onClose,
  onEdit,
  onPresent,
  onArchive,
  onRestore,
}: ProjectDetailModalProps) {
  const [project, setProject] = useState<any | null>(null);
  const [canWrite, setCanWrite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "overview" | "tech" | "features" | "media" | "internal" | "audit"
  >("overview");

  useEffect(() => {
    if (!isOpen || !projectId) return;
    setLoading(true);
    fetch(`/api/v1/project-library/${projectId}`, { credentials: "include" })
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          setProject(json.data.project);
          setCanWrite(Boolean(json.data.canWrite));
        }
      })
      .catch((err) => console.error("Failed to load project details:", err))
      .finally(() => setLoading(false));
  }, [isOpen, projectId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#09090B]/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#111215] rounded-2xl shadow-2xl border border-white/[0.07] overflow-hidden my-auto sm:my-8 text-white max-h-[90dvh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 bg-[#111215] text-white flex items-center justify-between border-b border-white/[0.07] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-neutral-200">
              <FolderGit2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#22242A] text-neutral-200 border border-white/[0.08]">
                  {project?.industry || "Completed Project"}
                </span>
                {project?.status && (
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#10B981]/15 text-emerald-400 border border-emerald-500/20">
                    {project.status}
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold tracking-tight text-white mt-1">
                {project ? project.name : "Loading Project Details..."}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white hover:bg-[#18191D] rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
        {loading ? (
          <div className="p-16 text-center text-neutral-400">
            <div className="inline-block animate-spin w-8 h-8 border-4 border-white border-t-transparent rounded-full mb-3" />
            <p className="text-sm font-medium">Loading project information...</p>
          </div>
        ) : !project ? (
          <div className="p-12 text-center text-neutral-400">
            <p className="text-sm">Project details not found.</p>
          </div>
        ) : !canWrite ? (
          // ─────────────────────────────────────────────────────────────
          // STRICT RESTRICTED READ-ONLY VIEW (BROKER / EMPLOYEE / GUEST)
          // Displays strictly ONLY:
          // 1. Project Name
          // 2. Project Field / Industry
          // 3. Project Live URL
          // 4. Project Completion Date
          // ─────────────────────────────────────────────────────────────
          <div className="p-6 sm:p-8 space-y-6">
            <div className="bg-[#18191D] border border-white/[0.07] rounded-2xl p-6 space-y-6">
              <div className="border-b border-white/[0.07] pb-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Project Record
                </p>
                <h3 className="text-2xl font-bold text-white tracking-tight">
                  {project.name}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Field / Industry */}
                <div className="bg-[#111215] p-4 rounded-xl border border-white/[0.07] space-y-1">
                  <p className="text-xs font-semibold text-neutral-400 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-neutral-200" />
                    <span>Project Field / Industry</span>
                  </p>
                  <p className="text-base font-bold text-white">
                    {project.industry}
                  </p>
                </div>

                {/* Completion Date */}
                <div className="bg-[#111215] p-4 rounded-xl border border-white/[0.07] space-y-1">
                  <p className="text-xs font-semibold text-neutral-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Completion Date</span>
                  </p>
                  <p className="text-base font-bold text-white">
                    {project.completionDate
                      ? new Date(project.completionDate).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : "Verified Completed"}
                  </p>
                </div>
              </div>

              {/* Live Website Link */}
              <div className="bg-[#111215] p-4 rounded-xl border border-white/[0.07] space-y-2">
                <p className="text-xs font-semibold text-neutral-400 flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-neutral-200" />
                  <span>Project Live URL</span>
                </p>
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-200 hover:text-neutral-300 hover:underline break-all transition-colors"
                  >
                    <span>{project.liveUrl}</span>
                    <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                  </a>
                ) : (
                  <p className="text-xs text-neutral-500">Live URL archived in internal records.</p>
                )}
              </div>
            </div>

            <div className="bg-[#18191D] border border-white/[0.08] rounded-xl p-4 text-xs text-neutral-300 flex items-start gap-3">
              <Lock className="w-4 h-4 text-neutral-200 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">Access Clearance Notice: </span>
                <span>
                  You have authorized read-only visibility for this project. To request additional client presentation assets or technical specifications, contact your portal administrator.
                </span>
              </div>
            </div>
          </div>
        ) : (
          // ─────────────────────────────────────────────────────────────
          // FULL COMPREHENSIVE VIEW FOR AUTHORIZED WRITE USERS
          // Admin, Founder, Co-Founder, Manager
          // ─────────────────────────────────────────────────────────────
          <div className="p-6 sm:p-8 space-y-6">
            {/* Top Navigation Tabs */}
            <div className="flex border-b border-white/[0.07] gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setActiveTab("overview")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeTab === "overview"
                    ? "bg-white/[0.08] text-neutral-200 border border-white/[0.12]"
                    : "text-neutral-400 hover:text-neutral-300 hover:bg-[#18191D]"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Overview & Scope</span>
              </button>
              <button
                onClick={() => setActiveTab("tech")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeTab === "tech"
                    ? "bg-white/[0.08] text-neutral-200 border border-white/[0.12]"
                    : "text-neutral-400 hover:text-neutral-300 hover:bg-[#18191D]"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Tech Stack</span>
              </button>
              <button
                onClick={() => setActiveTab("features")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeTab === "features"
                    ? "bg-white/[0.08] text-neutral-200 border border-white/[0.12]"
                    : "text-neutral-400 hover:text-neutral-300 hover:bg-[#18191D]"
                }`}
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Features ({project.features?.length || 0})</span>
              </button>
              <button
                onClick={() => setActiveTab("media")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeTab === "media"
                    ? "bg-white/[0.08] text-neutral-200 border border-white/[0.12]"
                    : "text-neutral-400 hover:text-neutral-300 hover:bg-[#18191D]"
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                <span>Media & Assets</span>
              </button>
              <button
                onClick={() => setActiveTab("internal")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeTab === "internal"
                    ? "bg-white/[0.08] text-neutral-200 border border-white/[0.12]"
                    : "text-neutral-400 hover:text-neutral-300 hover:bg-[#18191D]"
                }`}
              >
                <Lock className="w-3.5 h-3.5 text-neutral-200" />
                <span>Internal Information</span>
              </button>
              <button
                onClick={() => setActiveTab("audit")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeTab === "audit"
                    ? "bg-white/[0.08] text-neutral-200 border border-white/[0.12]"
                    : "text-neutral-400 hover:text-neutral-300 hover:bg-[#18191D]"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Audit Trail</span>
              </button>
            </div>

            {/* Tab 1: Overview & Scope */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#18191D] p-4 rounded-xl border border-white/[0.07]">
                  <div>
                    <p className="text-[11px] font-bold text-neutral-400 uppercase">Client / Company</p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      {project.clientCompany || project.clientName || "Axivon Technologies"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-neutral-400 uppercase">Project Type</p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      {project.projectType || project.category}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-neutral-400 uppercase">Completion Date</p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      {project.completionDate
                        ? new Date(project.completionDate).toISOString().split("T")[0]
                        : "N/A"}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Short Description
                  </h4>
                  <p className="text-sm text-neutral-300 leading-relaxed bg-[#18191D] p-4 rounded-xl border border-white/[0.07]">
                    {project.shortDescription}
                  </p>
                </div>

                {project.overview && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                      Complete Project Overview
                    </h4>
                    <p className="text-sm text-neutral-300 leading-relaxed bg-[#18191D] p-4 rounded-xl border border-white/[0.07] whitespace-pre-line">
                      {project.overview}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {project.problemStatement && (
                    <div className="bg-[#18191D] border border-white/[0.07] p-4 rounded-xl space-y-1">
                      <h4 className="text-xs font-bold text-white">Problem Statement</h4>
                      <p className="text-xs text-neutral-300 leading-relaxed whitespace-pre-line">
                        {project.problemStatement}
                      </p>
                    </div>
                  )}
                  {project.solutionDelivered && (
                    <div className="bg-[#10B981]/5 border border-[#10B981]/20 p-4 rounded-xl space-y-1">
                      <h4 className="text-xs font-bold text-emerald-400">Solution Delivered</h4>
                      <p className="text-xs text-neutral-300 leading-relaxed whitespace-pre-line">
                        {project.solutionDelivered}
                      </p>
                    </div>
                  )}
                </div>

                {project.liveUrl && (
                  <div className="flex items-center gap-3 p-3 bg-[#18191D] border border-white/[0.08] rounded-xl">
                    <ExternalLink className="w-4 h-4 text-neutral-200" />
                    <span className="text-xs font-semibold text-neutral-300">Production URL:</span>
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-neutral-200 hover:text-neutral-300 hover:underline transition-colors"
                    >
                      {project.liveUrl}
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Tech Stack */}
            {activeTab === "tech" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#18191D] p-4 rounded-xl border border-white/[0.07] space-y-2">
                    <h4 className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">Frontend Technologies</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(project.frontendTech?.length ? project.frontendTech : ["React", "TypeScript"]).map(
                        (t: string, i: number) => (
                          <span key={i} className="px-2.5 py-1 bg-[#111215] border border-white/[0.07] rounded-md text-xs font-medium text-white">
                            {t}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <div className="bg-[#18191D] p-4 rounded-xl border border-white/[0.07] space-y-2">
                    <h4 className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">Backend Technologies</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(project.backendTech?.length ? project.backendTech : ["Node.js"]).map(
                        (t: string, i: number) => (
                          <span key={i} className="px-2.5 py-1 bg-[#111215] border border-white/[0.07] rounded-md text-xs font-medium text-white">
                            {t}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <div className="bg-[#18191D] p-4 rounded-xl border border-white/[0.07] space-y-2">
                    <h4 className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">Database Technologies</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(project.databaseTech?.length ? project.databaseTech : ["PostgreSQL"]).map(
                        (t: string, i: number) => (
                          <span key={i} className="px-2.5 py-1 bg-[#111215] border border-white/[0.07] rounded-md text-xs font-medium text-white">
                            {t}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <div className="bg-[#18191D] p-4 rounded-xl border border-white/[0.07] space-y-2">
                    <h4 className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">APIs & Integrations</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(project.apisAndIntegrations?.length ? project.apisAndIntegrations : ["REST API"]).map(
                        (t: string, i: number) => (
                          <span key={i} className="px-2.5 py-1 bg-[#111215] border border-white/[0.07] rounded-md text-xs font-medium text-white">
                            {t}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {project.hostingPlatform && (
                  <div className="bg-[#18191D] p-4 rounded-xl border border-white/[0.07]">
                    <span className="text-xs font-bold text-neutral-400">Hosting Platform: </span>
                    <span className="text-xs font-bold text-neutral-200">{project.hostingPlatform}</span>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Features */}
            {activeTab === "features" && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  Delivered Functional Features
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(project.features || []).map((feat: string, i: number) => (
                    <div
                      key={i}
                      className="flex items-center gap-2.5 p-3 bg-[#18191D] border border-white/[0.07] rounded-xl text-xs font-semibold text-white"
                    >
                      <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 4: Media & Assets */}
            {activeTab === "media" && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  Project Screenshots & Gallery
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {project.thumbnailUrl && (
                    <div className="border border-white/[0.07] rounded-xl overflow-hidden bg-[#09090B]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={project.thumbnailUrl}
                        alt="Thumbnail"
                        className="w-full h-40 object-cover"
                      />
                      <p className="p-2.5 text-[11px] font-semibold text-neutral-300 bg-[#111215] border-t border-white/[0.07]">
                        Primary Thumbnail
                      </p>
                    </div>
                  )}
                  {(project.websiteScreenshots || []).map((src: string, i: number) => (
                    <div key={i} className="border border-white/[0.07] rounded-xl overflow-hidden bg-[#09090B]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`Screenshot ${i + 1}`} className="w-full h-40 object-cover" />
                      <p className="p-2.5 text-[11px] font-semibold text-neutral-300 bg-[#111215] border-t border-white/[0.07]">
                        Screenshot #{i + 1}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 5: Internal Information (STRICT RESTRICTED) */}
            {activeTab === "internal" && (
              <div className="space-y-4 bg-[#18191D] border border-white/[0.12] rounded-2xl p-6">
                <div className="flex items-center gap-2 text-neutral-200 border-b border-white/[0.07] pb-3">
                  <ShieldAlert className="w-5 h-5 text-neutral-200" />
                  <h4 className="text-sm font-bold text-white">Confidential Internal Project Information</h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/[0.08] text-neutral-200 border border-white/[0.12]">
                    Restricted Access
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="bg-[#111215] p-4 rounded-xl border border-white/[0.07]">
                    <p className="text-[11px] font-bold text-neutral-400 uppercase">Project Owner</p>
                    <p className="text-sm font-semibold text-white mt-1">
                      {project.projectOwner || "VIKASH KUMAR"}
                    </p>
                  </div>
                  <div className="bg-[#111215] p-4 rounded-xl border border-white/[0.07]">
                    <p className="text-[11px] font-bold text-neutral-400 uppercase">Assigned Team / Department</p>
                    <p className="text-sm font-semibold text-white mt-1">
                      {project.assignedTeam || project.developmentDepartment || "Core Development"}
                    </p>
                  </div>
                </div>

                {project.internalNotes && (
                  <div className="bg-[#111215] p-4 rounded-xl border border-white/[0.07] space-y-1">
                    <p className="text-[11px] font-bold text-neutral-400 uppercase">Internal Notes</p>
                    <p className="text-xs text-neutral-300 leading-relaxed whitespace-pre-line">
                      {project.internalNotes}
                    </p>
                  </div>
                )}

                {project.deliveryNotes && (
                  <div className="bg-[#111215] p-4 rounded-xl border border-white/[0.07] space-y-1">
                    <p className="text-[11px] font-bold text-neutral-400 uppercase">Delivery Notes</p>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      {project.deliveryNotes}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Tab 6: Audit Trail */}
            {activeTab === "audit" && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  Recent Project Operations & Audit Trail
                </h4>
                <div className="bg-[#18191D] border border-white/[0.07] rounded-xl overflow-hidden divide-y divide-white/[0.05]">
                  {(project.auditLogs || []).map((log: any, i: number) => (
                    <div key={i} className="p-3.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-white">{log.action}</span>
                        <span className="text-neutral-400 ml-2">by {log.userName || log.userRole || "User"}</span>
                      </div>
                      <span className="text-neutral-400 font-mono text-[11px]">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  {(!project.auditLogs || project.auditLogs.length === 0) && (
                    <div className="p-6 text-center text-neutral-400 text-xs">
                      No audit history entries recorded.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
        </div>

        {/* Modal Action Footer */}
        <div className="bg-[#111215] px-6 py-4 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            {canWrite && project && (
              <>
                <button
                  onClick={() => onPresent && onPresent(project.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/[0.08] hover:bg-white/[0.12] text-neutral-200 border border-white/[0.12] rounded-xl text-xs font-semibold shadow-xs transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Present to Client</span>
                </button>
                <button
                  onClick={() => onEdit && onEdit(project)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#18191D] hover:bg-[#22242A] text-white border border-white/[0.07] rounded-xl text-xs font-semibold transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Details</span>
                </button>
                {project.isArchived ? (
                  <button
                    onClick={() => onRestore && onRestore(project.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#10B981]/15 hover:bg-[#10B981]/25 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-semibold transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore Project</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onArchive && onArchive(project.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#18191D] hover:bg-red-500/10 hover:text-red-400 text-neutral-400 border border-white/[0.07] rounded-xl text-xs font-semibold transition-colors"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    <span>Archive</span>
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            {project?.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F4F4F5] hover:bg-white text-[#09090B] font-medium transition-colors "
              >
                <ExternalLink className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Visit Live</span>
              </a>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#18191D] hover:bg-[#22242A] text-neutral-300 hover:text-white border border-white/[0.07] rounded-xl text-xs font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
