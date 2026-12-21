"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { toast } from "@/lib/notifications/toast";
import { getErrorMessage } from "@/lib/errors/client";
import { getClientApiUrl } from "@/lib/public-api-cache";
import { CareerPostFormModal } from "@/components/admin/careers/CareerPostFormModal";
import {
  CAREER_POST_STATUS_CONFIG,
  type CareerPostItem,
} from "@/components/admin/careers/types";
import {
  Briefcase,
  Plus,
  Search,
  Edit,
  Trash2,
  AlertCircle,
  RefreshCw,
  Loader2,
  ExternalLink,
  Users,
  Settings,
} from "lucide-react";

interface StatsData {
  jobs: {
    total: number;
    published: number;
    draft: number;
    closed: number;
    archived: number;
  };
  applications: {
    total: number;
    new: number;
    underReview: number;
    shortlisted: number;
    interview: number;
    rejected: number;
  };
}

export default function AdminCareersPage() {
  const [jobs, setJobs] = useState<CareerPostItem[]>([]);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [careersPageEnabled, setCareersPageEnabled] = useState<boolean | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [editingJob, setEditingJob] = useState<CareerPostItem | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [jobsRes, statsRes, settingsRes] = await Promise.all([
        fetch(getClientApiUrl("/api/v1/admin/careers/posts"), { credentials: "include" }),
        fetch(getClientApiUrl("/api/v1/admin/careers/stats"), { credentials: "include" }),
        fetch(getClientApiUrl("/api/v1/admin/careers/settings"), { credentials: "include" }),
      ]);

      if (!jobsRes.ok) throw new Error("Failed to load career posts");
      const jobsData = await jobsRes.json();
      setJobs(jobsData.posts || jobsData.jobs || []);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        const raw = statsData?.stats || statsData;
        setStats({
          jobs: {
            total: raw?.jobs?.total ?? raw?.totalJobs ?? 0,
            published: raw?.jobs?.published ?? raw?.publishedJobs ?? 0,
            draft: raw?.jobs?.draft ?? raw?.draftJobs ?? 0,
            closed: raw?.jobs?.closed ?? raw?.closedJobs ?? 0,
            archived: raw?.jobs?.archived ?? raw?.archivedJobs ?? 0,
          },
          applications: {
            total: raw?.applications?.total ?? raw?.totalApplications ?? 0,
            new: raw?.applications?.new ?? 0,
            underReview: raw?.applications?.underReview ?? raw?.underReview ?? 0,
            shortlisted: raw?.applications?.shortlisted ?? raw?.shortlisted ?? 0,
            interview: raw?.applications?.interview ?? 0,
            rejected: raw?.applications?.rejected ?? 0,
          },
        });
      }

      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        const s = settingsData?.settings || settingsData?.setting;
        setCareersPageEnabled(Boolean(s?.careersPageEnabled));
      }
    } catch (e: unknown) {
      setError(getErrorMessage(e) || "An error occurred fetching career posts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const openCreateModal = () => {
    setEditingJob(null);
    setShowModal(true);
  };

  const openEditModal = (job: CareerPostItem) => {
    setEditingJob(job);
    setShowModal(true);
  };

  const handleToggleStatus = async (job: CareerPostItem) => {
    const nextStatus = job.status === "PUBLISHED" ? "CLOSED" : "PUBLISHED";
    try {
      const res = await fetch(
        getClientApiUrl(`/api/v1/admin/careers/posts/${job.id}`),
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      if (res.ok) {
        toast.success(`Updated ${job.title} to ${nextStatus}.`);
        void fetchData();
      }
    } catch (e: unknown) {
      toast.error(getErrorMessage(e) || "Failed to toggle post status.");
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      const res = await fetch(
        getClientApiUrl(`/api/v1/admin/careers/posts/${id}`),
        { method: "DELETE", credentials: "include" }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(getErrorMessage(data) || "Delete failed.");
      }
      setDeleteConfirm(null);
      toast.success("Career post deleted.");
      void fetchData();
    } catch (e: unknown) {
      toast.error("Delete failed: " + getErrorMessage(e));
    } finally {
      setDeleting(false);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesStatus = statusFilter === "ALL" || job.status === statusFilter;
    const matchesDept = deptFilter === "ALL" || job.department === deptFilter;
    const matchesSearch =
      !search.trim() ||
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.department.toLowerCase().includes(search.toLowerCase()) ||
      job.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    return matchesStatus && matchesDept && matchesSearch;
  });

  const quarantinePost = jobs.find(job => job.id === "legacy-general-intake-post");
  const legacyAssignments = quarantinePost?.statusCounts?.total ?? quarantinePost?._count?.applications;

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F3F5F7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <Briefcase className="w-4 h-4 text-emerald-400" />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                Careers &amp; Recruitment Posts
              </h1>
              {careersPageEnabled !== null && (
                <Link
                  href="/admin/careers/settings"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-colors ${
                    careersPageEnabled
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/20"
                      : "bg-rose-500/10 text-rose-400 border-rose-500/25 hover:bg-rose-500/20"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      careersPageEnabled ? "bg-emerald-400" : "bg-rose-400"
                    }`}
                  />
                  {careersPageEnabled ? "Public: LIVE (ON)" : "Public: HIDDEN (OFF)"}
                </Link>
              )}
            </div>
            <p className="text-xs text-[#7E8997]">
              Select any job or internship post to review and provision only that post&apos;s applicants.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Link
              href="/admin/careers/applications"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#111215] hover:bg-[#1B222B] border border-white/[0.07] text-[#A7B0BC] hover:text-white transition-colors"
            >
              <Users className="w-3.5 h-3.5 text-emerald-400" />
              <span>Applicants by Post</span>
            </Link>

            <Link
              href="/admin/careers/settings"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#111215] hover:bg-[#1B222B] border border-white/[0.07] text-[#A7B0BC] hover:text-white transition-colors"
            >
              <Settings className="w-3.5 h-3.5 text-emerald-400" />
              <span>Settings &amp; Post Picker</span>
            </Link>

            <button
              type="button"
              onClick={openCreateModal}
              className="flex items-center gap-2 px-4 py-2 bg-[#F4F4F5] hover:bg-white text-[#09090B] rounded-xl text-xs font-bold transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Career Post
            </button>
          </div>
        </div>

        <section aria-labelledby="quarantine-heading" className="my-4 rounded-lg border border-[#635a43] bg-[#22221e] px-5 py-4 text-[#eeeade]">
          <h2 id="quarantine-heading" className="font-semibold">Quarantined Backfill Rows</h2>
          <p className="mt-1 text-sm">Before migration sign-off, review unresolved entries in CareerApplicationBackfillReview, including ambiguous matches assigned to existing posts.</p>
          {!loading && !error && quarantinePost && (
            <Link className="mt-2 inline-block text-sm font-semibold underline underline-offset-4"
              href="/admin/careers/posts/legacy-general-intake-post">
              Review legacy intake applications{legacyAssignments !== undefined ? ` (${legacyAssignments})` : ""}
            </Link>
          )}
        </section>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
          {[
            { label: "Total Posts", val: stats?.jobs?.total ?? jobs.length, color: "text-white" },
            { label: "Published (Live)", val: stats?.jobs?.published ?? 0, color: "text-emerald-400" },
            { label: "Drafts", val: stats?.jobs?.draft ?? 0, color: "text-amber-400" },
            { label: "Closed", val: stats?.jobs?.closed ?? 0, color: "text-rose-400" },
            { label: "New Pending Across Posts", val: stats?.applications?.new ?? 0, color: "text-[#D6B779]" },
          ].map((st) => (
            <div key={st.label} className="bg-[#111215] border border-white/[0.07] rounded-2xl p-4">
              <p className={`text-2xl font-bold font-mono ${st.color}`}>{st.val}</p>
              <p className="text-[11px] text-[#7E8997] font-medium mt-1">{st.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6 bg-[#111215] border border-white/[0.07] rounded-2xl p-3">
          <div className="flex flex-1 items-center gap-2 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="w-4 h-4 text-[#566171] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by post title, department, or skill…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-white/20"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-[#A7B0BC] focus:outline-none focus:border-white/20"
            >
              <option value="ALL">All Statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="CLOSED">Closed</option>
              <option value="ARCHIVED">Archived</option>
            </select>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-[#A7B0BC] focus:outline-none focus:border-white/20"
            >
              <option value="ALL">All Departments</option>
              <option value="Engineering">Engineering</option>
              <option value="AI & Automation">AI &amp; Automation</option>
              <option value="Design">Design</option>
              <option value="Operations">Operations</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => void fetchData()}
            aria-label="Refresh career posts"
            className="p-2 bg-[#0B0C0F] hover:bg-[#1B222B] border border-white/[0.07] text-[#A7B0BC] hover:text-white rounded-xl text-xs transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`} />
          </button>
        </div>

        {error && (
          <div className="p-4 mb-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 bg-[#111215] border border-white/[0.07] rounded-2xl">
            <Loader2 className="w-7 h-7 text-emerald-400 animate-spin mb-3" />
            <p className="text-xs text-[#7E8997]">Loading career posts…</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-[#111215] border border-white/[0.07] rounded-2xl text-center px-4">
            <div className="w-12 h-12 rounded-2xl bg-[#1B222B] border border-white/[0.07] flex items-center justify-center mb-4">
              <Briefcase className="w-5 h-5 text-[#566171]" />
            </div>
            <p className="text-sm font-semibold text-white">No career posts found</p>
            <p className="text-xs text-[#7E8997] max-w-sm mt-1">
              {search || statusFilter !== "ALL" || deptFilter !== "ALL"
                ? "No posts matched your filters."
                : "Create your first job or internship post."}
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 bg-[#F4F4F5] hover:bg-white text-[#09090B] rounded-xl text-xs font-bold transition-colors"
            >
              <Plus className="w-4 h-4" /> Create First Post
            </button>
          </div>
        ) : (
          <div className="bg-[#111215] border border-white/[0.07] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/[0.07] bg-[#0B0C0F] text-[#7E8997] font-semibold uppercase tracking-wider text-[10px]">
                    <th className="px-5 py-3.5">Post &amp; Role</th>
                    <th className="px-4 py-3.5">Department</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Post Pipeline Counts</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredJobs.map((job) => {
                    const statusCfg =
                      CAREER_POST_STATUS_CONFIG[job.status] || CAREER_POST_STATUS_CONFIG.DRAFT;
                    const counts = job.statusCounts;
                    const totalApps = counts?.total ?? job._count?.applications ?? 0;

                    return (
                      <tr key={job.id} className="hover:bg-[#16191E] transition-colors group">
                        <td className="px-5 py-4">
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[#1B222B] border border-white/[0.07] flex items-center justify-center shrink-0 mt-0.5">
                              <Briefcase className="w-4 h-4 text-emerald-400" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Link
                                  href={`/admin/careers/posts/${job.id}`}
                                  className="font-semibold text-white text-sm hover:text-emerald-400 transition-colors"
                                >
                                  {job.title}
                                </Link>
                                {job.isFeatured && (
                                  <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#D6B779]/10 text-[#D6B779] border border-[#D6B779]/20">
                                    Featured
                                  </span>
                                )}
                              </div>
                              <p className="text-[#7E8997] line-clamp-1 mt-0.5 max-w-md">
                                {job.summary}
                              </p>
                              <div className="flex items-center gap-2 mt-1.5 text-[10px] text-[#566171]">
                                <span>{job.workArrangement}</span>
                                <span>•</span>
                                <span>{job.employmentType}</span>
                                <span>•</span>
                                <span className="font-mono">/careers/{job.slug}</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="px-2.5 py-1 rounded-md bg-[#0B0C0F] border border-white/[0.07] text-[#A7B0BC] font-medium text-[11px]">
                            {job.department}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <button
                            type="button"
                            onClick={() => void handleToggleStatus(job)}
                            title="Click to toggle status"
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${statusCfg.bg} ${statusCfg.color}`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {statusCfg.label}
                          </button>
                        </td>

                        <td className="px-4 py-4">
                          <div className="space-y-1.5">
                            <Link
                              href={`/admin/careers/posts/${job.id}`}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B0C0F] hover:bg-[#1B222B] border border-white/[0.08] text-white transition-colors"
                            >
                              <Users className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="font-mono font-bold">{totalApps}</span>
                              <span className="text-[11px] text-[#A7B0BC]">Applicants →</span>
                            </Link>
                            {counts && totalApps > 0 && (
                              <div className="flex flex-wrap gap-1.5 text-[10px] text-[#7E8997]">
                                <span>New {counts.new}</span>
                                <span>•</span>
                                <span className="text-emerald-400">Shortlisted {counts.shortlisted}</span>
                                <span>•</span>
                                <span className="text-[#D6B779]">Selected {counts.selected}</span>
                              </div>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {job.status === "PUBLISHED" && (
                              <Link
                                href={`/careers/${job.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                title="View public listing"
                                className="p-1.5 rounded-lg text-[#7E8997] hover:text-white hover:bg-[#202833] transition-colors"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </Link>
                            )}

                            <button
                              type="button"
                              onClick={() => openEditModal(job)}
                              title="Edit post"
                              className="p-1.5 rounded-lg text-[#7E8997] hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeleteConfirm(job.id)}
                              title="Delete post"
                              className="p-1.5 rounded-lg text-[#7E8997] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <CareerPostFormModal
          open={showModal}
          editingPost={editingJob}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            toast.success(editingJob ? "Career post updated." : "Career post created.");
            void fetchData();
          }}
        />

        {deleteConfirm && (
          <div
            className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="bg-[#111215] border border-white/[0.08] rounded-2xl p-6 max-w-sm w-full">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4">
                <Trash2 className="w-5 h-5 text-rose-400" />
              </div>
              <h3 className="text-base font-bold text-white">Delete Career Post?</h3>
              <p className="text-xs text-[#7E8997] mt-1 mb-5">
                Existing applications tied to this post should be reviewed before removing it.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 py-2 text-xs font-semibold text-[#A7B0BC] hover:text-white bg-[#0B0C0F] border border-white/[0.07] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(deleteConfirm)}
                  disabled={deleting}
                  className="flex-1 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 disabled:opacity-50 rounded-xl transition-colors"
                >
                  {deleting ? "Deleting…" : "Confirm Delete"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
