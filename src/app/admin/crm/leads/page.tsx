"use client";

import { getErrorMessage, parseApiResponse } from "@/lib/errors/client";
import { fetchCachedJson } from "@/lib/public-api-cache";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Plus, X, RefreshCw, AlertCircle, CheckCircle2, UserPlus, Filter, ChevronLeft, ChevronRight, Download, Trash2, Users } from "lucide-react";
import Link from "next/link";

interface Lead {
  id: string;
  leadCode: string;
  name: string;
  email: string;
  phone?: string | null;
  companyName?: string | null;
  serviceInterest?: string | null;
  industry?: string | null;
  source: string;
  status: string;
  qualificationStatus: string;
  isDuplicate: boolean;
  duplicateReason?: string | null;
  owner?: { id: string; name: string } | null;
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-white/[0.05] text-neutral-300 border-white/[0.08]",
  CONTACTED: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  QUALIFIED: "bg-green-500/10 text-green-400 border-green-500/20",
  UNQUALIFIED: "bg-gray-500/10 text-gray-400 border-gray-500/20",
  CONVERTED: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  NURTURE: "bg-orange-500/10 text-orange-400 border-orange-500/20",
};

function LeadsPageContent() {
  const searchParams = useSearchParams();
  const initialSource = searchParams?.get("source") || "";

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState(initialSource);
  const [serviceFilter, setServiceFilter] = useState("");
  const [industryFilter, setIndustryFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [sourceCounts, setSourceCounts] = useState({
    all: 0,
    website: 0,
    partner: 0,
    manual: 0,
  });

  useEffect(() => {
    const s = searchParams?.get("source");
    if (s) {
      setSourceFilter(s);
    }
  }, [searchParams]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Lead selection & deletion states
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const toggleSelectAll = () => {
    if (selectedLeadIds.length === leads.length && leads.length > 0) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(leads.map((l) => l.id));
    }
  };

  const toggleSelectLead = (id: string) => {
    setSelectedLeadIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleDeleteSingle = async () => {
    if (!leadToDelete) return;
    setDeleteLoading(true);
    setDeleteError("");
    try {
      const res = await fetch(`/api/v1/crm/leads/${leadToDelete.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(getErrorMessage(data) || "Failed to delete lead");
      }
      setFeedback({
        type: "success",
        message: `Lead ${leadToDelete.leadCode} (${leadToDelete.name}) was successfully deleted.`,
      });
      setSelectedLeadIds((prev) => prev.filter((id) => id !== leadToDelete.id));
      setLeadToDelete(null);
      fetchLeads();
    } catch (err: any) {
      setDeleteError(err.message || "Failed to delete lead");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeleteBulk = async () => {
    if (selectedLeadIds.length === 0) return;
    setDeleteLoading(true);
    setDeleteError("");
    try {
      const res = await fetch("/api/v1/crm/leads", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ leadIds: selectedLeadIds }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(getErrorMessage(data) || "Failed to delete leads");
      }
      setFeedback({
        type: "success",
        message: `Successfully deleted ${data.data?.deletedCount || selectedLeadIds.length} lead(s).`,
      });
      setSelectedLeadIds([]);
      setIsBulkDeleteOpen(false);
      fetchLeads();
    } catch (err: any) {
      setDeleteError(err.message || "Failed to delete leads");
    } finally {
      setDeleteLoading(false);
    }
  };

  const [brokers, setBrokers] = useState<Array<{ id: string; name: string; email: string }>>([]);
  const [addForm, setAddForm] = useState({
    name: "",
    email: "",
    phone: "",
    companyName: "",
    website: "",
    serviceInterest: "",
    message: "",
    source: "MANUAL_DIRECT",
    brokerProfileId: "",
  });

  useEffect(() => {
    if (!isAddOpen || brokers.length > 0) return;
    fetchCachedJson<any>("/api/v1/crm/brokers", {
      ttlMs: 120_000,
      credentials: "include",
    })
      .then((json) => {
        if (json?.data && Array.isArray(json.data)) {
          setBrokers(json.data);
        }
      })
      .catch(() => {});
  }, [isAddOpen, brokers.length]);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);
      if (sourceFilter) params.set("source", sourceFilter);
      if (serviceFilter) params.set("service", serviceFilter);
      if (industryFilter) params.set("industry", industryFilter);
      params.set("page", page.toString());
      params.set("limit", "15");

      const res = await fetch(`/api/v1/crm/leads?${params.toString()}`, { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setLeads(data.data || []);
        setTotalPages(data.meta?.pages || 1);
        setTotalRecords(data.meta?.total || 0);
        if (data.meta?.sourceCounts) {
          setSourceCounts(data.meta.sourceCounts);
        }
      }
    } catch (e: any) {
      setFeedback({ type: "error", message: "Failed to connect to server." });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sourceFilter, serviceFilter, industryFilter, page]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError("");
    try {
      const res = await fetch("/api/v1/crm/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(addForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(data) || "Failed to create lead.");

      setIsAddOpen(false);
      setFeedback({ type: "success", message: `Lead ${data.data.leadCode} created successfully.` });
      fetchLeads();
    } catch (err: any) {
      setFormError(err.message || "An unexpected error occurred.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleExportCsv = () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter) params.set("status", statusFilter);
    if (sourceFilter) params.set("source", sourceFilter);
    params.set("export", "csv");
    window.location.href = `/api/v1/crm/leads?${params.toString()}`;
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/[0.07] pb-6">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Lead Inbox</h1>
          <p className="text-neutral-400 mt-1 text-sm">
            Centralized lead tracking, qualification and pipeline intake ({totalRecords} leads)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchLeads()}
            title="Refresh Leads"
            className="p-2.5 rounded-xl border border-white/[0.08] bg-[#18191D] hover:bg-[#22242A] text-neutral-400 hover:text-white transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-white" : ""}`} />
          </button>
          <button
            onClick={handleExportCsv}
            title="Export to CSV"
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-white/[0.08] bg-[#18191D] hover:bg-[#22242A] text-neutral-200 hover:text-white text-sm font-medium transition-colors"
          >
            <Download className="w-4 h-4 text-neutral-400" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            onClick={() => {
              setAddForm({ name: "", email: "", phone: "", companyName: "", website: "", serviceInterest: "", message: "", source: "MANUAL_DIRECT", brokerProfileId: "" });
              setFormError("");
              setIsAddOpen(true);
            }}
            className="flex items-center gap-2 bg-[#F4F4F5] hover:bg-white text-[#09090B] px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Manual Lead
          </button>
        </div>
      </div>

      {/* 4 Clean Source Filter Tabs with Live Counts */}
      <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3 overflow-x-auto text-xs">
        {[
          { key: "", label: "All Leads", count: sourceCounts.all },
          { key: "WEBSITE_CONTACT", label: "Website Leads", count: sourceCounts.website },
          { key: "PARTNER", label: "Partner Leads", count: sourceCounts.partner },
          { key: "MANUAL", label: "Manual Leads", count: sourceCounts.manual },
        ].map((tab) => {
          const isSelected = sourceFilter === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => {
                setSourceFilter(tab.key);
                setPage(1);
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-medium whitespace-nowrap transition-colors border ${
                isSelected
                  ? "bg-white/[0.08] text-white border-white/[0.14]"
                  : "bg-[#18191D] border-white/[0.06] text-neutral-400 hover:text-white hover:bg-white/[0.04]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-medium ${
                  isSelected ? "bg-white/[0.12] text-white" : "bg-white/[0.05] text-neutral-400"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Quick Status Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {[
          { key: "", label: "All Leads" },
          { key: "NEW", label: "New" },
          { key: "CONTACTED", label: "Contacted" },
          { key: "QUALIFIED", label: "Qualified" },
          { key: "CONVERTED", label: "Converted" },
          { key: "NURTURE", label: "Nurture" },
          { key: "UNQUALIFIED", label: "Unqualified" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setStatusFilter(tab.key);
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors border ${
              statusFilter === tab.key
                ? "bg-[#F4F4F5] border-[#F4F4F5] text-[#09090B]"
                : "bg-[#111215] border-white/[0.07] text-neutral-400 hover:text-white hover:bg-white/[0.03]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-sm ${
            feedback.type === "success" ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-red-500/10 border-red-500/20 text-red-400"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-[#111111] border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-white/10 flex flex-col sm:flex-row items-center gap-4 justify-between">
          <div className="relative flex-1 w-full max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search leads by name, email, company, code..."
              className="w-full bg-[#1a1a1a] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-red-500/50"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="bg-[#1a1a1a] border border-white/10 text-gray-300 text-sm rounded-xl px-3 py-2 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="NEW">New</option>
              <option value="CONTACTED">Contacted</option>
              <option value="QUALIFIED">Qualified</option>
              <option value="UNQUALIFIED">Unqualified</option>
              <option value="CONVERTED">Converted</option>
            </select>

            <select
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setPage(1);
              }}
              className="bg-[#1a1a1a] border border-white/10 text-gray-300 text-sm rounded-xl px-3 py-2 focus:outline-none"
            >
              <option value="">All Sources</option>
              <option value="WEBSITE_FORM">Website Form</option>
              <option value="BROKER">Broker Referral</option>
              <option value="MANUAL_DIRECT">Manual / Direct</option>
              <option value="DEMO_SHOWCASE">Demo Showcase</option>
              <option value="CONSULTATION">Consultation</option>
            </select>

            <select
              value={serviceFilter}
              onChange={(e) => {
                setServiceFilter(e.target.value);
                setPage(1);
              }}
              className="bg-[#1a1a1a] border border-white/10 text-gray-300 text-sm rounded-xl px-3 py-2 focus:outline-none"
            >
              <option value="">All Services</option>
              <option value="Web Development">Web Development</option>
              <option value="Mobile App Development">Mobile App Development</option>
              <option value="AI Solutions">AI Solutions</option>
              <option value="Cloud Solutions">Cloud Solutions</option>
              <option value="SEO Services">SEO Services</option>
              <option value="Digital Marketing">Digital Marketing</option>
              <option value="UI/UX Design">UI/UX Design</option>
              <option value="Custom Software">Custom Software</option>
              <option value="Automation">Workflow Automation</option>
              <option value="Robotics">Robotics & IoT</option>
            </select>

            <select
              value={industryFilter}
              onChange={(e) => {
                setIndustryFilter(e.target.value);
                setPage(1);
              }}
              className="bg-[#1a1a1a] border border-white/10 text-gray-300 text-sm rounded-xl px-3 py-2 focus:outline-none"
            >
              <option value="">All Industries</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Real Estate">Real Estate</option>
              <option value="E-Commerce">E-Commerce</option>
              <option value="Education">Education</option>
              <option value="Fitness">Fitness & Wellness</option>
              <option value="Restaurants">Restaurants & Food</option>
              <option value="Corporate">Corporate & B2B</option>
              <option value="SaaS">SaaS & Software</option>
            </select>
          </div>
        </div>

        {/* Bulk Action Bar */}
        {selectedLeadIds.length > 0 && (
          <div className="p-3 bg-red-500/10 border-b border-red-500/20 flex items-center justify-between text-xs text-red-300 px-5">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white">{selectedLeadIds.length} lead(s) selected</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedLeadIds([])}
                className="px-3 py-1.5 rounded-lg border border-white/10 text-gray-300 hover:text-white transition-colors"
              >
                Deselect All
              </button>
              <button
                onClick={() => {
                  setIsBulkDeleteOpen(true);
                  setDeleteError("");
                }}
                className="px-3 py-1.5 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#09090B] font-medium inline-flex items-center gap-1.5  transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Selected ({selectedLeadIds.length})</span>
              </button>
            </div>
          </div>
        )}

        {/* Lead Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-400">
            <thead className="bg-[#18181b] text-gray-300 text-xs uppercase font-semibold border-b border-white/10">
              <tr>
                <th className="px-4 py-3.5 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={leads.length > 0 && selectedLeadIds.length === leads.length}
                    onChange={toggleSelectAll}
                    className="rounded border-white/20 bg-white/5 text-red-600 focus:ring-0 focus:outline-none cursor-pointer"
                  />
                </th>
                <th className="px-5 py-3.5">Lead Code</th>
                <th className="px-5 py-3.5">Contact Name</th>
                <th className="px-5 py-3.5">Company / Service</th>
                <th className="px-5 py-3.5">Source</th>
                <th className="px-5 py-3.5">Owner</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-red-500" /> Loading leads...
                    </div>
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-500">
                    No leads found matching your criteria.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-4 w-10 text-center">
                      <input
                        type="checkbox"
                        checked={selectedLeadIds.includes(lead.id)}
                        onChange={() => toggleSelectLead(lead.id)}
                        className="rounded border-white/20 bg-white/5 text-red-600 focus:ring-0 focus:outline-none cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-neutral-200">
                      <Link href={`/admin/crm/leads/${lead.id}`} className="hover:underline font-medium text-white">
                        {lead.leadCode}
                      </Link>
                      {lead.isDuplicate && (
                        <span className="block mt-0.5 text-[10px] text-amber-400 font-sans" title={lead.duplicateReason || ""}>
                          ⚠️ Possible Duplicate
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <Link href={`/admin/crm/leads/${lead.id}`} className="font-medium text-white hover:text-neutral-300 transition-colors">
                        {lead.name}
                      </Link>
                      <div className="text-xs text-gray-500">{lead.email}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-white text-sm">{lead.companyName || "—"}</div>
                      <div className="text-xs text-gray-500 flex items-center gap-1.5 flex-wrap mt-0.5">
                        <span>{lead.serviceInterest || "General Inquiry"}</span>
                        {lead.industry && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-gray-400">
                            {lead.industry}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-300">
                      <span className="bg-white/5 px-2 py-1 rounded-md border border-white/5">
                        {lead.source}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-300">
                      {lead.owner ? lead.owner.name : <span className="text-gray-600">Unassigned</span>}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[lead.status] || ""}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2 justify-end">
                        <Link
                          href={`/admin/crm/leads/${lead.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/10 bg-[#1a1a1a] hover:bg-white/10 text-xs font-medium text-white transition-colors"
                        >
                          View Detail →
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setLeadToDelete(lead);
                            setDeleteError("");
                          }}
                          title="Delete Lead"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 text-xs font-medium transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-white/10 flex items-center justify-between text-xs text-gray-400 bg-[#18181b]">
            <div>
              Page <span className="font-semibold text-white">{page}</span> of{" "}
              <span className="font-semibold text-white">{totalPages}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-white/10 bg-[#1a1a1a] hover:bg-white/10 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-white/10 bg-[#1a1a1a] hover:bg-white/10 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Lead Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#141414] border border-white/10 rounded-2xl w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 sticky top-0 bg-[#141414] z-10">
              <h2 className="text-lg font-bold text-white">Create New Lead</h2>
              <button onClick={() => setIsAddOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="m-6 mb-0 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Contact Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={addForm.name}
                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                    placeholder="e.g. Vikram Verma"
                    className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={addForm.email}
                    onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                    placeholder="e.g. vikram@techcorp.in"
                    className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={addForm.phone}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                    placeholder="+91 9876543210"
                    className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Company Name</label>
                  <input
                    type="text"
                    value={addForm.companyName}
                    onChange={(e) => setAddForm({ ...addForm, companyName: e.target.value })}
                    placeholder="TechCorp Pvt Ltd"
                    className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Service Interest</label>
                  <input
                    type="text"
                    value={addForm.serviceInterest}
                    onChange={(e) => setAddForm({ ...addForm, serviceInterest: e.target.value })}
                    placeholder="Custom Software Development"
                    className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Lead Source</label>
                  <select
                    value={addForm.source}
                    onChange={(e) => setAddForm({ ...addForm, source: e.target.value })}
                    className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none"
                  >
                    <option value="MANUAL_DIRECT">Manual / Direct</option>
                    <option value="BROKER">Broker Referral</option>
                    <option value="WEBSITE_FORM">Website Form</option>
                  </select>
                </div>
              </div>

              {addForm.source === "BROKER" && (
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Assign Broker</label>
                  <select
                    value={addForm.brokerProfileId}
                    onChange={(e) => setAddForm({ ...addForm, brokerProfileId: e.target.value })}
                    className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none"
                  >
                    <option value="">Select Broker...</option>
                    {brokers.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2 bg-[#F4F4F5] hover:bg-white text-[#09090B] rounded-xl text-sm font-medium transition-colors"
                >
                  {formLoading ? "Saving..." : "Create Lead"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Single Lead Delete Confirmation Modal */}
      {leadToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[#141414] border border-white/10 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Delete Lead</h2>
                  <p className="text-xs text-gray-400">Confirmation required</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!deleteLoading) setLeadToDelete(null);
                }}
                className="text-gray-500 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Lead Code:</span>
                <span className="font-mono font-semibold text-red-400">{leadToDelete.leadCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Contact:</span>
                <span className="text-white font-medium">{leadToDelete.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Email:</span>
                <span className="text-gray-300">{leadToDelete.email}</span>
              </div>
              {leadToDelete.companyName && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Company:</span>
                  <span className="text-gray-300">{leadToDelete.companyName}</span>
                </div>
              )}
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">
              Are you sure you want to delete this lead? All associated notes, activities, and follow-ups will be permanently removed. This action cannot be undone.
            </p>

            {deleteError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => setLeadToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs text-gray-300 hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteLoading}
                onClick={handleDeleteSingle}
                className="px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 disabled:opacity-50 text-red-400 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                {deleteLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" /> Yes, Delete Lead
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {isBulkDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[#141414] border border-white/10 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Delete {selectedLeadIds.length} Selected Leads</h2>
                  <p className="text-xs text-gray-400">Bulk delete confirmation</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!deleteLoading) setIsBulkDeleteOpen(false);
                }}
                className="text-gray-500 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">
              Are you sure you want to delete <span className="text-white font-semibold">{selectedLeadIds.length} selected lead(s)</span>? This will permanently remove them along with their activities and follow-ups. This action cannot be undone.
            </p>

            {deleteError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => setIsBulkDeleteOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-gray-300 hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteLoading}
                onClick={handleDeleteBulk}
                className="px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 disabled:opacity-50 text-red-400 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                {deleteLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Deleting {selectedLeadIds.length} Leads...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" /> Yes, Delete Selected Leads
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LeadsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading leads...</div>}>
      <LeadsPageContent />
    </Suspense>
  );
}
