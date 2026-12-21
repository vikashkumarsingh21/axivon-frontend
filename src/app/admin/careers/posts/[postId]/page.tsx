"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Download,
  Edit,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Mail,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "@/lib/notifications/toast";
import { getClientApiUrl } from "@/lib/public-api-cache";
import { getErrorMessage } from "@/lib/errors/client";
import {
  OfferLetterModal,
  type OfferCandidate,
} from "@/components/admin/OfferLetterModal";
import { CareerPostFormModal } from "@/components/admin/careers/CareerPostFormModal";
import { CandidateReviewDrawer } from "@/components/admin/careers/CandidateReviewDrawer";
import {
  CAREER_APP_STATUS_CONFIG,
  CAREER_POST_STATUS_CONFIG,
  type CareerApplicationItem,
  type CareerPostItem,
  type PostStatusCounts,
} from "@/components/admin/careers/types";

const EMPTY_COUNTS: PostStatusCounts = {
  total: 0,
  new: 0,
  underReview: 0,
  shortlisted: 0,
  interview: 0,
  selected: 0,
  rejected: 0,
};

export default function AdminCareerPostWorkspacePage() {
  const params = useParams<{ postId: string }>();
  const postId = String(params?.postId || "").trim();

  const [post, setPost] = useState<CareerPostItem | null>(null);
  const [statusCounts, setStatusCounts] = useState<PostStatusCounts>(EMPTY_COUNTS);
  const [applications, setApplications] = useState<CareerApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");
  const [togglingStatus, setTogglingStatus] = useState(false);

  const [showEditPostModal, setShowEditPostModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState<CareerApplicationItem | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [offerCandidates, setOfferCandidates] = useState<OfferCandidate[] | null>(null);
  const [exporting, setExporting] = useState<"all" | "shortlisted" | null>(null);
  const [deleteAppId, setDeleteAppId] = useState<string | null>(null);
  const [deletingApp, setDeletingApp] = useState(false);

  const fetchWorkspace = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    setError(null);
    try {
      const url = new URL(
        getClientApiUrl(`/api/v1/admin/careers/posts/${encodeURIComponent(postId)}`),
        window.location.origin
      );
      if (statusFilter !== "ALL") url.searchParams.set("status", statusFilter);
      if (search.trim()) url.searchParams.set("search", search.trim());

      const res = await fetch(url.toString(), { credentials: "include" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(getErrorMessage(data) || "Failed to load post workspace.");
      }

      setPost(data.post || data.job || null);
      setStatusCounts(data.statusCounts || EMPTY_COUNTS);
      setApplications(data.applications || []);
    } catch (e: unknown) {
      setError(getErrorMessage(e) || "Failed to load CareerPost workspace.");
    } finally {
      setLoading(false);
    }
  }, [postId, statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchWorkspace();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchWorkspace]);

  const handleTogglePostStatus = async () => {
    if (!post) return;
    const nextStatus = post.status === "PUBLISHED" ? "CLOSED" : "PUBLISHED";
    setTogglingStatus(true);
    try {
      const res = await fetch(
        getClientApiUrl(`/api/v1/admin/careers/posts/${post.id}`),
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(getErrorMessage(data) || "Failed to update post status.");
      }
      toast.success(`Post status changed to ${nextStatus}.`);
      void fetchWorkspace();
    } catch (e: unknown) {
      toast.error(getErrorMessage(e) || "Status update failed.");
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleExportExcel = async (scope: "all" | "shortlisted") => {
    if (!postId) return;
    setExporting(scope);
    try {
      const url = new URL(
        getClientApiUrl("/api/v1/admin/careers/applications/export"),
        window.location.origin
      );
      url.searchParams.set("postId", postId);
      url.searchParams.set("scope", scope);
      if (scope === "all" && statusFilter !== "ALL") {
        url.searchParams.set("status", statusFilter);
      }
      if (search.trim()) url.searchParams.set("search", search.trim());

      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(getErrorMessage(errBody) || `Export failed (${res.status})`);
      }

      const blob = await res.blob();
      const disposition = res.headers.get("content-disposition") || "";
      const match = /filename="([^"]+)"/i.exec(disposition);
      const filename =
        match?.[1] || `axivon-post-${postId}-${scope}-applicants.xlsx`;
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objUrl);
      toast.success("Post-scoped applicant export downloaded.");
    } catch (e: unknown) {
      toast.error(getErrorMessage(e) || "Export failed.");
    } finally {
      setExporting(null);
    }
  };

  const handleDeleteApplication = async (id: string) => {
    setDeletingApp(true);
    try {
      const res = await fetch(
        getClientApiUrl(
          `/api/v1/admin/careers/posts/${encodeURIComponent(postId)}/applications/${encodeURIComponent(id)}`
        ),
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(getErrorMessage(data) || "Delete failed.");
      }
      setDeleteAppId(null);
      if (selectedApp?.id === id) setSelectedApp(null);
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      toast.success("Application removed.");
      void fetchWorkspace();
    } catch (e: unknown) {
      toast.error(getErrorMessage(e) || "Failed to delete application.");
    } finally {
      setDeletingApp(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openBatchOfferLetters = () => {
    const selected = applications.filter((a) => selectedIds.includes(a.id));
    if (!selected.length) return;
    setOfferCandidates(
      selected.map((a) => ({
        candidateName: a.fullName,
        candidateEmail: a.email,
        designation: post?.title || a.jobTitle,
        applicationId: a.id,
      }))
    );
  };

  const postBadge = post
    ? CAREER_POST_STATUS_CONFIG[post.status] || CAREER_POST_STATUS_CONFIG.DRAFT
    : CAREER_POST_STATUS_CONFIG.DRAFT;

  const pipelineTabs: Array<{ key: string; label: string; count: number }> = [
    { key: "ALL", label: "All Applicants", count: statusCounts.total },
    { key: "NEW", label: "New / Applied", count: statusCounts.applied ?? statusCounts.new },
    { key: "UNDER_REVIEW", label: "Under Review", count: statusCounts.underReview },
    { key: "SHORTLISTED", label: "Shortlisted", count: statusCounts.shortlisted },
    { key: "INTERVIEW", label: "Interview", count: statusCounts.interview },
    { key: "SELECTED", label: "Selected", count: statusCounts.selected },
    { key: "REJECTED", label: "Rejected", count: statusCounts.rejected },
  ];

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F3F5F7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Top Breadcrumb + Manage Controls */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#7E8997] mb-3">
              <Link
                href="/admin/careers"
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Careers Posts
              </Link>
              <span>/</span>
              <Link href="/admin/careers/settings" className="hover:text-white transition-colors">
                Settings
              </Link>
              <span>/</span>
              <span className="text-white font-medium truncate max-w-[260px]">
                {post?.title || "Post Workspace"}
              </span>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <Briefcase className="w-4 h-4 text-emerald-400" />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                {post?.title || "Loading Post…"}
              </h1>
              {post && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${postBadge.bg} ${postBadge.color}`}
                >
                  {postBadge.label}
                </span>
              )}
            </div>

            {post && (
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#7E8997] mt-2">
                <span>{post.department}</span>
                <span>•</span>
                <span className="text-[#D6B779]">{post.employmentType}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {post.workArrangement} ({post.location})
                </span>
                {post.stipend && (
                  <>
                    <span>•</span>
                    <span>{post.stipend}</span>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {post && (
              <>
                <button
                  type="button"
                  onClick={handleTogglePostStatus}
                  disabled={togglingStatus}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#111215] hover:bg-[#1B222B] border border-white/[0.08] text-[#A7B0BC] hover:text-white flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {togglingStatus ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : post.status === "PUBLISHED" ? (
                    <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  {post.status === "PUBLISHED" ? "Close Applications" : "Publish Post"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowEditPostModal(true)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#111215] hover:bg-[#1B222B] border border-white/[0.08] text-white flex items-center gap-1.5 transition-colors"
                >
                  <Edit className="w-3.5 h-3.5 text-emerald-400" /> Edit Post
                </button>

                {post.status === "PUBLISHED" && (
                  <Link
                    href={`/careers/${post.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#111215] hover:bg-[#1B222B] border border-white/[0.08] text-[#A7B0BC] hover:text-white flex items-center gap-1.5 transition-colors"
                  >
                    Live Listing <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => handleExportExcel("all")}
              disabled={exporting !== null}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#111215] hover:bg-[#1B222B] border border-white/[0.08] text-[#A7B0BC] hover:text-white flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {exporting === "all" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5 text-emerald-400" />
              )}
              Export Post Excel
            </button>

            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={openBatchOfferLetters}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#A65336] hover:bg-[#8E452C] text-white flex items-center gap-1.5 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" /> Send Offer Letters ({selectedIds.length})
              </button>
            )}
          </div>
        </div>

        {/* Unstop-Style Status Count Filter Strip (Scoped strictly to this CareerPost) */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {pipelineTabs.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-2 transition-colors ${
                  active
                    ? "bg-[#F4F4F5] text-[#09090B] border-white"
                    : "bg-[#111215] text-[#A7B0BC] border-white/[0.07] hover:border-white/20 hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold ${
                    active ? "bg-[#09090B]/10 text-[#09090B]" : "bg-[#0B0C0F] text-white"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Refresh Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6 bg-[#111215] border border-white/[0.07] rounded-2xl p-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#566171] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search applicants inside this post by name, email, or city…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-white/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleExportExcel("shortlisted")}
              disabled={exporting !== null}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#0B0C0F] hover:bg-[#1B222B] border border-white/[0.07] text-emerald-400 flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" /> Export Shortlisted
            </button>
            <button
              type="button"
              onClick={() => void fetchWorkspace()}
              aria-label="Refresh post applicants"
              className="p-2 bg-[#0B0C0F] hover:bg-[#1B222B] border border-white/[0.07] rounded-xl text-[#A7B0BC] hover:text-white transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Applicant Table (Only this post's applicants) */}
        {loading ? (
          <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-12 flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-3" />
            <p className="text-xs text-[#7E8997]">Loading post applicants…</p>
          </div>
        ) : error ? (
          <div className="bg-[#111215] border border-rose-500/20 rounded-2xl p-10 text-center">
            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto mb-3" />
            <p className="text-sm font-bold text-white mb-1">Could not open post workspace</p>
            <p className="text-xs text-[#7E8997] mb-4">{error}</p>
            <Link
              href="/admin/careers"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B222B] text-white text-xs font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Careers Posts
            </Link>
          </div>
        ) : applications.length === 0 ? (
          <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-12 text-center">
            <Users className="w-9 h-9 text-[#566171] mx-auto mb-3" />
            <h3 className="text-sm font-bold text-white mb-1">
              No applicants in this filter yet
            </h3>
            <p className="text-xs text-[#7E8997]">
              Only candidates who applied specifically to <strong>{post?.title}</strong> appear here.
            </p>
          </div>
        ) : (
          <div className="bg-[#111215] border border-white/[0.07] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.07] text-[10px] font-semibold uppercase tracking-wider text-[#7E8997] bg-[#0B0C0F]">
                    <th className="py-3.5 px-4 w-10">
                      <input
                        type="checkbox"
                        aria-label="Select all post applicants"
                        checked={
                          applications.length > 0 &&
                          selectedIds.length === applications.length
                        }
                        onChange={(e) =>
                          setSelectedIds(
                            e.target.checked ? applications.map((a) => a.id) : []
                          )
                        }
                        className="rounded border-white/20 bg-[#111215]"
                      />
                    </th>
                    <th className="py-3.5 px-4">Candidate</th>
                    <th className="py-3.5 px-4">Stage &amp; Rating</th>
                    <th className="py-3.5 px-4">Portal Role &amp; Email</th>
                    <th className="py-3.5 px-4">Submitted</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-xs">
                  {applications.map((app) => {
                    const st =
                      CAREER_APP_STATUS_CONFIG[app.status] || CAREER_APP_STATUS_CONFIG.NEW;
                    return (
                      <tr
                        key={app.id}
                        className="hover:bg-[#16191E] transition-colors cursor-pointer"
                        onClick={() => setSelectedApp(app)}
                      >
                        <td
                          className="px-4 py-4"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            aria-label={`Select ${app.fullName}`}
                            checked={selectedIds.includes(app.id)}
                            onChange={() => toggleSelect(app.id)}
                            className="rounded border-white/20 bg-[#111215]"
                          />
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[#1B222B] border border-white/[0.07] flex items-center justify-center font-bold text-white shrink-0">
                              {app.fullName.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-white truncate">{app.fullName}</p>
                              <p className="text-[11px] text-[#7E8997] truncate">{app.email}</p>
                              {(app.location || app.phone) && (
                                <p className="text-[10px] text-[#566171]">
                                  {[app.location, app.phone].filter(Boolean).join(" • ")}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-1 items-start">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${st.bg} ${st.color}`}
                            >
                              {st.label}
                            </span>
                            {app.rating ? (
                              <div className="flex items-center gap-0.5 text-[#D6B779]">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    className={`w-3 h-3 ${
                                      s <= (app.rating || 0) ? "fill-current" : "opacity-25"
                                    }`}
                                  />
                                ))}
                              </div>
                            ) : null}
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          {app.provisionedUserId ? (
                            <div className="space-y-1">
                              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[10px] font-bold">
                                <ShieldCheck className="w-3 h-3" />
                                {app.provisionedRole}
                              </div>
                              <p className="text-[10px] text-[#7E8997] font-mono">
                                {app.provisionedPortalUrl || "Configured"} •{" "}
                                <span
                                  title={app.credentialEmailError || undefined}
                                  className={
                                    app.credentialEmailStatus === "SENT" ||
                                    app.credentialEmailStatus === "ACCEPTED"
                                      ? "text-emerald-400"
                                      : app.credentialEmailStatus === "QUEUED"
                                      ? "text-amber-300"
                                      : "text-rose-400"
                                  }
                                >
                                  Mail {app.credentialEmailStatus || "PENDING"}
                                </span>
                              </p>
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#66707F]">
                              Role not assigned yet
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-4 text-[#7E8997] text-[11px]">
                          {new Date(app.createdAt).toLocaleDateString()}
                        </td>

                        <td
                          className="px-5 py-4 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={app.resumeUrl}
                              target="_blank"
                              rel="noreferrer"
                              title="Open resume"
                              className="p-1.5 rounded-lg bg-[#0B0C0F] hover:bg-[#1B222B] border border-white/[0.07] text-[#A7B0BC] hover:text-white transition-colors"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => setSelectedApp(app)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#0B0C0F] hover:bg-[#1B222B] border border-white/[0.07] text-xs font-semibold text-white transition-colors"
                            >
                              {app.provisionedUserId ? "Manage" : "Review & Assign Role"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteAppId(app.id)}
                              aria-label={`Delete ${app.fullName}`}
                              className="p-1.5 rounded-lg text-[#7E8997] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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
      </div>

      {/* Edit Post Modal */}
      <CareerPostFormModal
        open={showEditPostModal}
        editingPost={post}
        onClose={() => setShowEditPostModal(false)}
        onSaved={(saved) => {
          setPost((prev) => (prev ? { ...prev, ...saved } : saved));
          toast.success("Career post updated.");
          void fetchWorkspace();
        }}
      />

      {/* Review + Explicit Role Confirmation Drawer */}
      <CandidateReviewDrawer
        application={selectedApp}
        postId={postId}
        postTitle={post?.title}
        postDepartment={post?.department}
        onClose={() => setSelectedApp(null)}
        onUpdated={(updated) => {
          setSelectedApp(updated);
          setApplications((prev) =>
            prev.map((item) => (item.id === updated.id ? { ...item, ...updated } : item))
          );
          void fetchWorkspace();
        }}
        onOpenOfferLetter={(cand) => setOfferCandidates([cand])}
      />

      {offerCandidates && (
        <OfferLetterModal
          candidates={offerCandidates}
          onClose={() => setOfferCandidates(null)}
          onSent={(res) => {
            const sentCount = res.filter((r) => r.status === "SENT").length;
            toast.success(`Offer letter dispatch: ${sentCount}/${res.length} sent.`);
            setSelectedIds([]);
            void fetchWorkspace();
          }}
        />
      )}

      {deleteAppId && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#111215] border border-white/[0.08] rounded-2xl p-6 max-w-sm w-full">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4">
              <Trash2 className="w-5 h-5 text-rose-400" />
            </div>
            <h3 className="text-base font-bold text-white">Delete Application?</h3>
            <p className="text-xs text-[#7E8997] mt-1 mb-5">
              This removes the applicant submission from this post permanently.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDeleteAppId(null)}
                className="flex-1 py-2 text-xs font-semibold text-[#A7B0BC] hover:text-white bg-[#0B0C0F] border border-white/[0.07] rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteApplication(deleteAppId)}
                disabled={deletingApp}
                className="flex-1 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 disabled:opacity-50 rounded-xl transition-colors"
              >
                {deletingApp ? "Deleting…" : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
