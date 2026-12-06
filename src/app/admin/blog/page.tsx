"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  StructuredBlogBuilder,
  type StructuredSection,
  type BlogFaqItem,
} from "@/components/admin/StructuredBlogBuilder";
import { getClientApiUrl } from "@/lib/public-api-cache";
import {
  FileText,
  Search,
  Plus,
  ExternalLink,
  Copy,
  Check,
  Edit3,
  Trash2,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  Eye,
  Clock,
  Sparkles,
  ArrowLeft,
  X,
  Calendar,
  Layers,
  Link2,
  Maximize2,
  ChevronRight,
  Globe,
  SlidersHorizontal,
} from "lucide-react";

interface Author {
  name: string;
  email: string;
  avatar?: string | null;
}

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string | null;
  category: string;
  tags: string[];
  metaTitle?: string | null;
  metaDescription?: string | null;
  structuredSections?: StructuredSection[] | null;
  faqs?: BlogFaqItem[] | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
  readingTimeMin: number;
  status: "DRAFT" | "PUBLISHED";
  publishedAt?: string | null;
  views: number;
  authorId: string;
  featuredAffiliateIds: string[];
  author?: Author;
  createdAt: string;
  updatedAt: string;
}

interface AffiliateItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  tagline: string;
  badgeText?: string | null;
  isActive: boolean;
}

const CATEGORY_OPTIONS = [
  "Engineering",
  "Hosting & Cloud",
  "AI & Automation",
  "DevOps & Security",
  "Architecture",
  "SaaS & Business",
  "Web Development",
];

