"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  Search,
  Filter,
  Plus,
  Trash2,
  Download,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  X,
  Loader2,
  AlertCircle,
  FileText,
  User,
  Calendar,
  Sparkles,
  CheckCircle2,
  UploadCloud,
  FileCheck,
} from "lucide-react";

interface EmployeeUser {
  id: string;
  name: string;
  email: string;
  employeeId?: string | null;
  department?: string | null;
  designation?: string | null;
}

interface CertificateItem {
  id: string;
  certificateCode: string;
  title: string;
  category: string;
  description?: string | null;
  fileUrl: string;
  fileName: string;
  mimeType: string;
  issuedAt: string;
  createdAt: string;
  user: EmployeeUser;
  issuedBy?: {
    id: string;
    name: string;
    email: string;
  } | null;
}

const CATEGORIES = [
  { key: "ALL", label: "All Categories" },
  { key: "INTERNSHIP", label: "Internship" },
  { key: "APPRECIATION", label: "Appreciation" },
  { key: "TRAINING", label: "Training" },
  { key: "EXPERIENCE", label: "Experience" },
  { key: "GENERAL", label: "General" },
];

export default function AdminCertificatesPage() {
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [employees, setEmployees] = useState<EmployeeUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Form State
  const [selectedUserId, setSelectedUserId] = useState("");
  const [employeeSearchQuery, setEmployeeSearchQuery] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("INTERNSHIP");
  const [description, setDescription] = useState("");
  const [issuedAt, setIssuedAt] = useState(new Date().toISOString().split("T")[0]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch certificates
  const fetchCertificates = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (selectedCategory !== "ALL") params.set("category", selectedCategory);

      const res = await fetch(`/api/v1/admin/certificates?${params.toString()}`, {
        credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setCertificates(data.certificates || []);
      }
    } catch (err) {
      console.error("Failed to fetch certificates:", err);
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory]);

  // Fetch employee directory for selection
  const fetchEmployees = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/admin/employees?limit=200&includeAdmins=true", {
        credentials: "include" });
      if (res.ok) {
        const json = await res.json();
        const list = Array.isArray(json.data) ? json.data : json.employees || [];
        setEmployees(list);
      }
    } catch (err) {
      console.error("Failed to fetch employees:", err);
    }
  }, []);

  useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Stats calculation
  const stats = useMemo(() => {
    const total = certificates.length;
    const internship = certificates.filter((c) => c.category === "INTERNSHIP").length;
    const appreciation = certificates.filter((c) => c.category === "APPRECIATION").length;
    const training = certificates.filter((c) => c.category === "TRAINING").length;
    const experience = certificates.filter((c) => c.category === "EXPERIENCE").length;
    return { total, internship, appreciation, training, experience };
  }, [certificates]);

  // Filtered employee options in modal
  const filteredEmployees = useMemo(() => {
    if (!employeeSearchQuery) return employees.slice(0, 50);
    const q = employeeSearchQuery.toLowerCase();
    return employees.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        (e.employeeId && e.employeeId.toLowerCase().includes(q))
    );
  }, [employees, employeeSearchQuery]);

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedUserId) {
      setFormError("Please select a recipient employee.");
      return;
    }
    if (!title.trim()) {
      setFormError("Please enter a certificate title.");
      return;
    }
    if (!selectedFile) {
      setFormError("Please upload a certificate document (PDF, PNG, or JPG).");
      return;
    }

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      formData.append("userId", selectedUserId);
      formData.append("title", title.trim());
      formData.append("category", category);
      formData.append("issuedAt", issuedAt);
      if (description.trim()) formData.append("description", description.trim());
      formData.append("file", selectedFile);

      const res = await fetch("/api/v1/admin/certificates", {
        credentials: "include",
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.message || "Failed to issue certificate.");
      }

      // Reset and close modal
      setIsModalOpen(false);
      setSelectedUserId("");
      setTitle("");
      setCategory("INTERNSHIP");
      setDescription("");
      setSelectedFile(null);
      setIssuedAt(new Date().toISOString().split("T")[0]);
      await fetchCertificates();
    } catch (err: any) {
      setFormError(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete
  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(true);
      const res = await fetch(`/api/v1/admin/certificates/${id}`, {
        credentials: "include",
        method: "DELETE",
      });
      if (res.ok) {
        setCertificates((prev) => prev.filter((c) => c.id !== id));
        setDeleteTargetId(null);
      } else {
        const data = await res.json();
        alert(data.error?.message || "Failed to delete certificate.");
      }
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Error deleting certificate.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Open signed download link
  const handleDownload = async (certId: string) => {
    try {
      const res = await fetch(`/api/v1/employee/certificates/${certId}/download`, {
        credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        if (data.downloadUrl) {
          window.open(data.downloadUrl, "_blank", "noopener,noreferrer");
        }
      } else {
        alert("Unable to generate download link.");
      }
    } catch {
      alert("Error downloading certificate.");
    }
  };

  const getCategoryBadgeClass = (cat: string) => {
    switch (cat.toUpperCase()) {
      case "INTERNSHIP":
        return "bg-purple-950/50 text-purple-400 border border-purple-800/50";
      case "APPRECIATION":
        return "bg-emerald-950/50 text-emerald-400 border border-emerald-800/50";
      case "TRAINING":
        return "bg-white/[0.05] text-neutral-300 border border-white/[0.08]";
      case "EXPERIENCE":
        return "bg-amber-950/50 text-amber-400 border border-amber-800/50";
      default:
        return "bg-neutral-800 text-neutral-300 border border-neutral-700";
    }
  };

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#27272A] pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                Employee & Intern Certificates
              </h1>
              <p className="text-sm text-neutral-400 mt-0.5">
                Issue, track, and verify official credentials, internship certificates, and performance awards.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchCertificates()}
            className="p-2.5 rounded-lg border border-[#27272A] bg-[#18181B] text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors"
            title="Refresh List"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => {
              setFormError(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#09090B] text-white font-medium text-sm  transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            Issue Certificate
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="p-4 rounded-xl bg-[#18181B] border border-[#27272A]">
          <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider">Total Issued</p>
          <p className="text-2xl font-bold text-white mt-1">{stats.total}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#18181B] border border-[#27272A]">
          <p className="text-xs font-medium text-purple-400 uppercase tracking-wider">Internships</p>
          <p className="text-2xl font-bold text-purple-300 mt-1">{stats.internship}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#18181B] border border-[#27272A]">
          <p className="text-xs font-medium text-emerald-400 uppercase tracking-wider">Appreciation</p>
          <p className="text-2xl font-bold text-emerald-300 mt-1">{stats.appreciation}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#18181B] border border-[#27272A]">
          <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider">Training</p>
          <p className="text-2xl font-bold text-neutral-300 mt-1">{stats.training}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#18181B] border border-[#27272A] col-span-2 lg:col-span-1">
          <p className="text-xs font-medium text-amber-400 uppercase tracking-wider">Experience</p>
          <p className="text-2xl font-bold text-amber-300 mt-1">{stats.experience}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            placeholder="Search by title, code, employee, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#18181B] border border-[#27272A] rounded-lg text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategory === cat.key
                  ? "bg-purple-600 text-white"
                  : "bg-[#18181B] text-neutral-400 hover:text-white border border-[#27272A]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Certificates Table */}
      <div className="bg-[#18181B] border border-[#27272A] rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-neutral-500">
            <Loader2 className="w-8 h-8 animate-spin text-purple-500 mb-3" />
            <p className="text-sm">Loading issued certificates...</p>
          </div>
        ) : certificates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
              <Award className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-white">No Certificates Issued Yet</h3>
            <p className="text-sm text-neutral-400 max-w-md mt-1 mb-6">
              Official certificates issued to interns and employees will appear here with verification codes and direct download links.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Issue First Certificate
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#27272A] bg-black/20 text-xs font-medium text-neutral-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4 sm:px-6">Certificate & Code</th>
                  <th className="py-3.5 px-4 sm:px-6">Recipient Employee</th>
                  <th className="py-3.5 px-4 sm:px-6">Category</th>
                  <th className="py-3.5 px-4 sm:px-6">Issue Date</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A] text-sm">
                {certificates.map((cert) => (
                  <tr key={cert.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="py-4 px-4 sm:px-6">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 shrink-0 mt-0.5">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium text-white group-hover:text-purple-300 transition-colors">
                            {cert.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-mono text-xs text-purple-400/90 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-800/40">
                              {cert.certificateCode}
                            </span>
                            <button
                              onClick={() => copyToClipboard(cert.certificateCode)}
                              className="text-neutral-500 hover:text-white transition-colors"
                              title="Copy Certificate Code"
                            >
                              {copiedCode === cert.certificateCode ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 sm:px-6">
                      <div>
                        <p className="font-medium text-white">{cert.user?.name || "Unknown"}</p>
                        <p className="text-xs text-neutral-400">{cert.user?.email}</p>
                        {cert.user?.employeeId && (
                          <span className="inline-block text-[11px] font-mono text-neutral-400 mt-0.5">
                            ID: {cert.user.employeeId}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4 sm:px-6">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getCategoryBadgeClass(cert.category)}`}>
                        {cert.category}
                      </span>
                    </td>

                    <td className="py-4 px-4 sm:px-6 text-neutral-300">
                      <div className="flex items-center gap-1.5 text-xs text-neutral-300">
                        <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                        {new Date(cert.issuedAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                      {cert.issuedBy && (
                        <p className="text-[11px] text-neutral-500 mt-0.5">
                          by {cert.issuedBy.name}
                        </p>
                      )}
                    </td>

                    <td className="py-4 px-4 sm:px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleDownload(cert.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white text-xs font-medium border border-neutral-700 transition-colors"
                          title="Download Certificate"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(cert.id)}
                          className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
                          title="Delete Certificate"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTargetId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#18181B] border border-[#27272A] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3 text-rose-400">
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-white">Revoke Certificate</h3>
                  <p className="text-xs text-neutral-400">This action cannot be undone.</p>
                </div>
              </div>

              <p className="text-sm text-neutral-300">
                Are you sure you want to delete this certificate? The document file will be permanently removed from storage, and it will no longer be visible in the employee portal.
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTargetId(null)}
                  disabled={isDeleting}
                  className="px-4 py-2 rounded-lg border border-[#27272A] bg-transparent text-sm text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => deleteTargetId && handleDelete(deleteTargetId)}
                  disabled={isDeleting}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors"
                >
                  {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  Delete Permanently
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Issue Certificate Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="bg-[#18181B] border border-[#27272A] rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-6 my-8"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-[#27272A] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">Issue Official Certificate</h2>
                    <p className="text-xs text-neutral-400">
                      Uploads credential to S3/R2 storage and delivers instant notification + email to employee.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => !isSubmitting && setIsModalOpen(false)}
                  className="p-1 rounded-lg text-neutral-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-800/50 text-rose-300 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Employee Selection */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                    Recipient Employee / Intern *
                  </label>
                  <input
                    type="text"
                    placeholder="Search employee by name, email, or employee ID..."
                    value={employeeSearchQuery}
                    onChange={(e) => setEmployeeSearchQuery(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#121212] border border-[#27272A] rounded-lg text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500 mb-2"
                  />
                  <select
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#121212] border border-[#27272A] rounded-lg text-sm text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="">-- Choose Employee ({filteredEmployees.length} available) --</option>
                    {filteredEmployees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} — {emp.email} {emp.employeeId ? `[ID: ${emp.employeeId}]` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Certificate Title */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                    Certificate Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Full-Stack Web Development Internship"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#121212] border border-[#27272A] rounded-lg text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500"
                  />
                </div>

                {/* Category & Date Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                      Category *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#121212] border border-[#27272A] rounded-lg text-sm text-white focus:outline-none focus:border-purple-500"
                    >
                      <option value="INTERNSHIP">Internship</option>
                      <option value="APPRECIATION">Appreciation</option>
                      <option value="TRAINING">Training</option>
                      <option value="EXPERIENCE">Experience</option>
                      <option value="GENERAL">General</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                      Issue Date *
                    </label>
                    <input
                      type="date"
                      value={issuedAt}
                      onChange={(e) => setIssuedAt(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 bg-[#121212] border border-[#27272A] rounded-lg text-sm text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                    Scope / Description / Remarks (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Brief description of the achievement or internship tenure (e.g., 3-month tenure focusing on Next.js & TypeScript architecture)..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#121212] border border-[#27272A] rounded-lg text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500 resize-none"
                  />
                </div>

                {/* File Upload Zone */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                    Certificate Document File (PDF, PNG, JPG up to 10MB) *
                  </label>
                  <div
                    onClick={() => document.getElementById("certificate-file-input")?.click()}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                      selectedFile
                        ? "border-purple-500/60 bg-purple-950/20"
                        : "border-[#27272A] hover:border-neutral-500 bg-[#121212]"
                    }`}
                  >
                    <input
                      id="certificate-file-input"
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          if (file.size > 10 * 1024 * 1024) {
                            setFormError("File size exceeds 10MB limit.");
                            return;
                          }
                          setSelectedFile(file);
                          setFormError(null);
                        }
                      }}
                    />

                    {selectedFile ? (
                      <div className="flex items-center justify-center gap-3 text-purple-300">
                        <FileCheck className="w-8 h-8 text-purple-400" />
                        <div className="text-left">
                          <p className="font-medium text-sm text-white">{selectedFile.name}</p>
                          <p className="text-xs text-neutral-400">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • {selectedFile.type || "Document"}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-neutral-400">
                        <UploadCloud className="w-8 h-8 text-neutral-500 mb-2" />
                        <p className="text-sm font-medium text-white">Click or drag file to upload</p>
                        <p className="text-xs text-neutral-500 mt-1">
                          Supported formats: PDF, PNG, JPG, WebP (Max: 10MB)
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#27272A]">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    disabled={isSubmitting}
                    className="px-4 py-2.5 rounded-lg border border-[#27272A] bg-transparent text-sm text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#09090B] text-white font-medium text-sm  transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Uploading & Dispatching...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Issue Certificate
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
