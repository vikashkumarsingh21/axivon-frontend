"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  RefreshCw,
  Building2,
  Mail,
  Phone,
  Calendar,
  Filter,
  ArrowRight,
  ExternalLink,
  Briefcase,
  Users,
  Globe,
  UserCheck,
  Handshake,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  X,
  FileSpreadsheet,
} from "lucide-react";
import {
  ClientSourceBadge,
  ClientStatusBadge,
  ProjectStatusBadge,
  ServiceTypeBadge,
} from "@/components/admin/clients/Badges";
import {
  CLIENT_SOURCE_LABELS,
  CLIENT_STATUS_LABELS,
  SERVICE_TYPE_LABELS,
} from "@/lib/clients/client-service";
import { ClientSource, ClientStatus, ServiceType } from "@/types/client-enums";
import { getClientApiUrl } from "@/lib/public-api-cache";
import { getErrorMessage } from "@/lib/errors/client";

interface ClientRecord {
  id: string;
  fullName: string;
  companyName?: string | null;
  email: string;
  phone: string;
  source: ClientSource;
  status: ClientStatus;
  address?: string | null;
  gstNumber?: string | null;
  createdAt: string;
  createdByUser?: {
    id: string;
    name: string;
    email: string;
  } | null;
  projects: Array<{
    id: string;
    title: string;
    serviceType: ServiceType;
    status: string;
    quotedAmount: number;
    currency: string;
    createdAt: string;
  }>;
  _count: {
    projects: number;
    notes: number;
    activityLogs: number;
  };
}

