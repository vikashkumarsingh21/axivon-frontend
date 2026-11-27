"use client";

import { useState } from "react";
import Link from "next/link";
import { AnalyticsTabs } from "@/components/admin/AnalyticsTabs";
import {
  FileSpreadsheet,
  Download,
  Calendar,
  Filter,
  Users,
  Briefcase,
  CheckSquare,
  Zap,
  UserCheck,
  ShieldAlert,
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface ReportItem {
  id: string;
  title: string;
  category: "Sales" | "Delivery" | "Partners" | "Operations" | "System";
  description: string;
  reportType: string;
  icon: any;
  endpoint: string;
}

const REPORTS_CATALOGUE: ReportItem[] = [
  {
    id: "rep-leads",
    title: "Leads & Sales Intake Report",
    category: "Sales",
    description: "Export all inbound inquiries with client name, source, contact info, and qualification status.",
    reportType: "leads",
    icon: Users,
    endpoint: "/api/v1/analytics/export?reportType=leads",
  },
  {
    id: "rep-projects",
    title: "Client Projects Delivery Matrix",
    category: "Delivery",
    description: "Comprehensive status of client projects, budgets, final values, and active progress.",
    reportType: "projects",
    icon: Briefcase,
    endpoint: "/api/v1/analytics/export?reportType=projects",
  },
  {
    id: "rep-partners",
    title: "Business Partner Applications",
    category: "Partners",
    description: "Referral partner candidate submissions, verification status, and business domains.",
    reportType: "partners",
    icon: UserCheck,
    endpoint: "/api/v1/analytics/export?reportType=partners",
  },
  {
    id: "rep-tasks",
    title: "Workforce Tasks & Deadlines",
    category: "Operations",
    description: "Employee assigned tasks, progress status, priorities, and upcoming target dates.",
    reportType: "tasks",
    icon: CheckSquare,
    endpoint: "/api/v1/analytics/export?reportType=tasks",
  },
  {
    id: "rep-automations",
    title: "Platform Automation Audit Log",
    category: "System",
    description: "Step 8 event execution history, deduplication keys, outcomes, and failure forensic records.",
    reportType: "automations",
    icon: Zap,
    endpoint: "/api/v1/analytics/export?reportType=automations",
  },
];

export default function ReportsCentrePage() {
  const [selectedPreset, setSelectedPreset] = useState("last_30_days");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const filteredReports =
    selectedCategory === "ALL"
      ? REPORTS_CATALOGUE
      : REPORTS_CATALOGUE.filter((r) => r.category === selectedCategory);

  const handleDownload = (reportType: string) => {
    window.open(`/api/v1/analytics/export?reportType=${reportType}&preset=${selectedPreset}`, "_blank");
  };

  return (
    <div className="space-y-6 text-[#F4F4F5] min-h-[90vh] pb-24">
      <AnalyticsTabs />

      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-white/[0.07] pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-neutral-300" /> Reports Centre & Data Exports
            </h1>
          </div>
          <p className="text-neutral-400 text-sm mt-1">
            Generate and download sanitized, audit-logged CSV reports across business operations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/analytics"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#18191D] hover:bg-[#22242A] border border-white/[0.08] text-xs font-medium text-neutral-200 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-neutral-400" />
            Back to BI Dashboard
          </Link>
        </div>
      </div>

      {/* Global Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#111215] border border-white/[0.07]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-neutral-400 font-mono uppercase tracking-wider">Filter Category:</span>
          {["ALL", "Sales", "Delivery", "Partners", "Operations", "System"].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                selectedCategory === cat
                  ? "bg-white/[0.08] text-white border-white/[0.14]"
                  : "bg-[#18191D] text-neutral-400 hover:text-white border-white/[0.05]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-neutral-400" />
          <span className="text-xs text-neutral-400">Period:</span>
          <select
            value={selectedPreset}
            onChange={(e) => setSelectedPreset(e.target.value)}
            className="bg-[#18191D] border border-white/[0.08] text-xs text-neutral-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-white/20 cursor-pointer"
          >
            <option value="last_7_days" className="bg-[#111215]">Last 7 Days</option>
            <option value="last_30_days" className="bg-[#111215]">Last 30 Days</option>
            <option value="last_90_days" className="bg-[#111215]">Last 90 Days</option>
            <option value="this_month" className="bg-[#111215]">This Month</option>
            <option value="previous_month" className="bg-[#111215]">Previous Month</option>
            <option value="this_year" className="bg-[#111215]">This Year</option>
          </select>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredReports.map((report) => {
          const Icon = report.icon;
          return (
            <div
              key={report.id}
              className="bg-[#111215] border border-white/[0.07] hover:border-white/[0.14] rounded-xl p-5 flex flex-col justify-between space-y-4 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[#18191D] flex items-center justify-center border border-white/[0.07]">
                    <Icon className="w-4 h-4 text-neutral-300" />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/[0.05] text-neutral-400 border border-white/[0.08]">
                    {report.category}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-white">{report.title}</h3>
                  <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{report.description}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between">
                <span className="text-[11px] font-mono text-neutral-500">RFC 4180 CSV</span>
                <button
                  onClick={() => handleDownload(report.reportType)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F4F4F5] hover:bg-white text-[#09090B] rounded-lg text-xs font-medium transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Security & Audit Guidance Banner */}
      <div className="p-4 rounded-xl bg-[#111215] border border-white/[0.07] flex items-start gap-3 text-xs text-neutral-400">
        <ShieldAlert className="w-4 h-4 text-amber-400/90 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-medium text-white">Compliance & Formula Injection Guard</p>
          <p className="leading-relaxed">
            All generated reports automatically sanitize potentially dangerous spreadsheet formulas (cells starting
            with =, +, -, @ are escaped with leading apostrophes). Every download event is timestamped and recorded
            in the administrative audit log for traceability.
          </p>
        </div>
      </div>
    </div>
  );
}
