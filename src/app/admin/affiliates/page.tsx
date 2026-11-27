"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Sparkles,
  Search,
  Plus,
  ExternalLink,
  Copy,
  Check,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  Globe,
  Tag,
  MousePointerClick,
  Layers,
  CheckSquare,
  Square,
  ArrowUpDown,
  X,
} from "lucide-react";

export interface AffiliateItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  tagline: string;
  description: string;
  affiliateUrl: string;
  badgeText: string | null;
  logoUrl: string | null;
  isActive: boolean;
  clickCount: number;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

const CATEGORY_PRESETS = [
  "All",
  "Hosting",
  "Domains",
  "Cloud & VPS",
  "AI & Machine Learning",
  "Developer Tools",
  "Analytics",
  "SaaS & Productivity",
  "Security",
];

export default function AdminAffiliatesPage() {
  const [affiliates, setAffiliates] = useState<AffiliateItem[]>([]);
  const [analytics, setAnalytics] = useState<{
    totalClicks: number;
    totalResources: number;
    activeResources: number;
  }>({ totalClicks: 0, totalResources: 0, activeResources: 0 });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Toast
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // Modal State (Add / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AffiliateItem | null>(null);
  const [saving, setSaving] = useState(false);

  // Form State
  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formCategory, setFormCategory] = useState("Hosting");
  const [formTagline, setFormTagline] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formAffiliateUrl, setFormAffiliateUrl] = useState("");
  const [formBadgeText, setFormBadgeText] = useState("");
  const [formLogoUrl, setFormLogoUrl] = useState("");
  const [formIsActive, setFormIsActive] = useState(true);
  const [formDisplayOrder, setFormDisplayOrder] = useState(0);

  // Delete State
  const [deleteTarget, setDeleteTarget] = useState<AffiliateItem | null>(null);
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

  // Fetch Affiliates
  const fetchAffiliates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/admin/affiliates", {
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load affiliate resources");
      }
      setAffiliates(data.affiliates || []);
      if (data.analytics) {
        setAnalytics(data.analytics);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAffiliates();
  }, [fetchAffiliates]);

  // Filtered Affiliates
  const filteredAffiliates = useMemo(() => {
    return affiliates.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" ||
        item.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        !search ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.slug.toLowerCase().includes(search.toLowerCase()) ||
        item.tagline.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [affiliates, search, selectedCategory]);

  // Open Create Modal
  const openCreateModal = () => {
    setEditingItem(null);
    setFormName("");
    setFormSlug("");
    setFormCategory("Hosting");
    setFormTagline("");
    setFormDescription("");
    setFormAffiliateUrl("");
    setFormBadgeText("");
    setFormLogoUrl("");
    setFormIsActive(true);
    setFormDisplayOrder(affiliates.length);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (item: AffiliateItem) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormSlug(item.slug);
    setFormCategory(item.category);
    setFormTagline(item.tagline || "");
    setFormDescription(item.description || "");
    setFormAffiliateUrl(item.affiliateUrl);
    setFormBadgeText(item.badgeText || "");
    setFormLogoUrl(item.logoUrl || "");
    setFormIsActive(item.isActive);
    setFormDisplayOrder(item.displayOrder);
    setIsModalOpen(true);
  };

  // Auto-generate slug when name changes (only in Create mode)
  const handleNameChange = (val: string) => {
    setFormName(val);
    if (!editingItem) {
      const generatedSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      setFormSlug(generatedSlug);
    }
  };

  // Save Affiliate (Create or Edit)
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formAffiliateUrl.trim()) {
      showToast("Tool name and Affiliate URL are required", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: formName.trim(),
        slug: formSlug.trim() || undefined,
        category: formCategory.trim() || "Developer Tools",
        tagline: formTagline.trim(),
        description: formDescription.trim(),
        affiliateUrl: formAffiliateUrl.trim(),
        badgeText: formBadgeText.trim() || null,
        logoUrl: formLogoUrl.trim() || null,
        isActive: formIsActive,
        displayOrder: Number(formDisplayOrder) || 0,
      };

      const url = editingItem
        ? `/api/v1/admin/affiliates/${editingItem.id}`
        : "/api/v1/admin/affiliates";
      const method = editingItem ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save affiliate resource");
      }

      showToast(
        editingItem ? "Affiliate resource updated successfully" : "Affiliate resource created",
        "success"
      );
      setIsModalOpen(false);
      fetchAffiliates();
    } catch (err: any) {
      showToast(err.message || "Failed to save", "error");
    } finally {
      setSaving(false);
    }
  };

  // Toggle Active State
  const handleToggleActive = async (item: AffiliateItem) => {
    const nextState = !item.isActive;
    // Optimistic UI update
    setAffiliates((prev) =>
      prev.map((a) => (a.id === item.id ? { ...a, isActive: nextState } : a))
    );

    try {
      const res = await fetch(`/api/v1/admin/affiliates/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isActive: nextState }),
      });
      if (!res.ok) {
        throw new Error("Failed to update status");
      }
      showToast(`${item.name} is now ${nextState ? "Active" : "Paused"}`, "success");
    } catch (err: any) {
      // Revert optimistic update
      setAffiliates((prev) =>
        prev.map((a) => (a.id === item.id ? { ...a, isActive: item.isActive } : a))
      );
      showToast(err.message || "Failed to toggle status", "error");
    }
  };

  // Delete Affiliate
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/admin/affiliates/${deleteTarget.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete affiliate");
      }
      showToast("Affiliate tool deleted successfully", "success");
      setDeleteTarget(null);
      fetchAffiliates();
    } catch (err: any) {
      showToast(err.message || "Failed to delete", "error");
    } finally {
      setDeleting(false);
    }
  };

  // Copy Short Tracking Link
  const copyTrackingLink = (slug: string) => {
    const siteUrl = typeof window !== "undefined" ? window.location.origin : "https://axivontech.in";
    const shortUrl = `${siteUrl}/api/v1/public/go/${slug}`;
    navigator.clipboard.writeText(shortUrl);
    setCopiedSlug(slug);
    showToast(`Copied tracking link: ${shortUrl}`, "success");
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

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-white">Affiliate Resources</h1>
            <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-white/[0.04] text-neutral-400 border border-white/[0.07]">
              Revenue Engine
            </span>
          </div>
          <p className="text-sm text-neutral-400 mt-1">
            Curate verified developer tools, cloud hosting & SaaS partnerships with tracked affiliate links.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchAffiliates}
            disabled={loading}
            className="p-2.5 rounded-xl bg-[#111215] border border-white/[0.07] text-neutral-400 hover:text-white hover:bg-white/[0.04] transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] font-medium text-sm transition-all duration-150 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Resource
          </button>
        </div>
      </div>

      {/* Analytics Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-neutral-400 font-medium">Total Resources</span>
            <Layers className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-3xl font-semibold text-white mt-3 tabular-nums">
            {analytics.totalResources}
          </div>
          <div className="text-xs text-neutral-400 mt-1">Configured in directory</div>
        </div>

        <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-neutral-400 font-medium">Active Partners</span>
            <Sparkles className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-semibold text-white mt-3 tabular-nums">
            {analytics.activeResources}
          </div>
          <div className="text-xs text-neutral-400 mt-1">Currently live on blog articles</div>
        </div>

        <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-neutral-400 font-medium">Total Tracked Clicks</span>
            <MousePointerClick className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-3xl font-semibold text-white mt-3 tabular-nums">
            {analytics.totalClicks.toLocaleString()}
          </div>
          <div className="text-xs text-neutral-400 mt-1">Via 302 tracking redirects</div>
        </div>
      </div>

      {/* Controls: Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            placeholder="Search by tool name, slug, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-sm text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-white/20 transition-colors"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {CATEGORY_PRESETS.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? "bg-white/[0.1] text-white border border-white/[0.15]"
                  : "bg-white/[0.02] text-neutral-400 border border-white/[0.05] hover:text-neutral-200 hover:bg-white/[0.04]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table / Card View */}
      {loading ? (
        <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-16 flex flex-col items-center justify-center text-center">
          <Loader2 className="w-6 h-6 animate-spin text-neutral-400 mb-3" />
          <p className="text-sm text-neutral-400">Loading affiliate resources...</p>
        </div>
      ) : error ? (
        <div className="bg-[#111215] border border-red-500/20 rounded-2xl p-8 text-center">
          <AlertCircle className="w-6 h-6 text-red-400 mx-auto mb-2" />
          <p className="text-sm text-red-300 font-medium">{error}</p>
          <button
            onClick={fetchAffiliates}
            className="mt-4 px-4 py-2 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] rounded-xl text-xs text-white"
          >
            Retry Loading
          </button>
        </div>
      ) : filteredAffiliates.length === 0 ? (
        <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-16 text-center">
          <Sparkles className="w-8 h-8 text-neutral-600 mx-auto mb-3" />
          <h3 className="text-base font-medium text-neutral-200">No affiliate resources found</h3>
          <p className="text-sm text-neutral-500 mt-1 max-w-sm mx-auto">
            {search || selectedCategory !== "All"
              ? "Try adjusting your search query or category filter."
              : "Start by adding your first tech affiliate partnership to begin tracking outbound clicks."}
          </p>
          {!search && selectedCategory === "All" && (
            <button
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] font-medium text-sm transition-colors"
            >
              <Plus className="w-4 h-4" /> Add First Resource
            </button>
          )}
        </div>
      ) : (
        <div className="bg-[#111215] border border-white/[0.07] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0B0C0F] text-xs uppercase tracking-wider text-neutral-400 border-b border-white/[0.07]">
                <tr>
                  <th className="py-3.5 px-5 font-medium">Tool & Tagline</th>
                  <th className="py-3.5 px-4 font-medium">Category</th>
                  <th className="py-3.5 px-4 font-medium">Tracking Route</th>
                  <th className="py-3.5 px-4 font-medium text-right">Clicks</th>
                  <th className="py-3.5 px-4 font-medium text-center">Status</th>
                  <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredAffiliates.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-white/[0.015] transition-colors group"
                  >
                    {/* Tool Name & Badge */}
                    <td className="py-4 px-5">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#0B0C0F] border border-white/[0.07] flex items-center justify-center shrink-0 overflow-hidden">
                          {item.logoUrl ? (
                            <img
                              src={item.logoUrl}
                              alt={item.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = "none";
                              }}
                            />
                          ) : (
                            <Globe className="w-4 h-4 text-neutral-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-white group-hover:text-neutral-100">
                              {item.name}
                            </span>
                            {item.badgeText && (
                              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-white/[0.06] text-neutral-300 border border-white/[0.08]">
                                {item.badgeText}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-neutral-400 truncate max-w-xs mt-0.5">
                            {item.tagline || "No tagline provided"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-white/[0.03] text-neutral-300 border border-white/[0.06]">
                        <Tag className="w-3 h-3 text-neutral-400" />
                        {item.category}
                      </span>
                    </td>

                    {/* Tracking Route & Copy */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <code className="text-xs text-neutral-300 bg-[#0B0C0F] border border-white/[0.06] px-2 py-1 rounded font-mono">
                          /go/{item.slug}
                        </code>
                        <button
                          onClick={() => copyTrackingLink(item.slug)}
                          className="p-1 rounded hover:bg-white/[0.08] text-neutral-400 hover:text-white transition-colors"
                          title="Copy Full Tracking URL"
                        >
                          {copiedSlug === item.slug ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <a
                          href={item.affiliateUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="p-1 rounded hover:bg-white/[0.08] text-neutral-400 hover:text-white transition-colors"
                          title="Open Affiliate Target"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </td>

                    {/* Total Clicks */}
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <span className="text-sm font-semibold tabular-nums text-white">
                        {item.clickCount.toLocaleString()}
                      </span>
                    </td>

                    {/* Active Toggle */}
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => handleToggleActive(item)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                          item.isActive
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
                            : "bg-white/[0.04] text-neutral-500 border border-white/[0.07] hover:bg-white/[0.08]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            item.isActive ? "bg-emerald-400" : "bg-neutral-600"
                          }`}
                        />
                        {item.isActive ? "Active" : "Paused"}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                          title="Edit Resource"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(item)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Delete Resource"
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

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111215] border border-white/[0.08] rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-7">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.07]">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {editingItem ? "Edit Affiliate Resource" : "Add Affiliate Resource"}
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Configure tool partner metadata and destination tracking URL.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.05]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 pt-5">
              {/* Name & Slug */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Tool / Brand Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hostinger VPS"
                    value={formName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Slug (Tracking Path)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500 font-mono">
                      /go/
                    </span>
                    <input
                      type="text"
                      placeholder="hostinger-vps"
                      value={formSlug}
                      onChange={(e) => setFormSlug(e.target.value)}
                      className="w-full pl-12 pr-3 bg-[#0B0C0F] border border-white/[0.07] rounded-xl py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Category & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hosting, Domains, AI Tools"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Badge Text (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 20% Off, Top Choice"
                    value={formBadgeText}
                    onChange={(e) => setFormBadgeText(e.target.value)}
                    className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>

              {/* Affiliate Destination URL */}
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                  Affiliate Target URL (Destination) *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://example.com/?ref=axivon"
                  value={formAffiliateUrl}
                  onChange={(e) => setFormAffiliateUrl(e.target.value)}
                  className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20 font-mono"
                />
              </div>

              {/* Tagline */}
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                  Tagline (1-line overview)
                </label>
                <input
                  type="text"
                  placeholder="e.g. High-performance NVMe cloud VPS with 99.9% uptime"
                  value={formTagline}
                  onChange={(e) => setFormTagline(e.target.value)}
                  className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                  Detailed Description (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Brief summary displayed when embedded in blog articles..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20 resize-none"
                />
              </div>

              {/* Logo URL & Display Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Logo / Favicon URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://example.com/logo.png"
                    value={formLogoUrl}
                    onChange={(e) => setFormLogoUrl(e.target.value)}
                    className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formDisplayOrder}
                    onChange={(e) => setFormDisplayOrder(Number(e.target.value))}
                    className="w-full bg-[#0B0C0F] border border-white/[0.07] rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>

              {/* Active Toggle */}
              <div className="pt-2 flex items-center justify-between p-3 rounded-xl bg-[#0B0C0F] border border-white/[0.05]">
                <div>
                  <span className="text-xs font-medium text-white block">Active Status</span>
                  <span className="text-[11px] text-neutral-400">
                    When active, redirects are allowed and tool is visible in articles.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setFormIsActive(!formIsActive)}
                  className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                    formIsActive ? "bg-white" : "bg-neutral-800"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full transition-transform ${
                      formIsActive
                        ? "translate-x-5 bg-[#09090B]"
                        : "translate-x-0 bg-neutral-400"
                    }`}
                  />
                </button>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] font-medium text-xs transition-colors shadow-sm disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                    </>
                  ) : editingItem ? (
                    "Save Changes"
                  ) : (
                    "Create Resource"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111215] border border-white/[0.08] rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white">Delete Affiliate Resource?</h3>
            <p className="text-xs text-neutral-400 mt-2 leading-relaxed">
              Are you sure you want to delete{" "}
              <span className="text-white font-medium">{deleteTarget.name}</span>? Existing
              articles embedding this tool will no longer show it, and inbound tracking clicks to{" "}
              <code className="text-neutral-300">/go/{deleteTarget.slug}</code> will return a 404.
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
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
