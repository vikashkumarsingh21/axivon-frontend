"use client";

import { getErrorMessage, parseApiResponse } from "@/lib/errors/client";
import { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { 
  Plus, X, RefreshCw, Briefcase, Edit2, Trash2, CheckCircle2, 
  AlertCircle, FolderGit2, UserCheck, ExternalLink, Calendar, 
  Layers, Users, ShieldCheck, Handshake
} from "lucide-react";

type ProjectTab = "ALL" | "DIRECT" | "PARTNER";

function AdminProjectsPageContent() {
  const searchParams = useSearchParams();
  const initialType = (searchParams?.get("type") || "ALL").toUpperCase();
  const [activeTab, setActiveTab] = useState<ProjectTab>(
    initialType === "PARTNER" ? "PARTNER" : initialType === "DIRECT" ? "DIRECT" : "ALL"
  );

  const [directProjects, setDirectProjects] = useState<any[]>([]);
  const [partnerProjects, setPartnerProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any | null>(null);
  const [deletingProject, setDeletingProject] = useState<any | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    status: "ACTIVE",
    startDate: "",
    endDate: "",
  });

  const loadAllProjects = useCallback(async () => {
    setLoading(true);
    try {
      const [directRes, partnerRes] = await Promise.all([
        fetch("/api/v1/admin/projects", { credentials: "include" }),
        fetch("/api/v1/admin/partner-projects?limit=100", { credentials: "include" }),
      ]);

      if (directRes.ok) {
        const d = await directRes.json();
        setDirectProjects(d.data || []);
      }
      if (partnerRes.ok) {
        const p = await partnerRes.json();
        setPartnerProjects(p.data || []);
      }
    } catch (e) {
      setFeedback({ type: "error", message: "Failed to load projects." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllProjects();
  }, [loadAllProjects]);

  useEffect(() => {
    const typeParam = searchParams?.get("type")?.toUpperCase();
    if (typeParam === "PARTNER") setActiveTab("PARTNER");
    else if (typeParam === "DIRECT") setActiveTab("DIRECT");
  }, [searchParams]);

  const openCreateModal = () => {
    setEditingProject(null);
    setForm({ name: "", description: "", status: "ACTIVE", startDate: "", endDate: "" });
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (p: any) => {
    setEditingProject(p);
    setForm({
      name: p.name || "",
      description: p.description || "",
      status: p.status || "ACTIVE",
      startDate: p.startDate ? p.startDate.split("T")[0] : "",
      endDate: p.endDate ? p.endDate.split("T")[0] : "",
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError("Project name is required.");
      return;
    }
    setFormLoading(true);
    setFormError("");
    try {
      const url = editingProject ? `/api/v1/admin/projects/${editingProject.id}` : "/api/v1/admin/projects";
      const method = editingProject ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(data) || "Failed to save project");

      setIsModalOpen(false);
      setFeedback({
        type: "success",
        message: editingProject
          ? `Project "${form.name}" updated successfully.`
          : `Project "${form.name}" created successfully!`,
      });
      loadAllProjects();
    } catch (err: any) {
      setFormError(err.message || "An error occurred");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingProject) return;
    try {
      const res = await fetch(`/api/v1/admin/projects/${deletingProject.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(data) || "Failed to delete project");
      setDeletingProject(null);
      setFeedback({ type: "success", message: `Project "${deletingProject.name}" deleted.` });
      loadAllProjects();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message });
      setDeletingProject(null);
    }
  };

  const statusColors: Record<string, string> = {
    ACTIVE: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    IN_PROGRESS: "bg-white/[0.06] text-neutral-300 border-white/[0.08]",
    PROJECT_CONFIRMED: "bg-white/[0.06] text-neutral-300 border-white/[0.08]",
    CONTRACT_SIGNED: "bg-white/[0.06] text-neutral-300 border-white/[0.08]",
    COMPLETED: "bg-white/[0.06] text-neutral-300 border-white/[0.08]",
    ON_HOLD: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    CANCELLED: "bg-white/[0.04] text-neutral-400 border-white/[0.06]",
    REJECTED: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  const directCount = directProjects.length;
  const partnerCount = partnerProjects.length;
  const totalCount = directCount + partnerCount;

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white tracking-tight">Projects Management</h1>
            <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-white/[0.06] text-neutral-300 border border-white/[0.08]">
              Unified Commercial Delivery
            </span>
          </div>
          <p className="text-neutral-400 mt-1 text-sm">
            Manage active company deliverables across Direct Client Acquisition and Business Partner referrals.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/project-library"
            className="flex items-center gap-2 bg-[#18191D] hover:bg-[#22242A] border border-white/[0.08] text-neutral-200 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors"
          >
            <FolderGit2 className="w-4 h-4 text-neutral-400" />
            <span>Project Library Archive</span>
          </Link>
          <button
            onClick={loadAllProjects}
            className="p-2.5 rounded-xl border border-white/[0.08] bg-[#18191D] text-neutral-400 hover:text-white transition-colors"
            title="Refresh All Projects"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 bg-[#F4F4F5] hover:bg-white text-[#09090B] px-4 py-2.5 rounded-xl text-xs font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Create Direct Project
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-sm ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-red-500/10 border-red-500/20 text-red-400"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── 3 Filter Tabs: All Projects | Direct Projects | Partner Projects ── */}
      <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3 overflow-x-auto text-xs">
        {[
          { key: "ALL" as ProjectTab, label: "All Projects", count: totalCount },
          { key: "DIRECT" as ProjectTab, label: "Direct Projects", count: directCount },
          { key: "PARTNER" as ProjectTab, label: "Partner Projects", count: partnerCount },
        ].map((tab) => {
          const isSelected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-medium whitespace-nowrap transition-colors border ${
                isSelected
                  ? "bg-white/[0.08] text-white border-white/[0.12] shadow-xs"
                  : "bg-[#111215] border-white/[0.07] text-neutral-400 hover:text-white hover:bg-white/[0.04]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                  isSelected ? "bg-white/[0.12] text-white" : "bg-white/[0.05] text-neutral-400"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Projects Table */}
      <div className="bg-[#111215] border border-white/[0.07] rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-neutral-400">
            <thead className="bg-[#14161B] text-neutral-400 text-xs uppercase font-medium border-b border-white/[0.07]">
              <tr>
                <th className="px-5 py-3.5">Project / Code</th>
                <th className="px-5 py-3.5">Origin &amp; Details</th>
                <th className="px-5 py-3.5">Tasks &amp; Scope</th>
                <th className="px-5 py-3.5">Timeline</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-neutral-500">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-neutral-400" /> Loading projects...
                    </div>
                  </td>
                </tr>
              ) : (activeTab === "ALL" && totalCount === 0) ||
                (activeTab === "DIRECT" && directCount === 0) ||
                (activeTab === "PARTNER" && partnerCount === 0) ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-neutral-500">
                    <Briefcase className="w-8 h-8 mx-auto mb-2 text-neutral-600" />
                    No projects found for the selected view.
                  </td>
                </tr>
              ) : (
                <>
                  {/* DIRECT PROJECTS ROWS */}
                  {(activeTab === "ALL" || activeTab === "DIRECT") &&
                    directProjects.map((p) => (
                      <tr key={`direct-${p.id}`} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
                              DIRECT
                            </span>
                            <Link
                              href={`/admin/projects/${p.id}`}
                              className="font-semibold text-white hover:text-neutral-200 transition-colors"
                            >
                              {p.name}
                            </Link>
                          </div>
                        </td>
                        <td className="px-5 py-4 max-w-xs truncate text-xs text-neutral-400">
                          {p.description || "Direct corporate delivery"}
                        </td>
                        <td className="px-5 py-4 text-xs font-mono text-neutral-300 tabular-nums">
                          {p._count?.tasks || 0} tasks · {p._count?.members || 0} members
                        </td>
                        <td className="px-5 py-4 text-xs text-neutral-400 tabular-nums">
                          {p.startDate ? new Date(p.startDate).toLocaleDateString() : "—"}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                              statusColors[p.status] || "bg-white/[0.04] text-neutral-400"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/admin/projects/${p.id}`}
                              className="px-2.5 py-1.5 rounded-lg border border-white/[0.08] bg-[#18191D] hover:bg-[#22242A] text-neutral-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
                            >
                              <FolderGit2 className="w-3.5 h-3.5" />
                              <span>Milestones &amp; Billing</span>
                            </Link>
                            <button
                              onClick={() => openEditModal(p)}
                              className="p-1.5 rounded-lg border border-white/[0.08] bg-[#18191D] hover:bg-[#22242A] text-neutral-400 hover:text-white text-xs font-medium transition-colors"
                              title="Edit Project"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeletingProject(p)}
                              className="p-1.5 rounded-lg border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium transition-colors"
                              title="Delete Project"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                  {/* PARTNER PROJECTS ROWS */}
                  {(activeTab === "ALL" || activeTab === "PARTNER") &&
                    partnerProjects.map((p) => (
                      <tr key={`partner-${p.id}`} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
                              PARTNER
                            </span>
                            <Link
                              href={`/admin/crm/partner-projects/${p.id}`}
                              className="font-semibold text-white hover:text-neutral-200 transition-colors"
                            >
                              {p.companyName || p.clientName}
                            </Link>
                            <span className="font-mono text-xs text-neutral-500">({p.projectCode})</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 max-w-xs truncate text-xs text-neutral-400">
                          <div>{p.clientName} ({p.clientEmail})</div>
                          <div className="text-[11px] text-neutral-400 mt-0.5">
                            Partner: {p.brokerProfile?.user?.name || "Registered Broker"}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs font-mono text-neutral-300">
                          Code: {p.projectCode}
                        </td>
                        <td className="px-5 py-4 text-xs text-neutral-400 tabular-nums">
                          {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                              statusColors[p.status] || "bg-white/[0.04] text-neutral-400"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/admin/crm/partner-projects/${p.id}`}
                              className="px-2.5 py-1.5 rounded-lg border border-white/[0.08] bg-[#18191D] hover:bg-[#22242A] text-neutral-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>View Workflow &amp; Milestones</span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#111215] border border-white/[0.08] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
              <h2 className="text-lg font-bold text-white">
                {editingProject ? "Edit Project" : "Create New Project"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mx-6 mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1">
                  Project Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. AI Workflow Engine"
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-white/20"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Summary of project goals and scope..."
                  className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-white/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-white/20"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="ON_HOLD">ON_HOLD</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2 bg-[#F4F4F5] hover:bg-white text-[#09090B] rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {formLoading ? "Saving..." : editingProject ? "Update Project" : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#111215] border border-white/[0.08] rounded-2xl w-full max-w-sm p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Delete Project</h3>
            <p className="text-xs text-neutral-400">
              Are you sure you want to delete <span className="text-white font-semibold">{deletingProject.name}</span>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingProject(null)}
                className="px-4 py-2 text-xs text-neutral-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 text-xs font-medium rounded-xl transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminProjectsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading projects...</div>}>
      <AdminProjectsPageContent />
    </Suspense>
  );
}