export default function ClientsPage() {
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [serviceFilter, setServiceFilter] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [sourceCounts, setSourceCounts] = useState({
    all: 0,
    direct: 0,
    partner: 0,
  });

  const fetchClients = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (sourceFilter) params.set("source", sourceFilter);
      if (statusFilter) params.set("status", statusFilter);
      if (serviceFilter) params.set("serviceType", serviceFilter);
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);
      params.set("page", page.toString());
      params.set("limit", "15");

      const res = await fetch(getClientApiUrl(`/api/v1/admin/clients?${params.toString()}`), {
        credentials: "include",
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setClients(Array.isArray(json.data) ? json.data : []);
        setTotalPages(json.pagination?.totalPages || 1);
        setTotalRecords(json.pagination?.total ?? (Array.isArray(json.data) ? json.data.length : 0));
        if (json.pagination?.sourceCounts) {
          setSourceCounts(json.pagination.sourceCounts);
        }
      } else {
        setErrorMsg(getErrorMessage(json) || "Failed to load client directory.");
      }
    } catch (err) {
      console.error("Failed to load clients:", err);
      setErrorMsg(getErrorMessage(err) || "Failed to load client directory.");
    } finally {
      setLoading(false);
    }
  }, [search, sourceFilter, statusFilter, serviceFilter, dateFrom, dateTo, page]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const clearAllFilters = () => {
    setSearch("");
    setSourceFilter("");
    setStatusFilter("");
    setServiceFilter("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(sourceFilter) ||
    Boolean(statusFilter) ||
    Boolean(serviceFilter) ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  // Quick stats computed from current records or counts
  const websiteCount = clients.filter((c) => c.source === "WEBSITE_FORM").length;
  const manualCount = clients.filter((c) => c.source === "MANUAL_ADMIN").length;
  const partnerCount = clients.filter((c) => c.source === "PARTNER_REFERRAL").length;

  return (
    <div className="space-y-6 pb-24">
      {/* ─── Top Header Banner ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.07]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Client &amp; Project Management
            </h1>
            <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-md bg-white/[0.06] text-neutral-300 border border-white/[0.1]">
              Unified Intake
            </span>
          </div>
          <p className="text-sm text-neutral-400 mt-1">
            Centralized directory for public web inquiries, manual admin additions, and partner leads ({totalRecords} registered clients).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchClients}
            disabled={loading}
            title="Refresh List"
            className="p-2.5 rounded-xl border border-white/[0.08] bg-[#18191D] text-neutral-400 hover:text-white transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-white" : ""}`} />
          </button>

          <Link
            href="/admin/clients/new"
            className="inline-flex items-center gap-2 bg-[#F4F4F5] hover:bg-white text-[#09090B] px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Client</span>
          </Link>
        </div>
      </div>

      {/* ─── 3 Source Filter Tabs ─── */}
      <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3 overflow-x-auto text-xs">
        {[
          { key: "", label: "All Clients", count: sourceCounts.all || totalRecords },
          { key: "DIRECT", label: "Direct Clients", count: sourceCounts.direct },
          { key: "PARTNER", label: "Partner Clients", count: sourceCounts.partner },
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
                  : "bg-[#18191D] border-white/[0.06] text-neutral-400 hover:text-white"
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

      {/* ─── Summary Counter Cards ─── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#111215] border border-white/[0.07] p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs font-mono text-neutral-400">Total Clients</p>
            <p className="text-2xl font-semibold text-white mt-1 tabular-nums">{totalRecords}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#18191D] border border-white/[0.07] flex items-center justify-center text-neutral-300">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#111215] border border-white/[0.07] p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs font-mono text-neutral-400">Website Inquiries</p>
            <p className="text-2xl font-semibold text-neutral-200 mt-1 tabular-nums">
              {sourceFilter === "WEBSITE_FORM" ? totalRecords : websiteCount}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#18191D] border border-white/[0.07] flex items-center justify-center text-neutral-400">
            <Globe className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#111215] border border-white/[0.07] p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs font-mono text-neutral-400">Manual Admin Intakes</p>
            <p className="text-2xl font-semibold text-neutral-200 mt-1 tabular-nums">
              {sourceFilter === "MANUAL_ADMIN" ? totalRecords : manualCount}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#18191D] border border-white/[0.07] flex items-center justify-center text-neutral-400">
            <UserCheck className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#111215] border border-white/[0.07] p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs font-mono text-neutral-400">Partner Referrals</p>
            <p className="text-2xl font-semibold text-amber-400/90 mt-1 tabular-nums">
              {sourceFilter === "PARTNER_REFERRAL" ? totalRecords : partnerCount}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#18191D] border border-white/[0.07] flex items-center justify-center text-neutral-400">
            <Handshake className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* ─── Filter Section ─── */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl border border-red-500/25 bg-red-500/10 text-xs text-red-300 flex items-center justify-between gap-3">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={fetchClients}
            className="px-2.5 py-1 rounded bg-red-500/20 hover:bg-red-500/30 text-red-200 font-medium shrink-0"
          >
            Retry
          </button>
        </div>
      )}
      <div className="bg-[#111215] border border-white/[0.07] p-4 rounded-xl space-y-4">
        {/* Search & Top Row Filters */}
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, email, phone, or company..."
              className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20 transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Service Dropdown Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={serviceFilter}
              onChange={(e) => {
                setServiceFilter(e.target.value);
                setPage(1);
              }}
              className="bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2.5 text-xs text-neutral-300 focus:outline-none cursor-pointer"
            >
              <option value="">All Services</option>
              {Object.entries(SERVICE_TYPE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>

            {/* Date Range Inputs */}
            <div className="flex items-center gap-1.5 bg-[#18191D] border border-white/[0.08] rounded-xl px-2.5 py-1">
              <Calendar className="w-3.5 h-3.5 text-neutral-400" />
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent text-xs text-white focus:outline-none"
                title="Date From"
              />
              <span className="text-xs text-neutral-500">to</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent text-xs text-white focus:outline-none"
                title="Date To"
              />
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-neutral-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Chips: Source + Status */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-white/[0.07]">
          {/* Source Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="text-xs font-mono text-neutral-400 mr-1 shrink-0">Source:</span>
            {[
              { id: "", label: "All Sources" },
              { id: "WEBSITE_FORM", label: "Website Form", icon: Globe },
              { id: "MANUAL_ADMIN", label: "Manual Admin", icon: UserCheck },
              { id: "PARTNER_REFERRAL", label: "Partner Referral", icon: Handshake },
            ].map((chip) => {
              const Icon = chip.icon;
              const active = sourceFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  onClick={() => {
                    setSourceFilter(chip.id);
                    setPage(1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                    active
                      ? "bg-white/[0.08] text-white border border-white/[0.14]"
                      : "bg-[#18191D] text-neutral-400 hover:text-white border border-white/[0.06]"
                  }`}
                >
                  {Icon && <Icon className="w-3 h-3" />}
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>

          {/* Status Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="text-xs font-mono text-neutral-400 mr-1 shrink-0">Status:</span>
            {[
              { id: "", label: "All" },
              { id: "NEW", label: "New" },
              { id: "CONTACTED", label: "Contacted" },
              { id: "QUALIFIED", label: "Qualified" },
              { id: "ACTIVE", label: "Active" },
              { id: "INACTIVE", label: "Inactive" },
            ].map((chip) => {
              const active = statusFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  onClick={() => {
                    setStatusFilter(chip.id);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                    active
                      ? "bg-white/[0.08] text-white border border-white/[0.14]"
                      : "bg-[#18191D] text-neutral-400 hover:text-white border border-white/[0.06]"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─── Unified Client Table ─── */}
      <div className="bg-[#111215] border border-white/[0.07] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#18191D] border-b border-white/[0.07] text-[11px] font-mono text-white uppercase tracking-wider">
                <th className="py-3.5 px-4">Client / Company</th>
                <th className="py-3.5 px-4">Source</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Linked Projects</th>
                <th className="py-3.5 px-4">Intake Date</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-500">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <RefreshCw className="w-6 h-6 animate-spin text-neutral-400" />
                      <p className="text-sm">Loading client directory...</p>
                    </div>
                  </td>
                </tr>
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <div className="max-w-md mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mx-auto text-neutral-400">
                        <Users className="w-6 h-6" />
                      </div>
                      <h3 className="text-base font-medium text-white">No clients found</h3>
                      <p className="text-xs text-neutral-400">
                        {hasActiveFilters
                          ? "No client records match your current filter settings. Try resetting filters."
                          : "No client intake entries recorded yet. Add your first client manually or submit a contact inquiry on the website."}
                      </p>
                      {hasActiveFilters ? (
                        <button
                          onClick={clearAllFilters}
                          className="px-4 py-2 rounded-lg bg-[#18191D] text-xs text-white hover:bg-[#22242A] border border-white/[0.08] transition-colors"
                        >
                          Clear Filters
                        </button>
                      ) : (
                        <Link
                          href="/admin/clients/new"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F4F4F5] hover:bg-white text-xs text-[#09090B] font-medium transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add New Client</span>
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                clients.map((client) => {
                  const clientProjects = Array.isArray(client.projects) ? client.projects : [];
                  const latestProject = clientProjects[0];
                  const projectCount = client._count?.projects ?? clientProjects.length ?? 0;
                  return (
                    <tr
                      key={client.id}
                      className="hover:bg-white/[0.02] transition-colors group"
                    >
                      {/* Name & Company */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#18191D] border border-white/[0.07] flex items-center justify-center text-xs font-semibold text-neutral-300 shrink-0 mt-0.5">
                            {(client.fullName || "C").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <Link
                              href={`/admin/clients/${client.id}`}
                              className="font-medium text-white hover:text-neutral-300 transition-colors"
                            >
                              {client.fullName || "Unnamed Client"}
                            </Link>
                            {client.companyName ? (
                              <p className="text-xs text-neutral-400 flex items-center gap-1 mt-0.5">
                                <Building2 className="w-3 h-3 shrink-0" />
                                <span>{client.companyName}</span>
                              </p>
                            ) : (
                              <p className="text-xs text-neutral-500 italic mt-0.5">Independent client</p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Source Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <ClientSourceBadge source={client.source} />
                      </td>

                      {/* Contact */}
                      <td className="py-3.5 px-4 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-neutral-300">
                            <Mail className="w-3 h-3 text-neutral-500 shrink-0" />
                            <a
                              href={`mailto:${client.email}`}
                              className="hover:underline hover:text-white truncate max-w-[180px]"
                            >
                              {client.email}
                            </a>
                          </div>
                          <div className="flex items-center gap-1.5 text-neutral-400">
                            <Phone className="w-3 h-3 text-neutral-500 shrink-0" />
                            <a
                              href={`tel:${client.phone}`}
                              className="hover:underline hover:text-white"
                            >
                              {client.phone}
                            </a>
                          </div>
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <ClientStatusBadge status={client.status} />
                      </td>

                      {/* Projects info */}
                      <td className="py-3.5 px-4">
                        {projectCount > 0 ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-medium text-white truncate max-w-[200px]" title={latestProject?.title}>
                                {latestProject?.title || `${projectCount} linked project${projectCount > 1 ? "s" : ""}`}
                              </span>
                              {projectCount > 1 && (
                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.05] text-neutral-400 border border-white/[0.08] tabular-nums">
                                  +{projectCount - 1} more
                                </span>
                              )}
                            </div>
                            {latestProject && (
                              <div className="flex items-center gap-1.5">
                                <ServiceTypeBadge serviceType={latestProject.serviceType} />
                                <ProjectStatusBadge status={latestProject.status} />
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-neutral-500 italic">No projects linked</span>
                        )}
                      </td>

                      {/* Created At */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-neutral-400">
                        <p className="text-neutral-300 font-mono tabular-nums">
                          {client.createdAt
                            ? new Date(client.createdAt).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "—"}
                        </p>
                        <p className="text-[10px] text-neutral-500 font-mono tabular-nums">
                          {client.createdAt
                            ? new Date(client.createdAt).toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : ""}
                        </p>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/clients/${client.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#18191D] hover:bg-[#22242A] text-xs font-medium text-white border border-white/[0.08] transition-colors"
                        >
                          <span>Manage</span>
                          <ArrowRight className="w-3 h-3 text-neutral-400" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ─── Pagination Footer ─── */}
        {!loading && clients.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-[#111215] border-t border-white/[0.07] text-xs text-neutral-400">
            <p>
              Showing <span className="text-white font-medium tabular-nums">{clients.length}</span> of{" "}
              <span className="text-white font-medium tabular-nums">{totalRecords}</span> clients
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#18191D] border border-white/[0.08] text-neutral-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <span className="px-2 font-mono text-neutral-400 tabular-nums">
                {page} / {totalPages}
              </span>

              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#18191D] border border-white/[0.08] text-neutral-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
