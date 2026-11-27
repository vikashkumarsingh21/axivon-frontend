"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderGit2,
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  CheckCircle2,
  Clock,
  Sparkles,
  RefreshCw,
  X,
  Save,
  Loader2,
  AlertCircle,
  LayoutGrid,
  Star,
  Layers,
  Upload,
  Globe,
  Eye,
  Calendar,
  Building2,
  Tag,
  Check,
} from "lucide-react";
import { normalizeExternalUrl } from "@/lib/utils/url";

interface PortfolioProjectItem {
  id: string;
  title: string;
  slug: string;
  tagline?: string | null;
  category: string;
  industry?: string | null;
  shortDescription: string;
  fullDescription?: string | null;
  problem?: string | null;
  solution?: string | null;
  clientName?: string | null;
  client?: string | null;
  liveUrl?: string | null;
  demoUrl?: string | null;
  githubUrl?: string | null;
  repoUrl?: string | null;
  coverImage?: string | null;
  thumbnail?: string | null;
  heroImage?: string | null;
  galleryImages?: any;
  techStack?: string[];
  technologies?: string[];
  keyFeatures?: string[];
  features?: string[];
  metrics?: any;
  completionDate?: string | null;
  duration?: string | null;
  location?: string | null;
  role?: string | null;
  status: string;
  isPublished: boolean;
  isFeatured: boolean;
  featured?: boolean;
  displayOrder: number;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

const CATEGORIES = [
  "Web Architecture",
  "Custom Software Development",
  "Mobile Systems",
  "Smart Agriculture & IoT",
  "Environmental Technology",
  "Business Automation & CRM",
  "Food & Hospitality",
  "Furniture & Retail",
  "Healthcare & Telemed",
  "FinTech & Commerce",
];

export default function AdminPortfolioManagementPage() {
  const [projects, setProjects] = useState<PortfolioProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<PortfolioProjectItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    tagline: "",
    category: "Web Architecture",
    industry: "",
    clientName: "",
    liveUrl: "",
    githubUrl: "",
    shortDescription: "",
    fullDescription: "",
    problem: "",
    solution: "",
    techStackStr: "",
    keyFeaturesStr: "",
    metricsStr: "",
    completionDate: "",
    duration: "",
    location: "",
    role: "Full-Stack Development & Architecture",
    coverImage: "",
    isPublished: true,
    isFeatured: false,
    displayOrder: 0,
  });

  // Delete Confirm
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/admin/portfolio-projects", {
        credentials: "include", headers: { "x-user-id": "admin-session", },
      });
      if (!res.ok) throw new Error("Failed to load portfolio projects.");
      const data = await res.json();
      setProjects(data.projects || []);
    } catch (e: any) {
      setError(e.message || "Failed to load portfolio projects.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const stats = useMemo(() => {
    return {
      total: projects.length,
      published: projects.filter((p) => p.isPublished || p.status === "PUBLISHED").length,
      featured: projects.filter((p) => p.isFeatured || p.featured).length,
      withLiveUrl: projects.filter((p) => Boolean(p.liveUrl)).length,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchCat = categoryFilter === "ALL" || p.category === categoryFilter;
      const isPub = p.isPublished || p.status === "PUBLISHED";
      const matchStatus =
        statusFilter === "ALL" ||
        (statusFilter === "PUBLISHED" && isPub) ||
        (statusFilter === "DRAFT" && !isPub);
      const q = search.toLowerCase().trim();
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.clientName && p.clientName.toLowerCase().includes(q)) ||
        (p.industry && p.industry.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q);

      return matchCat && matchStatus && matchSearch;
    });
  }, [projects, categoryFilter, statusFilter, search]);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const openCreate = () => {
    setEditingProject(null);
    setFormData({
      title: "",
      slug: "",
      tagline: "",
      category: "Web Architecture",
      industry: "Digital Engineering",
      clientName: "",
      liveUrl: "",
      githubUrl: "",
      shortDescription: "",
      fullDescription: "",
      problem: "",
      solution: "",
      techStackStr: "Next.js 15, TypeScript, Tailwind CSS, PostgreSQL",
      keyFeaturesStr: "Responsive Architecture, Fast Load Times, SEO Optimization",
      metricsStr: "99.9% Uptime, 95+ Lighthouse Score",
      completionDate: "2026",
      duration: "4-8 weeks",
      location: "India",
      role: "Full-Stack Development & Architecture",
      coverImage: "/assets/images/services/web-development.jpg",
      isPublished: true,
      isFeatured: false,
      displayOrder: 0,
    });
    setSaveError(null);
    setShowModal(true);
  };

  const openEdit = (p: PortfolioProjectItem) => {
    setEditingProject(p);
    const tech = p.techStack && p.techStack.length > 0 ? p.techStack : p.technologies || [];
    const feats = p.keyFeatures && p.keyFeatures.length > 0 ? p.keyFeatures : p.features || [];
    let metricStr = "";
    if (Array.isArray(p.metrics)) {
      metricStr = p.metrics.join(", ");
    } else if (p.metrics && typeof p.metrics === "object") {
      metricStr = Object.entries(p.metrics)
        .map(([k, v]) => `${k}: ${v}`)
        .join(", ");
    }

    setFormData({
      title: p.title,
      slug: p.slug,
      tagline: p.tagline || "",
      category: p.category,
      industry: p.industry || "",
      clientName: p.clientName || p.client || "",
      liveUrl: p.liveUrl || "",
      githubUrl: p.githubUrl || p.repoUrl || "",
      shortDescription: p.shortDescription || "",
      fullDescription: p.fullDescription || "",
      problem: p.problem || "",
      solution: p.solution || "",
      techStackStr: tech.join(", "),
      keyFeaturesStr: feats.join(", "),
      metricsStr: metricStr,
      completionDate: p.completionDate || "",
      duration: p.duration || "",
      location: p.location || "",
      role: p.role || "Full-Stack Development & Architecture",
      coverImage: p.coverImage || p.thumbnail || p.heroImage || "",
      isPublished: p.isPublished || p.status === "PUBLISHED",
      isFeatured: Boolean(p.isFeatured || p.featured),
      displayOrder: p.displayOrder || 0,
    });
    setSaveError(null);
    setShowModal(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setSaveError(null);
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("folder", "portfolio");

      const res = await fetch("/api/v1/admin/content/media/upload", {
        method: "POST",
        credentials: "include", headers: { "x-user-id": "admin-session", },
        body: data,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Image upload failed");
      }

      const json = await res.json();
      if (json.asset?.url) {
        setFormData((prev) => ({ ...prev, coverImage: json.asset.url }));
      }
    } catch (err: any) {
      setSaveError(err.message || "Failed to upload image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.shortDescription.trim()) {
      setSaveError("Project title and short summary are required.");
      return;
    }

    setSaving(true);
    setSaveError(null);

    const techStack = formData.techStackStr
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const keyFeatures = formData.keyFeaturesStr
      .split(",")
      .map((f) => f.trim())
      .filter(Boolean);

    const metrics = formData.metricsStr
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);

    const payload = {
      title: formData.title.trim(),
      slug: formData.slug.trim() || generateSlug(formData.title),
      tagline: formData.tagline.trim() || null,
      category: formData.category.trim(),
      industry: formData.industry.trim() || formData.category.trim(),
      clientName: formData.clientName.trim() || null,
      liveUrl: formData.liveUrl.trim() || null,
      githubUrl: formData.githubUrl.trim() || null,
      shortDescription: formData.shortDescription.trim(),
      fullDescription: formData.fullDescription.trim() || formData.shortDescription.trim(),
      problem: formData.problem.trim() || null,
      solution: formData.solution.trim() || null,
      techStack,
      keyFeatures,
      metrics,
      completionDate: formData.completionDate.trim() || null,
      duration: formData.duration.trim() || null,
      location: formData.location.trim() || null,
      role: formData.role.trim() || null,
      coverImage: formData.coverImage.trim() || "/assets/images/services/web-development.jpg",
      isPublished: formData.isPublished,
      isFeatured: formData.isFeatured,
      displayOrder: Number(formData.displayOrder) || 0,
    };

    try {
      let res: Response;
      if (editingProject) {
        res = await fetch(`/api/v1/admin/portfolio-projects/${editingProject.id}`, {
          credentials: "include",
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": "admin-session",
          },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/v1/admin/portfolio-projects", {
          credentials: "include",
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": "admin-session",
          },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Failed to save portfolio project.");
      }

      setShowModal(false);
      fetchProjects();
    } catch (e: any) {
      setSaveError(e.message || "Failed to save portfolio project.");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (p: PortfolioProjectItem) => {
    const nextPublished = !(p.isPublished || p.status === "PUBLISHED");
    await fetch(`/api/v1/admin/portfolio-projects/${p.id}`, {
      credentials: "include",
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": "admin-session",
      },
      body: JSON.stringify({ isPublished: nextPublished }),
    });
    fetchProjects();
  };

  const handleToggleFeatured = async (p: PortfolioProjectItem) => {
    const nextFeatured = !(p.isFeatured || p.featured);
    await fetch(`/api/v1/admin/portfolio-projects/${p.id}`, {
      credentials: "include",
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": "admin-session",
      },
      body: JSON.stringify({ isFeatured: nextFeatured }),
    });
    fetchProjects();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/v1/admin/portfolio-projects/${id}`, {
      method: "DELETE",
      credentials: "include", headers: { "x-user-id": "admin-session", },
    });
    setDeleteId(null);
    fetchProjects();
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 pb-24">
      {/* Top Header & Navigation Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-[#18191D] text-neutral-300 border border-white/[0.08]">
              <FolderGit2 className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-white tracking-tight">Completed Portfolio Projects</h1>
          </div>
          <p className="text-gray-400 text-xs sm:text-sm mt-1">
            Zero-code CMS to manage real delivered customer projects, case studies, and public live URLs.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/portfolio"
            target="_blank"
            className="flex items-center gap-2 px-3.5 py-2 bg-white/5 hover:bg-white/10 text-white border border-white/[0.08] rounded-xl text-xs font-semibold transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-gray-400" />
            <span>View Public Page</span>
          </Link>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2 bg-[#F4F4F5] hover:bg-white text-[#09090B] rounded-xl text-xs font-medium transition-colors "
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Completed Project</span>
          </button>
        </div>
      </div>

      {/* Switcher Tabs */}
      <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
        <Link
          href="/admin/content/portfolio"
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#18191D] text-white border border-white/[0.12] flex items-center gap-2"
        >
          <FolderGit2 className="w-3.5 h-3.5" />
          <span>Completed Projects ({stats.total})</span>
        </Link>
        <Link
          href="/admin/content/demo-projects"
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/5 transition-colors flex items-center gap-2"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Demo Showcases</span>
        </Link>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#111215] p-4 sm:p-5 rounded-2xl border border-white/[0.08]">
          <p className="text-xs text-gray-500 font-medium">Total Delivered</p>
          <p className="text-2xl font-bold text-white mt-1">{stats.total}</p>
        </div>
        <div className="bg-[#111215] p-4 sm:p-5 rounded-2xl border border-white/[0.08]">
          <p className="text-xs text-gray-500 font-medium">Published & Live</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{stats.published}</p>
        </div>
        <div className="bg-[#111215] p-4 sm:p-5 rounded-2xl border border-white/[0.08]">
          <p className="text-xs text-gray-500 font-medium">Featured Case Studies</p>
          <p className="text-2xl font-bold text-amber-400 mt-1">{stats.featured}</p>
        </div>
        <div className="bg-[#111215] p-4 sm:p-5 rounded-2xl border border-white/[0.08]">
          <p className="text-xs text-gray-500 font-medium">Live Website URLs</p>
          <p className="text-2xl font-bold text-neutral-400 mt-1">{stats.withLiveUrl}</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#111215] p-4 rounded-xl border border-white/[0.08]">
        <div className="relative flex-1 w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search by title, client name, industry, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0d0d0d] border border-white/[0.08] rounded-lg py-2 pl-9 pr-3 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-red-500/50"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#0d0d0d] border border-white/[0.08] rounded-lg py-2 px-3 text-xs text-gray-300 focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#0d0d0d] border border-white/[0.08] rounded-lg py-2 px-3 text-xs text-gray-300 focus:outline-none"
          >
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
          </select>

          <button
            onClick={fetchProjects}
            className="p-2 bg-white/5 hover:bg-white/10 border border-white/[0.08] rounded-lg text-gray-400 hover:text-white transition-colors"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Projects Table / Empty State */}
      {loading ? (
        <div className="bg-[#111215] border border-white/[0.08] rounded-2xl p-12 text-center flex flex-col items-center justify-center">
          <Loader2 className="w-6 h-6 text-red-500 animate-spin mb-3" />
          <p className="text-xs text-gray-400">Loading portfolio projects...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-[#111215] border border-white/[0.08] rounded-2xl p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-white/5 mx-auto flex items-center justify-center mb-3 text-gray-500">
            <FolderGit2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-white">No portfolio projects found</h3>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            {search || categoryFilter !== "ALL" || statusFilter !== "ALL"
              ? "No projects match your current filters. Try resetting search."
              : "Get started by adding your first delivered client project."}
          </p>
          <button
            onClick={openCreate}
            className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-2"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create New Project</span>
          </button>
        </div>
      ) : (
        <div className="bg-[#111215] border border-white/[0.08] rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.01]">
                  <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                    Project / Client
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                    Category & Tech
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                    Live Website URL
                  </th>
                  <th className="text-center px-5 py-3.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-center px-5 py-3.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                    Featured
                  </th>
                  <th className="text-right px-5 py-3.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filteredProjects.map((project) => {
                  const isPub = project.isPublished || project.status === "PUBLISHED";
                  const isFeat = Boolean(project.isFeatured || project.featured);
                  const normalizedUrl = normalizeExternalUrl(project.liveUrl);
                  const techList = project.techStack && project.techStack.length > 0 ? project.techStack : project.technologies || [];

                  return (
                    <tr key={project.id} className="hover:bg-white/[0.02] transition-colors group">
                      {/* Project / Client */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-9 rounded-lg bg-white/5 border border-white/[0.08] overflow-hidden shrink-0 relative">
                            {project.coverImage || project.thumbnail ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={project.coverImage || project.thumbnail || ""}
                                alt={project.title}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = "/assets/images/services/web-development.jpg";
                                }}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <LayoutGrid className="w-4 h-4 text-gray-600" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-white font-semibold text-sm truncate max-w-[220px]">
                              {project.title}
                            </p>
                            <p className="text-gray-400 text-[11px] truncate max-w-[240px] mt-0.5 flex items-center gap-1.5">
                              <Building2 className="w-3 h-3 text-red-400" />
                              <span>{project.clientName || project.client || "Direct Client"}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category & Tech */}
                      <td className="px-5 py-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#0B0C0F] border border-white/[0.08] text-[11px] text-gray-300 font-medium">
                          {project.category}
                        </span>
                        {techList.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1 max-w-[220px]">
                            {techList.slice(0, 2).map((t) => (
                              <span
                                key={t}
                                className="px-1.5 py-0.2 rounded bg-black/40 text-[10px] text-gray-400 font-mono"
                              >
                                {t}
                              </span>
                            ))}
                            {techList.length > 2 && (
                              <span className="text-[10px] text-gray-500">+{techList.length - 2}</span>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Live Website URL with clickable preview */}
                      <td className="px-5 py-4">
                        {normalizedUrl ? (
                          <a
                            href={normalizedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-red-400 hover:text-red-300 font-mono text-xs hover:underline truncate max-w-[200px]"
                            title={normalizedUrl}
                          >
                            <Globe className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{normalizedUrl.replace(/^https?:\/\//, "")}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        ) : (
                          <span className="text-gray-600 italic text-[11px]">No Live URL set</span>
                        )}
                      </td>

                      {/* Status Toggle */}
                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => handleTogglePublish(project)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                            isPub
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : "bg-white/5 text-gray-400 border-white/[0.08]"
                          }`}
                          title="Click to toggle status"
                        >
                          {isPub ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          <span>{isPub ? "PUBLISHED" : "DRAFT"}</span>
                        </button>
                      </td>

                      {/* Featured Toggle */}
                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => handleToggleFeatured(project)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isFeat
                              ? "text-amber-400 bg-amber-500/10"
                              : "text-gray-600 hover:text-gray-400 hover:bg-white/5"
                          }`}
                          title={isFeat ? "Unfeature project" : "Feature on homepage and showcase"}
                        >
                          <Star className={`w-4 h-4 ${isFeat ? "fill-amber-400" : ""}`} />
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/portfolio/${project.slug}`}
                            target="_blank"
                            className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                            title="View Public Case Study"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => openEdit(project)}
                            className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                            title="Edit Project"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteId(project.id)}
                            className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                            title="Delete Project"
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

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#141414] border border-white/[0.08] rounded-2xl p-6 max-w-sm w-full space-y-4"
            >
              <h3 className="text-base font-bold text-white">Delete Portfolio Project?</h3>
              <p className="text-xs text-gray-400">
                This action permanently deletes this project and case study from Axivon Technologies.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setDeleteId(null)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteId)}
                  className="px-4 py-2 bg-[#F4F4F5] hover:bg-white text-[#09090B] rounded-xl text-xs font-medium transition-colors"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#141414] border border-white/[0.08] rounded-2xl max-w-2xl w-full my-8 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between bg-[#18191D]">
                <div>
                  <h2 className="text-base font-bold text-white">
                    {editingProject ? "Edit Portfolio Project" : "Add Completed Project"}
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Configure official project showcase, live website URL, and case study details.
                  </p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-5 text-xs text-gray-300 flex-1">
                {saveError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{saveError}</span>
                  </div>
                )}

                {/* Title & Slug */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">Project Title *</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => ({
                          ...prev,
                          title: val,
                          slug: editingProject ? prev.slug : generateSlug(val),
                        }));
                      }}
                      placeholder="e.g. Purvarang Family Restaurant"
                      className="w-full h-9 px-3 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none focus:border-red-500/50"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">URL Slug</label>
                    <input
                      type="text"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="purvarang-family-restaurant"
                      className="w-full h-9 px-3 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none focus:border-red-500/50 font-mono"
                    />
                  </div>
                </div>

                {/* Client Name & Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">Client / Company Name</label>
                    <input
                      type="text"
                      value={formData.clientName}
                      onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                      placeholder="e.g. Purvarang Hospitality"
                      className="w-full h-9 px-3 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none focus:border-red-500/50"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full h-9 px-3 bg-[#0d0d0d] border border-white/[0.08] rounded-lg text-white focus:outline-none focus:border-red-500/50"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Live Website URL with Normalization & Preview */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-medium text-gray-400">
                      Live Website URL <span className="text-gray-500 font-normal">(external client site)</span>
                    </label>
                    {formData.liveUrl && normalizeExternalUrl(formData.liveUrl) && (
                      <a
                        href={normalizeExternalUrl(formData.liveUrl)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-emerald-400 hover:underline"
                      >
                        <span>Test Link</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      value={formData.liveUrl}
                      onChange={(e) => setFormData({ ...formData, liveUrl: e.target.value })}
                      placeholder="e.g. https://purvarang-family-restaurant.onrender.com or example.com"
                      className="w-full h-9 pl-9 pr-3 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white font-mono focus:outline-none focus:border-red-500/50"
                    />
                  </div>
                  {formData.liveUrl && (
                    <p className="mt-1 text-[11px] text-gray-500 font-mono">
                      Normalized target:{" "}
                      <span className="text-emerald-400">
                        {normalizeExternalUrl(formData.liveUrl) || "Invalid URL"}
                      </span>
                    </p>
                  )}
                </div>

                {/* Short Description */}
                <div>
                  <label className="block font-medium text-gray-400 mb-1">Short Description / Summary *</label>
                  <textarea
                    rows={2}
                    value={formData.shortDescription}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    placeholder="Brief 1-2 sentence summary of what was engineered and delivered."
                    className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none focus:border-red-500/50 resize-none"
                  />
                </div>

                {/* Full Description / Case Study */}
                <div>
                  <label className="block font-medium text-gray-400 mb-1">Detailed Case Study Overview</label>
                  <textarea
                    rows={4}
                    value={formData.fullDescription}
                    onChange={(e) => setFormData({ ...formData, fullDescription: e.target.value })}
                    placeholder="Full case study background, client challenge, architectural design, and impact."
                    className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none focus:border-red-500/50"
                  />
                </div>

                {/* Problem & Solution */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">Problem Addressed</label>
                    <textarea
                      rows={2}
                      value={formData.problem}
                      onChange={(e) => setFormData({ ...formData, problem: e.target.value })}
                      placeholder="e.g. Lack of digital ordering & high physical wait times."
                      className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none focus:border-red-500/50 resize-none"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">Engineered Solution</label>
                    <textarea
                      rows={2}
                      value={formData.solution}
                      onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                      placeholder="e.g. High-speed responsive digital menu platform."
                      className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none focus:border-red-500/50 resize-none"
                    />
                  </div>
                </div>

                {/* Tech Stack & Key Features */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">Tech Stack (comma-separated)</label>
                    <input
                      type="text"
                      value={formData.techStackStr}
                      onChange={(e) => setFormData({ ...formData, techStackStr: e.target.value })}
                      placeholder="Next.js 15, TypeScript, Tailwind CSS, Prisma"
                      className="w-full h-9 px-3 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none focus:border-red-500/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">Key Features (comma-separated)</label>
                    <input
                      type="text"
                      value={formData.keyFeaturesStr}
                      onChange={(e) => setFormData({ ...formData, keyFeaturesStr: e.target.value })}
                      placeholder="Digital Menu, Direct WhatsApp Orders, SEO"
                      className="w-full h-9 px-3 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none focus:border-red-500/50"
                    />
                  </div>
                </div>

                {/* Cover Image URL & File Upload */}
                <div>
                  <label className="block font-medium text-gray-400 mb-1">Cover Image</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={formData.coverImage}
                      onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                      placeholder="/assets/images/portfolio/... or https://..."
                      className="flex-1 h-9 px-3 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none focus:border-red-500/50 font-mono text-xs"
                    />
                    <label className="h-9 px-3 bg-white/5 hover:bg-white/10 border border-white/[0.08] text-white rounded-lg flex items-center gap-1.5 cursor-pointer font-medium text-xs transition-colors shrink-0">
                      <Upload className="w-3.5 h-3.5 text-gray-400" />
                      <span>{uploadingImage ? "Uploading..." : "Upload File"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Metadata: Completion Date, Duration, Location, Role */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">Year / Date</label>
                    <input
                      type="text"
                      value={formData.completionDate}
                      onChange={(e) => setFormData({ ...formData, completionDate: e.target.value })}
                      placeholder="2026"
                      className="w-full h-8 px-2.5 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">Duration</label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="4 weeks"
                      className="w-full h-8 px-2.5 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">Location</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="Bihar, India"
                      className="w-full h-8 px-2.5 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">Display Order</label>
                    <input
                      type="number"
                      value={formData.displayOrder}
                      onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                      className="w-full h-8 px-2.5 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-white focus:outline-none font-mono"
                    />
                  </div>
                </div>

                {/* Toggles: Published & Featured */}
                <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-white/[0.08]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isPublished}
                      onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                      className="w-4 h-4 rounded border-white/20 bg-white/5 text-red-600 focus:ring-0"
                    />
                    <span className="text-white font-medium">Published (Visible on Public Website)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured}
                      onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                      className="w-4 h-4 rounded border-white/20 bg-white/5 text-amber-500 focus:ring-0"
                    />
                    <span className="text-white font-medium flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      <span>Featured Showcase</span>
                    </span>
                  </label>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-white/[0.08] bg-[#18191D] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="px-5 py-2 bg-[#F4F4F5] hover:bg-white text-[#09090B] rounded-xl text-xs font-medium transition-colors flex items-center gap-2"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{editingProject ? "Update Project" : "Save Project"}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
