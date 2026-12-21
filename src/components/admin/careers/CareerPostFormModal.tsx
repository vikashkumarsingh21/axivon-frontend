"use client";

import { useState, useEffect } from "react";
import { AlertCircle, Briefcase, ChevronRight, Loader2, Plus, Save, X } from "lucide-react";
import { getClientApiUrl } from "@/lib/public-api-cache";
import { getErrorMessage } from "@/lib/errors/client";
import {
  type CareerPostFormState,
  type CareerPostItem,
  EMPTY_CAREER_POST_FORM,
  jobPostingToFormState,
} from "./types";

interface CareerPostFormModalProps {
  open: boolean;
  editingPost: CareerPostItem | null;
  onClose: () => void;
  onSaved: (saved: CareerPostItem) => void;
}

export function CareerPostFormModal({
  open,
  editingPost,
  onClose,
  onSaved,
}: CareerPostFormModalProps) {
  const [form, setForm] = useState<CareerPostFormState>(EMPTY_CAREER_POST_FORM);
  const [formTab, setFormTab] = useState<"basics" | "content" | "settings">("basics");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setForm(editingPost ? jobPostingToFormState(editingPost) : EMPTY_CAREER_POST_FORM);
    setFormTab("basics");
    setSaveError(null);
  }, [open, editingPost]);

  if (!open) return null;

  const updateListItem = (
    field: "responsibilities" | "qualifications" | "benefits",
    index: number,
    val: string,
  ) => {
    setForm((prev) => {
      const list = [...prev[field]];
      list[index] = val;
      return { ...prev, [field]: list };
    });
  };

  const addListItem = (field: "responsibilities" | "qualifications" | "benefits") => {
    setForm((prev) => ({ ...prev, [field]: [...prev[field], ""] }));
  };

  const removeListItem = (
    field: "responsibilities" | "qualifications" | "benefits",
    index: number,
  ) => {
    setForm((prev) => {
      const list = prev[field].filter((_, i) => i !== index);
      return { ...prev, [field]: list.length ? list : [""] };
    });
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.department.trim() || !form.summary.trim()) {
      setSaveError("Title, Department, and Summary are required fields.");
      return;
    }

    setSaving(true);
    setSaveError(null);

    const payload = {
      ...form,
      description: form.description.trim() || form.summary.trim(),
      skills: form.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      responsibilities: form.responsibilities.filter((r) => r.trim().length > 0),
      qualifications: form.qualifications.filter((q) => q.trim().length > 0),
      benefits: form.benefits.filter((b) => b.trim().length > 0),
      deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
      displayOrder: Number(form.displayOrder) || 0,
    };

    try {
      const path = editingPost
        ? `/api/v1/admin/careers/posts/${editingPost.id}`
        : "/api/v1/admin/careers/posts";
      const res = await fetch(getClientApiUrl(path), {
        method: editingPost ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(getErrorMessage(data) || "Failed to save career posting.");
      }

      const savedPost = (data.post || data.job) as CareerPostItem;
      onSaved(savedPost);
      onClose();
    } catch (e: unknown) {
      setSaveError(getErrorMessage(e) || "Failed to save career posting.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={editingPost ? "Edit Career Post" : "Create Career Post"}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#111215] border border-white/[0.08] rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.07] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Briefcase className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {editingPost ? "Edit Career Post" : "Create New Career Post"}
              </h3>
              <p className="text-xs text-[#7E8997]">
                Role specifications, eligibility, and application status settings.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-[#7E8997] hover:text-white rounded-lg hover:bg-[#202833] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex border-b border-white/[0.07] px-6 bg-[#0B0C0F]">
          {[
            { id: "basics", label: "1. Role Details" },
            { id: "content", label: "2. Responsibilities & Skills" },
            { id: "settings", label: "3. Status & SEO" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFormTab(tab.id as "basics" | "content" | "settings")}
              className={`px-4 py-3 text-xs font-semibold border-b-2 transition-colors ${
                formTab === tab.id
                  ? "border-emerald-500 text-emerald-400"
                  : "border-transparent text-[#7E8997] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {saveError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {saveError}
            </div>
          )}

          {formTab === "basics" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                    Post Title <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Frontend Developer Intern"
                    className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                    Department <span className="text-rose-400">*</span>
                  </label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white focus:outline-none focus:border-white/25"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="AI & Automation">AI &amp; Automation</option>
                    <option value="Design">Design</option>
                    <option value="Operations">Operations</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                    Employment Type
                  </label>
                  <select
                    value={form.employmentType}
                    onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white focus:outline-none focus:border-white/25"
                  >
                    <option value="Internship">Internship</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                    Work Arrangement
                  </label>
                  <select
                    value={form.workArrangement}
                    onChange={(e) => setForm({ ...form, workArrangement: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white focus:outline-none focus:border-white/25"
                  >
                    <option value="Remote">100% Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                    Location
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Remote (India)"
                    className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                    Experience Requirement
                  </label>
                  <input
                    type="text"
                    value={form.experienceLevel}
                    onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                    placeholder="0–1 Years"
                    className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                    Stipend Note
                  </label>
                  <input
                    type="text"
                    value={form.stipend}
                    onChange={(e) => setForm({ ...form, stipend: e.target.value })}
                    placeholder="Performance-Based"
                    className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                    Salary Range (Full-time)
                  </label>
                  <input
                    type="text"
                    value={form.salaryRange}
                    onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
                    placeholder="Optional"
                    className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                  Short Summary (Card Preview) <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="Brief 1-2 sentence overview for listings..."
                  className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                  Full Role Overview &amp; Description
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Detailed role overview shown on the detail page..."
                  className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
                />
              </div>
            </div>
          )}

          {formTab === "content" && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                  Key Skills (Comma-separated)
                </label>
                <input
                  type="text"
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  placeholder="Next.js, React, TypeScript, PostgreSQL"
                  className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
                />
              </div>

              {(["responsibilities", "qualifications", "benefits"] as const).map((field) => (
                <div key={field}>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-[#A7B0BC] capitalize">
                      {field === "responsibilities"
                        ? "Key Responsibilities"
                        : field === "qualifications"
                        ? "Requirements & Qualifications"
                        : "Perks & Benefits"}
                    </label>
                    <button
                      type="button"
                      onClick={() => addListItem(field)}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Add Item
                    </button>
                  </div>
                  <div className="space-y-2">
                    {form[field].map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => updateListItem(field, idx, e.target.value)}
                          placeholder={`Item ${idx + 1}`}
                          className="flex-1 px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
                        />
                        <button
                          type="button"
                          onClick={() => removeListItem(field, idx)}
                          aria-label="Remove item"
                          className="p-2 text-[#7E8997] hover:text-rose-400 rounded-lg hover:bg-[#202833]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {formTab === "settings" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as CareerPostFormState["status"],
                      })
                    }
                    className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white focus:outline-none focus:border-white/25"
                  >
                    <option value="PUBLISHED">Published (Visible live)</option>
                    <option value="DRAFT">Draft (Admin only)</option>
                    <option value="CLOSED">Closed (Applications blocked)</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                    Application Deadline
                  </label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white focus:outline-none focus:border-white/25 [color-scheme:dark]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) =>
                      setForm({ ...form, displayOrder: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white focus:outline-none focus:border-white/25"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 bg-[#0B0C0F] border border-white/[0.07] rounded-xl">
                <input
                  type="checkbox"
                  id="careerPostIsFeatured"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="w-4 h-4 rounded text-emerald-500 bg-[#111215] border-white/[0.07]"
                />
                <label
                  htmlFor="careerPostIsFeatured"
                  className="text-xs text-white font-medium cursor-pointer"
                >
                  Featured Opportunity (pinned near top of public listings)
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                  Custom URL Slug
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="frontend-developer-intern"
                  className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                  SEO Meta Title (Optional)
                </label>
                <input
                  type="text"
                  value={form.seoTitle}
                  onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                  placeholder="Defaults to '[Title] | Axivon Technologies Careers'"
                  className="w-full px-3 py-2 bg-[#0B0C0F] border border-white/[0.07] rounded-xl text-xs text-white placeholder:text-[#566171] focus:outline-none focus:border-white/25"
                />
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-white/[0.07] bg-[#0B0C0F] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[#A7B0BC] hover:text-white hover:bg-[#1B222B] transition-colors"
          >
            Cancel
          </button>
          <div className="flex items-center gap-2">
            {formTab !== "settings" && (
              <button
                type="button"
                onClick={() =>
                  setFormTab(formTab === "basics" ? "content" : "settings")
                }
                className="px-4 py-2 bg-[#1B222B] hover:bg-[#202833] text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                Next Step <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2 bg-[#F4F4F5] hover:bg-white text-[#09090B] disabled:opacity-50 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  {editingPost ? "Save Changes" : "Create Posting"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