// Lightweight Markdown Preview Renderer
function MarkdownPreview({ content }: { content: string }) {
  if (!content.trim()) {
    return (
      <div className="py-12 text-center text-xs text-neutral-500 italic">
        Write some markdown content on the left to see live preview...
      </div>
    );
  }

  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeBuffer: string[] = [];

  lines.forEach((line, index) => {
    if (line.startsWith("```")) {
      if (inCodeBlock) {
        elements.push(
          <pre
            key={`code-${index}`}
            className="my-3 p-3.5 rounded-xl bg-[#0B0C0F] border border-white/[0.08] font-mono text-xs text-neutral-200 overflow-x-auto"
          >
            <code>{codeBuffer.join("\n")}</code>
          </pre>
        );
        codeBuffer = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      return;
    }

    // Headings
    if (line.startsWith("### ")) {
      elements.push(
        <h3 key={index} className="text-base font-semibold text-white mt-4 mb-2">
          {line.replace("### ", "")}
        </h3>
      );
    } else if (line.startsWith("## ")) {
      elements.push(
        <h2 key={index} className="text-lg font-bold text-white mt-5 mb-2.5 pb-1 border-b border-white/[0.06]">
          {line.replace("## ", "")}
        </h2>
      );
    } else if (line.startsWith("# ")) {
      elements.push(
        <h1 key={index} className="text-xl font-bold text-white mt-6 mb-3">
          {line.replace("# ", "")}
        </h1>
      );
    } else if (line.startsWith("> ")) {
      elements.push(
        <blockquote
          key={index}
          className="my-3 pl-3.5 border-l-2 border-white/20 text-neutral-400 italic text-sm"
        >
          {line.replace("> ", "")}
        </blockquote>
      );
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      elements.push(
        <li key={index} className="ml-5 list-disc text-sm text-neutral-300 my-1">
          {line.replace(/^[-*]\s+/, "")}
        </li>
      );
    } else if (line.trim() === "") {
      elements.push(<div key={index} className="h-2" />);
    } else {
      // Inline formatting helper
      elements.push(
        <p key={index} className="text-sm text-neutral-300 leading-relaxed my-1.5">
          {line}
        </p>
      );
    }
  });

  return <div className="space-y-0.5">{elements}</div>;
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [affiliates, setAffiliates] = useState<AffiliateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");

  // View state: 'list' | 'editor'
  const [viewMode, setViewMode] = useState<"list" | "editor">("list");
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [editorTab, setEditorTab] = useState<"write" | "preview" | "split">("split");

  // Form states
  const [formTitle, setFormTitle] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formCategory, setFormCategory] = useState("Engineering");
  const [formExcerpt, setFormExcerpt] = useState("");
  const [formContent, setFormContent] = useState("");
  const [formCoverImage, setFormCoverImage] = useState("");
  const [formTags, setFormTags] = useState("");
  const [formMetaTitle, setFormMetaTitle] = useState("");
  const [formMetaDescription, setFormMetaDescription] = useState("");
  const [formSections, setFormSections] = useState<StructuredSection[]>([]);
  const [formFaqs, setFormFaqs] = useState<BlogFaqItem[]>([]);
  const [formCtaLabel, setFormCtaLabel] = useState("Book a Free Engineering Consultation");
  const [formCtaHref, setFormCtaHref] = useState("/contact");
  const [formStatus, setFormStatus] = useState<"DRAFT" | "PUBLISHED">("DRAFT");
  const [formFeaturedAffiliates, setFormFeaturedAffiliates] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  // Toast & clipboard
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const [deleting, setDeleting] = useState(false);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Fetch Posts
  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/admin/blog", {
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch blog posts");
      }
      setPosts(data.posts || []);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch Available Affiliates for article attachment
  const fetchAffiliates = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/admin/affiliates", {
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok && data.affiliates) {
        setAffiliates(data.affiliates);
      }
    } catch {
      // Non-blocking
    }
  }, []);

  useEffect(() => {
    fetchPosts();
    fetchAffiliates();
  }, [fetchPosts, fetchAffiliates]);

  // Derived Summary Stats
  const stats = useMemo(() => {
    const total = posts.length;
    const published = posts.filter((p) => p.status === "PUBLISHED").length;
    const drafts = posts.filter((p) => p.status === "DRAFT").length;
    const totalViews = posts.reduce((sum, p) => sum + (p.views || 0), 0);
    return { total, published, drafts, totalViews };
  }, [posts]);

  // Filtered Posts
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCategory =
        categoryFilter === "All" ||
        post.category.toLowerCase() === categoryFilter.toLowerCase();
      const matchesStatus =
        statusFilter === "ALL" || post.status === statusFilter;
      const matchesSearch =
        !search ||
        post.title.toLowerCase().includes(search.toLowerCase()) ||
        post.slug.toLowerCase().includes(search.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(search.toLowerCase()) ||
        post.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
      return matchesCategory && matchesStatus && matchesSearch;
    });
  }, [posts, categoryFilter, statusFilter, search]);

  // Open Editor for Create
  const handleOpenCreate = () => {
    setEditingPost(null);
    setFormTitle("");
    setFormSlug("");
    setFormCategory("Engineering");
    setFormExcerpt("");
    setFormContent(
      "## Introduction\n\nWrite your introduction here with insights, architecture patterns, and benchmarks.\n\n## Core Architecture\n\nDetail the stack, implementation, and code blocks:\n\n```typescript\n// Example Code\nconst client = new Client();\n```\n\n## Conclusion & Recommendations\n\nSummarize findings and relevant tools."
    );
    setFormCoverImage("");
    setFormTags("Engineering, DevOps, Cloud");
    setFormMetaTitle("");
    setFormMetaDescription("");
    setFormSections([{ heading: "Overview", body: "", bullets: [], note: "" }]);
    setFormFaqs([]);
    setFormCtaLabel("Book a Free Engineering Consultation");
    setFormCtaHref("/contact");
    setFormStatus("DRAFT");
    setFormFeaturedAffiliates([]);
    setViewMode("editor");
  };

  // Open Editor for Edit
  const handleOpenEdit = (post: BlogPost) => {
    setEditingPost(post);
    setFormTitle(post.title);
    setFormSlug(post.slug);
    setFormCategory(post.category);
    setFormExcerpt(post.excerpt);
    setFormContent(post.content);
    setFormCoverImage(post.coverImage || "");
    setFormTags((post.tags || []).join(", "));
    setFormMetaTitle(post.metaTitle || "");
    setFormMetaDescription(post.metaDescription || "");
    setFormSections(Array.isArray(post.structuredSections) ? post.structuredSections : []);
    setFormFaqs(Array.isArray(post.faqs) ? post.faqs : []);
    setFormCtaLabel(post.ctaLabel || "Book a Free Engineering Consultation");
    setFormCtaHref(post.ctaHref || "/contact");
    setFormStatus(post.status);
    setFormFeaturedAffiliates(post.featuredAffiliateIds || []);
    setViewMode("editor");
  };

  // Auto-slug generator on title input
  const handleTitleChange = (val: string) => {
    setFormTitle(val);
    if (!editingPost) {
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      setFormSlug(generated);
      if (!formMetaTitle) {
        setFormMetaTitle(val.slice(0, 60));
      }
    }
  };

  // Auto-update meta description from excerpt if empty
  const handleExcerptChange = (val: string) => {
    setFormExcerpt(val);
    if (!formMetaDescription) {
      setFormMetaDescription(val.slice(0, 160));
    }
  };

  // Toggle Affiliate Attachment
  const toggleAffiliate = (id: string) => {
    setFormFeaturedAffiliates((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Save Post
  const handleSavePost = async (statusOverride?: "DRAFT" | "PUBLISHED") => {
    if (!formTitle.trim()) {
      showToast("Post title is required", "error");
      return;
    }
    if (!formExcerpt.trim() || formExcerpt.trim().length < 10) {
      showToast("Excerpt must be at least 10 characters", "error");
      return;
    }
    const validSections = formSections.filter((s) => s.heading.trim().length > 0);
    const validFaqs = formFaqs.filter((f) => f.question.trim().length >= 2 && f.answer.trim().length >= 2);

    if ((!formContent.trim() || formContent.trim().length < 20) && validSections.length === 0) {
      showToast("Add at least one structured section or 20+ characters of Markdown content", "error");
      return;
    }

    const targetStatus = statusOverride || formStatus;
    setSaving(true);
    try {
      const parsedTags = formTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        title: formTitle.trim(),
        slug: formSlug.trim() || undefined,
        category: formCategory.trim() || "Engineering",
        excerpt: formExcerpt.trim(),
        content: formContent.trim(),
        coverImage: formCoverImage.trim() || null,
        tags: parsedTags,
        metaTitle: formMetaTitle.trim() || null,
        metaDescription: formMetaDescription.trim() || null,
        structuredSections: validSections.length > 0 ? validSections : null,
        faqs: validFaqs.length > 0 ? validFaqs : null,
        ctaLabel: formCtaLabel.trim() || null,
        ctaHref: formCtaHref.trim() || null,
        status: targetStatus,
        featuredAffiliateIds: formFeaturedAffiliates,
      };

      const url = editingPost
        ? getClientApiUrl(`/api/v1/admin/blog/${editingPost.id}`)
        : getClientApiUrl("/api/v1/admin/blog");
      const method = editingPost ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save blog post");
      }

      showToast(
        editingPost
          ? targetStatus === "PUBLISHED"
            ? "Post published successfully"
            : "Post updated as draft"
          : targetStatus === "PUBLISHED"
          ? "Post published successfully"
          : "Draft saved successfully",
        "success"
      );
      setViewMode("list");
      fetchPosts();
    } catch (err: any) {
      showToast(err.message || "Failed to save post", "error");
    } finally {
      setSaving(false);
    }
  };

  // Toggle Publish from list
  const handleTogglePublish = async (post: BlogPost) => {
    const nextStatus = post.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    // Optimistic
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, status: nextStatus } : p))
    );

    try {
      const res = await fetch(`/api/v1/admin/blog/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error("Failed to change post status");
      showToast(
        `Article is now ${nextStatus === "PUBLISHED" ? "Published" : "Draft"}`,
        "success"
      );
    } catch (err: any) {
      // Revert
      setPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, status: post.status } : p))
      );
      showToast(err.message || "Status change failed", "error");
    }
  };

  // Delete Post
  const handleDeletePost = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/admin/blog/${deleteTarget.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete post");

      showToast("Blog post deleted", "success");
      setDeleteTarget(null);
      fetchPosts();
    } catch (err: any) {
      showToast(err.message || "Failed to delete post", "error");
    } finally {
      setDeleting(false);
    }
  };

  // Copy Live Article Link
  const copyLiveLink = (slug: string) => {
    const siteUrl = typeof window !== "undefined" ? window.location.origin : "https://axivontech.in";
    const publicUrl = `${siteUrl}/blog/${slug}`;
    navigator.clipboard.writeText(publicUrl);
    setCopiedSlug(slug);
    showToast(`Copied live article URL: /blog/${slug}`, "success");
    setTimeout(() => setCopiedSlug(null), 2500);
  };

  return (
    <div className="space-y-8 pb-24 text-neutral-200">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl border flex items-center gap-3 shadow-2xl transition-all duration-200 ${
            toast.type === "success"
              ? "bg-[#111215] border-white/10 text-neutral-100"
              : "bg-[#111215] border-red-500/30 text-red-400"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          )}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* VIEW: LIST VIEW */}
      {viewMode === "list" ? (
        <>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-white">Blog CMS</h1>
                <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-white/[0.04] text-neutral-400 border border-white/[0.07]">
                  Publishing & SEO
                </span>
              </div>
              <p className="text-sm text-neutral-400 mt-1">
                Author technical articles, cloud architecture guides, and monetize with embedded partner resources.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={fetchPosts}
                disabled={loading}
                className="p-2.5 rounded-xl bg-[#111215] border border-white/[0.07] text-neutral-400 hover:text-white hover:bg-white/[0.04] transition-colors"
                title="Refresh"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button
                onClick={handleOpenCreate}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] font-medium text-sm transition-all duration-150 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Write Post
              </button>
            </div>
          </div>

          {/* Quick Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-4">
              <span className="text-xs uppercase tracking-wider text-neutral-400 font-medium">All Posts</span>
              <div className="text-2xl font-semibold text-white mt-2 tabular-nums">
                {stats.total}
              </div>
            </div>
            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-4">
              <span className="text-xs uppercase tracking-wider text-neutral-400 font-medium">Published</span>
              <div className="text-2xl font-semibold text-emerald-400 mt-2 tabular-nums">
                {stats.published}
              </div>
            </div>
            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-4">
              <span className="text-xs uppercase tracking-wider text-neutral-400 font-medium">Drafts</span>
              <div className="text-2xl font-semibold text-neutral-400 mt-2 tabular-nums">
                {stats.drafts}
              </div>
            </div>
            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-4">
              <span className="text-xs uppercase tracking-wider text-neutral-400 font-medium">Total Views</span>
              <div className="text-2xl font-semibold text-white mt-2 tabular-nums">
                {stats.totalViews.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
              <input
                type="text"
                placeholder="Search articles by title, tags, slug..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-sm text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-white/20 transition-colors"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {/* Status Filter */}
              <div className="flex items-center p-0.5 rounded-lg bg-[#0B0C0F] border border-white/[0.06]">
                {(["ALL", "PUBLISHED", "DRAFT"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      statusFilter === st
                        ? "bg-white/[0.1] text-white"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {st === "ALL" ? "All" : st === "PUBLISHED" ? "Published" : "Drafts"}
                  </button>
                ))}
              </div>

              {/* Category Dropdown */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3 py-2 text-xs text-neutral-300 focus:outline-none focus:border-white/20"
              >
                <option value="All">All Categories</option>
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Posts Table */}
          {loading ? (
            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-16 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-6 h-6 animate-spin text-neutral-400 mb-3" />
              <p className="text-sm text-neutral-400">Loading blog articles...</p>
            </div>
          ) : error ? (
            <div className="bg-[#111215] border border-red-500/20 rounded-2xl p-8 text-center">
              <AlertCircle className="w-6 h-6 text-red-400 mx-auto mb-2" />
              <p className="text-sm text-red-300 font-medium">{error}</p>
              <button
                onClick={fetchPosts}
                className="mt-4 px-4 py-2 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] rounded-xl text-xs text-white"
              >
                Retry Loading
              </button>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-16 text-center">
              <FileText className="w-8 h-8 text-neutral-600 mx-auto mb-3" />
              <h3 className="text-base font-medium text-neutral-200">No blog posts found</h3>
              <p className="text-sm text-neutral-500 mt-1 max-w-sm mx-auto">
                {search || categoryFilter !== "All" || statusFilter !== "ALL"
                  ? "Try resetting your search query or status filter."
                  : "Start writing high-ranking technical articles and embed relevant affiliate tools."}
              </p>
              {!search && categoryFilter === "All" && statusFilter === "ALL" && (
                <button
                  onClick={handleOpenCreate}
                  className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] font-medium text-sm transition-colors"
                >
                  <Plus className="w-4 h-4" /> Write First Post
                </button>
              )}
            </div>
          ) : (
            <div className="bg-[#111215] border border-white/[0.07] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#0B0C0F] text-xs uppercase tracking-wider text-neutral-400 border-b border-white/[0.07]">
                    <tr>
                      <th className="py-3.5 px-5 font-medium">Article & Slug</th>
                      <th className="py-3.5 px-4 font-medium">Category</th>
                      <th className="py-3.5 px-4 font-medium text-center">Status</th>
                      <th className="py-3.5 px-4 font-medium text-right">Views</th>
                      <th className="py-3.5 px-4 font-medium">Read Time</th>
                      <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {filteredPosts.map((post) => (
                      <tr
                        key={post.id}
                        className="hover:bg-white/[0.015] transition-colors group"
                      >
                        {/* Title, Excerpt & Live link preview */}
                        <td className="py-4 px-5">
                          <div className="min-w-0 max-w-md">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-white group-hover:text-neutral-100">
                                {post.title}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <code className="text-[11px] text-neutral-400 font-mono">
                                /blog/{post.slug}
                              </code>
                              {post.featuredAffiliateIds && post.featuredAffiliateIds.length > 0 && (
                                <span className="inline-flex items-center gap-1 text-[10px] text-neutral-400 bg-white/[0.03] px-1.5 py-0.5 rounded border border-white/[0.05]">
                                  <Sparkles className="w-2.5 h-2.5 text-neutral-400" />
                                  {post.featuredAffiliateIds.length} tool
                                  {post.featuredAffiliateIds.length > 1 ? "s" : ""}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-white/[0.03] text-neutral-300 border border-white/[0.06]">
                            {post.category}
                          </span>
                        </td>

                        {/* Status Toggle Pill */}
                        <td className="py-4 px-4 text-center whitespace-nowrap">
                          <button
                            onClick={() => handleTogglePublish(post)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                              post.status === "PUBLISHED"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
                                : "bg-white/[0.04] text-neutral-400 border border-white/[0.07] hover:bg-white/[0.08]"
                            }`}
                            title="Click to toggle Draft / Published"
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                post.status === "PUBLISHED" ? "bg-emerald-400" : "bg-neutral-500"
                              }`}
                            />
                            {post.status === "PUBLISHED" ? "Published" : "Draft"}
                          </button>
                        </td>

                        {/* Views */}
                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-xs text-neutral-300 font-semibold tabular-nums">
                            <Eye className="w-3.5 h-3.5 text-neutral-500" />
                            {post.views.toLocaleString()}
                          </span>
                        </td>

                        {/* Read Time */}
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 text-xs text-neutral-400 tabular-nums">
                            <Clock className="w-3 h-3 text-neutral-500" />
                            {post.readingTimeMin} min
                          </span>
                        </td>

                        {/* Quick Actions */}
                        <td className="py-4 px-5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => copyLiveLink(post.slug)}
                              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                              title="Copy Live Article URL"
                            >
                              {copiedSlug === post.slug ? (
                                <Check className="w-4 h-4 text-emerald-400" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              onClick={() => handleOpenEdit(post)}
                              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                              title="Edit Article"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(post)}
                              className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                              title="Delete Article"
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
            </div>
          )}
        </>
      ) : (
        /* VIEW: POST EDITOR */
        <div className="space-y-6">
          {/* Top Bar Navigation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.07]">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewMode("list")}
                className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-white/[0.05] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Articles
              </button>
              <span className="text-neutral-600">/</span>
              <span className="text-sm font-semibold text-white">
                {editingPost ? "Edit Article" : "Write Article"}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleSavePost("DRAFT")}
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white border border-white/[0.08] font-medium text-xs transition-colors disabled:opacity-50"
              >
                Save as Draft
              </button>
              <button
                type="button"
                onClick={() => handleSavePost("PUBLISHED")}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] font-medium text-xs transition-colors shadow-sm disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                  </>
                ) : (
                  "Publish Article"
                )}
              </button>
            </div>
          </div>

          {/* Form Layout: Two Columns on large screens */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Main Content & Markdown Editor */}
            <div className="lg:col-span-2 space-y-5">
              {/* Title & Slug */}
              <div className="space-y-3 bg-[#111215] border border-white/[0.07] rounded-2xl p-5">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Scaling Express & Next.js on Render: Architecture Guide"
                    value={formTitle}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-4 py-2.5 text-base font-medium text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-medium text-neutral-300 mb-1">
                      Slug URL
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500 font-mono">
                        /blog/
                      </span>
                      <input
                        type="text"
                        placeholder="article-slug"
                        value={formSlug}
                        onChange={(e) => setFormSlug(e.target.value)}
                        className="w-full pl-14 pr-3 py-1.5 bg-[#0B0C0F] border border-white/[0.07] rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/20 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-300 mb-1">
                      Category
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white/20"
                    >
                      {CATEGORY_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Excerpt */}
                <div className="pt-1">
                  <label className="block text-xs font-medium text-neutral-300 mb-1">
                    Excerpt (Summary for cards & meta tags) *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Concise 1-2 sentence overview explaining the key engineering takeaways..."
                    value={formExcerpt}
                    onChange={(e) => handleExcerptChange(e.target.value)}
                    className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3.5 py-2 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-white/20 resize-none"
                  />
                </div>
              </div>

              {/* Structured Sections, FAQs & CTA Builder */}
              <StructuredBlogBuilder
                sections={formSections}
                onChangeSections={setFormSections}
                faqs={formFaqs}
                onChangeFaqs={setFormFaqs}
                ctaLabel={formCtaLabel}
                ctaHref={formCtaHref}
                onChangeCta={(label, href) => {
                  setFormCtaLabel(label);
                  setFormCtaHref(href);
                }}
              />

              {/* Markdown Editor & Live Preview Panel */}
              <div className="bg-[#111215] border border-white/[0.07] rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 bg-[#0B0C0F] border-b border-white/[0.07]">
                  <span className="text-xs font-medium text-neutral-300 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-neutral-400" /> Markdown Article Body
                  </span>

                  <div className="flex items-center p-0.5 rounded-lg bg-[#111215] border border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setEditorTab("write")}
                      className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
                        editorTab === "write"
                          ? "bg-white/[0.1] text-white"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab("preview")}
                      className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
                        editorTab === "preview"
                          ? "bg-white/[0.1] text-white"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab("split")}
                      className={`hidden sm:block px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
                        editorTab === "split"
                          ? "bg-white/[0.1] text-white"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      Side by Side
                    </button>
                  </div>
                </div>

                <div
                  className={`p-4 ${
                    editorTab === "split"
                      ? "grid grid-cols-1 md:grid-cols-2 gap-4 divide-y md:divide-y-0 md:divide-x divide-white/[0.07]"
                      : ""
                  }`}
                >
                  {/* Write Pane */}
                  {(editorTab === "write" || editorTab === "split") && (
                    <div className="space-y-2">
                      <textarea
                        rows={18}
                        value={formContent}
                        onChange={(e) => setFormContent(e.target.value)}
                        placeholder="Write article in standard Markdown (# Header, ## Subheader, `code`, ```typescript blocks, etc.)..."
                        className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl p-3.5 font-mono text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-white/20 resize-y leading-relaxed"
                      />
                      <div className="text-[11px] text-neutral-500 flex items-center justify-between">
                        <span>Markdown supported</span>
                        <span>
                          {formContent.split(/\s+/).filter(Boolean).length} words (~
                          {Math.max(
                            1,
                            Math.ceil(formContent.split(/\s+/).filter(Boolean).length / 200)
                          )}{" "}
                          min read)
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Preview Pane */}
                  {(editorTab === "preview" || editorTab === "split") && (
                    <div
                      className={`p-3.5 bg-[#0B0C0F] border border-white/[0.05] rounded-xl overflow-y-auto max-h-[500px] ${
                        editorTab === "split" ? "md:pl-4" : ""
                      }`}
                    >
                      <MarkdownPreview content={formContent} />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: SEO Box, Affiliates, Cover Image, Meta */}
            <div className="space-y-5">
              {/* Cover Image & Tags */}
              <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Media & Metadata
                </h3>

                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">
                    Cover Image URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formCoverImage}
                    onChange={(e) => setFormCoverImage(e.target.value)}
                    className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                  />
                  {formCoverImage && (
                    <div className="mt-2 rounded-lg overflow-hidden border border-white/[0.08] aspect-video bg-[#0B0C0F] max-h-32">
                      <img
                        src={formCoverImage}
                        alt="Cover preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = "none";
                        }}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">
                    Tags (Comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="Next.js, Express, Docker, Architecture"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>

              {/* SEO BOX */}
              <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Search Engine Optimization (SEO)
                  </h3>
                  <Globe className="w-3.5 h-3.5 text-neutral-400" />
                </div>

                {/* Google Snippet Live Preview */}
                <div className="p-3 bg-[#0B0C0F] border border-white/[0.05] rounded-xl space-y-1">
                  <div className="text-[11px] text-neutral-400 font-mono truncate">
                    axivontech.in › blog › {formSlug || "slug"}
                  </div>
                  <div className="text-sm font-medium text-white truncate">
                    {formMetaTitle || formTitle || "Article Title Preview"}
                  </div>
                  <div className="text-xs text-neutral-400 line-clamp-2">
                    {formMetaDescription ||
                      formExcerpt ||
                      "Search snippet summary text preview appears here in Google SERP results..."}
                  </div>
                </div>

                {/* Meta Title */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-neutral-300">
                      Meta Title
                    </label>
                    <span
                      className={`text-[11px] font-mono ${
                        formMetaTitle.length > 60
                          ? "text-red-400"
                          : formMetaTitle.length >= 40
                          ? "text-emerald-400"
                          : "text-neutral-500"
                      }`}
                    >
                      {formMetaTitle.length} / 60
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={70}
                    placeholder="Target: ~50-60 characters"
                    value={formMetaTitle}
                    onChange={(e) => setFormMetaTitle(e.target.value)}
                    className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                  />
                </div>

                {/* Meta Description */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-neutral-300">
                      Meta Description
                    </label>
                    <span
                      className={`text-[11px] font-mono ${
                        formMetaDescription.length > 160
                          ? "text-red-400"
                          : formMetaDescription.length >= 120
                          ? "text-emerald-400"
                          : "text-neutral-500"
                      }`}
                    >
                      {formMetaDescription.length} / 160
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={175}
                    placeholder="Target: ~140-160 characters snippet..."
                    value={formMetaDescription}
                    onChange={(e) => setFormMetaDescription(e.target.value)}
                    className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/20 resize-none"
                  />
                </div>
              </div>

              {/* Attach Affiliate Tools */}
              <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Attach Affiliate Tools
                  </h3>
                  <Sparkles className="w-3.5 h-3.5 text-neutral-400" />
                </div>
                <p className="text-xs text-neutral-400">
                  Select affiliate partners to automatically display as high-converting recommendation cards in this article.
                </p>

                {affiliates.length === 0 ? (
                  <div className="p-3 text-center bg-[#0B0C0F] rounded-xl text-xs text-neutral-500">
                    No affiliate tools configured yet. Add them in the Affiliates manager.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {affiliates.map((tool) => {
                      const isSelected = formFeaturedAffiliates.includes(tool.id);
                      return (
                        <div
                          key={tool.id}
                          onClick={() => toggleAffiliate(tool.id)}
                          className={`p-2.5 rounded-xl border cursor-pointer transition-colors flex items-center justify-between gap-3 ${
                            isSelected
                              ? "bg-white/[0.06] border-white/20 text-white"
                              : "bg-[#0B0C0F] border-white/[0.05] text-neutral-400 hover:text-neutral-200"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-medium text-white">
                                {tool.name}
                              </span>
                              {tool.badgeText && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-neutral-300">
                                  {tool.badgeText}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-neutral-500 truncate">
                              {tool.category} · /go/{tool.slug}
                            </div>
                          </div>

                          <div
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? "bg-white border-white text-[#09090B]"
                                : "border-white/20 bg-transparent"
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111215] border border-white/[0.08] rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white">Delete Blog Article?</h3>
            <p className="text-xs text-neutral-400 mt-2 leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <span className="text-white font-medium">&ldquo;{deleteTarget.title}&rdquo;</span>?
              This action cannot be undone and will remove the public post and all associated view metrics.
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeletePost}
                disabled={deleting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 font-medium text-xs transition-colors disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Deleting...
                  </>
                ) : (
                  "Confirm Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
