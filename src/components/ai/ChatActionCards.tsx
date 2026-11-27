"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  FileText,
  DollarSign,
  Briefcase,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Users,
  CalendarCheck,
  CreditCard,
  Award,
  ListTodo,
  ShieldCheck,
  Search,
} from "lucide-react";
import { AIActionCard } from "@/lib/ai/types";

interface ChatActionCardsProps {
  cards?: AIActionCard[];
}

export function ChatActionCards({ cards }: ChatActionCardsProps) {
  if (!cards || cards.length === 0) return null;

  return (
    <div className="mt-3 flex flex-col gap-2.5 w-full">
      {cards.map((card, idx) => (
        <ActionCardItem key={`${card.type}-${idx}`} card={card} />
      ))}
    </div>
  );
}

function ActionCardItem({ card }: { card: AIActionCard }) {
  switch (card.type) {
    case "LEAD_CAPTURED":
      return <LeadCapturedCard card={card} />;
    case "ATTENDANCE_MARKED":
      return <AttendanceMarkedCard card={card} />;
    case "DOCUMENT_LIST":
      return <DocumentListCard card={card} />;
    case "COMPANY_PULSE":
      return <CompanyPulseCard card={card} />;
    case "TICKET_CREATED":
      return <TicketCreatedCard card={card} />;
    case "WORK_REPORT_SUBMITTED":
      return <WorkReportSubmittedCard card={card} />;
    case "PROJECT_LIST":
      return <ProjectListCard card={card} />;
    case "TASK_LIST":
      return <TaskListCard card={card} />;
    case "CERTIFICATE_LIST":
      return <CertificateListCard card={card} />;
    case "CRM_SEARCH_RESULTS":
      return <CrmSearchResultsCard card={card} />;
    default:
      return null;
  }
}

// -----------------------------------------------------------------------------
// 1. LEAD CAPTURED CARD
// -----------------------------------------------------------------------------
function LeadCapturedCard({ card }: { card: any }) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    if (card.leadCode) {
      navigator.clipboard.writeText(card.leadCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="rounded-xl border border-[#262D37] bg-[#14181F] p-3.5 shadow-sm text-left">
      <div className="flex items-center justify-between gap-2 border-b border-[#262D37] pb-2.5 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#10B981]/15 text-[#10B981]">
            <CheckCircle2 className="h-3.5 w-3.5" />
          </span>
          <span className="text-xs font-semibold text-[#F3F5F7] tracking-tight">
            Consultation Inquiry Registered
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/10 px-2 py-0.5 text-[10px] font-medium text-[#10B981] border border-[#10B981]/20">
          <Check className="h-2.5 w-2.5" /> Confirmation Sent
        </span>
      </div>

      <div className="space-y-1.5 text-xs text-[#A7B0BC]">
        {card.leadCode && (
          <div className="flex items-center justify-between bg-[#1B212A] rounded-lg px-2.5 py-1.5 border border-[#2B3441]">
            <span className="text-[11px] font-mono text-[#7D8795]">Reference Code:</span>
            <div className="flex items-center gap-1.5">
              <code className="font-mono text-[11px] font-semibold text-[#10B981]">{card.leadCode}</code>
              <button
                type="button"
                onClick={handleCopyCode}
                className="text-[#7D8795] hover:text-white transition-colors"
                title="Copy reference code"
                aria-label="Copy reference code"
              >
                {copied ? <Check className="h-3 w-3 text-[#10B981]" /> : <Copy className="h-3 w-3" />}
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
          <div>
            <span className="text-[#7D8795]">Contact:</span>
            <p className="font-medium text-[#F3F5F7] truncate">{card.name || "Client"}</p>
          </div>
          <div>
            <span className="text-[#7D8795]">Project Scope:</span>
            <p className="font-medium text-[#F3F5F7] truncate">{card.projectType || "Custom Software"}</p>
          </div>
        </div>

        <p className="pt-2 text-[11px] leading-relaxed text-[#7D8795] border-t border-[#262D37]/60">
          Our senior solutions team will review your requirements and reach out within 24 hours.
        </p>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 2. ATTENDANCE MARKED CARD
// -----------------------------------------------------------------------------
function AttendanceMarkedCard({ card }: { card: any }) {
  const isCheckIn = card.isCheckIn || card.status === "CHECKED_IN";
  const isAlreadyDone = card.status === "ALREADY_COMPLETED";

  return (
    <div className="rounded-xl border border-[#262D37] bg-[#14181F] p-3.5 shadow-sm text-left">
      <div className="flex items-center justify-between gap-2 border-b border-[#262D37] pb-2 mb-2">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-lg ${
              isAlreadyDone
                ? "bg-[#6D28D9]/15 text-[#A78BFA]"
                : isCheckIn
                ? "bg-[#10B981]/15 text-[#10B981]"
                : "bg-blue-500/15 text-blue-400"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
          </span>
          <span className="text-xs font-semibold text-[#F3F5F7]">
            {isAlreadyDone
              ? "Attendance Completed"
              : isCheckIn
              ? "Check-In Recorded"
              : "Check-Out Recorded"}
          </span>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-semibold ${
            isAlreadyDone
              ? "bg-[#6D28D9]/10 text-[#C4B5FD] border border-[#6D28D9]/30"
              : isCheckIn
              ? "bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/30"
              : "bg-blue-500/10 text-blue-400 border border-blue-500/30"
          }`}
        >
          {card.time || "Today"}
        </span>
      </div>

      <div className="text-xs text-[#A7B0BC] space-y-1">
        {card.grossMinutes && (
          <p className="text-[11px] text-[#7D8795]">
            Shift Duration:{" "}
            <span className="font-semibold text-[#F3F5F7]">
              {Math.floor(card.grossMinutes / 60)}h {card.grossMinutes % 60}m
            </span>
          </p>
        )}
        <div className="pt-2 flex justify-end">
          <Link
            href="/employee/attendance"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#10B981] hover:underline"
          >
            Open Attendance Log <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 3. DOCUMENT LIST CARD
// -----------------------------------------------------------------------------
function DocumentListCard({ card }: { card: any }) {
  const contracts = card.contracts || [];
  const invoices = card.invoices || [];
  const payments = card.paymentRequests || [];

  return (
    <div className="rounded-xl border border-[#262D37] bg-[#14181F] p-3.5 shadow-sm text-left">
      <div className="flex items-center gap-2 border-b border-[#262D37] pb-2 mb-2.5">
        <FileText className="h-4 w-4 text-[#6D28D9]" />
        <span className="text-xs font-semibold text-[#F3F5F7]">Your Commercial Documents</span>
      </div>

      <div className="space-y-2 text-xs">
        {contracts.length > 0 && (
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-[#7D8795] uppercase">Contracts</span>
            {contracts.map((c: any) => (
              <div
                key={c.id}
                className="flex items-center justify-between bg-[#1B212A] rounded-lg p-2 border border-[#2B3441]"
              >
                <div className="truncate pr-2">
                  <p className="font-medium text-[#F3F5F7] truncate">{c.title || c.code}</p>
                  <span className="text-[10px] text-[#7D8795]">{c.status}</span>
                </div>
                {c.downloadUrl && (
                  <a
                    href={c.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-xs font-medium text-[#10B981] hover:underline inline-flex items-center gap-0.5"
                  >
                    PDF <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        {payments.length > 0 && (
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-[#7D8795] uppercase">Checkout Links</span>
            {payments.map((p: any) => (
              <div
                key={p.id}
                className="flex items-center justify-between bg-[#1B212A] rounded-lg p-2 border border-[#2B3441]"
              >
                <div className="truncate pr-2">
                  <p className="font-medium text-[#F3F5F7] truncate">{p.label}</p>
                  <span className="text-[10px] text-[#10B981] font-mono">
                    ₹{Number(p.amount).toLocaleString("en-IN")}
                  </span>
                </div>
                {p.checkoutUrl && (
                  <Link
                    href={p.checkoutUrl}
                    className="shrink-0 rounded bg-[#6D28D9] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#5B21B6] transition-colors"
                  >
                    Pay Now
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}

        {contracts.length === 0 && payments.length === 0 && invoices.length === 0 && (
          <p className="text-[11px] text-[#7D8795]">No pending invoices or active contracts found.</p>
        )}
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 4. COMPANY PULSE CARD (EXECUTIVE LEADERSHIP 2x2 KPI GRID)
// -----------------------------------------------------------------------------
function CompanyPulseCard({ card }: { card: any }) {
  return (
    <div className="rounded-xl border border-[#262D37] bg-[#14181F] p-3.5 shadow-sm text-left">
      <div className="flex items-center justify-between border-b border-[#262D37] pb-2 mb-2.5">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="h-3.5 w-3.5 text-[#10B981]" />
          <span className="text-xs font-semibold text-[#F3F5F7]">Executive Pulse — Today</span>
        </div>
        <span className="text-[10px] font-mono text-[#7D8795]">{card.date || "Today"}</span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-left">
        <Link
          href="/admin/crm/leads"
          className="rounded-lg bg-[#1B212A] p-2.5 border border-[#2B3441] hover:border-[#10B981]/50 transition-colors group"
        >
          <div className="flex items-center justify-between text-[#7D8795] mb-1">
            <span className="text-[10px] uppercase font-mono">Inbound Leads</span>
            <Users className="h-3 w-3 group-hover:text-[#10B981]" />
          </div>
          <span className="text-base font-bold text-[#F3F5F7]">{card.todayLeadsCount ?? 0}</span>
        </Link>

        <Link
          href="/admin/attendance"
          className="rounded-lg bg-[#1B212A] p-2.5 border border-[#2B3441] hover:border-[#10B981]/50 transition-colors group"
        >
          <div className="flex items-center justify-between text-[#7D8795] mb-1">
            <span className="text-[10px] uppercase font-mono">Present Staff</span>
            <CalendarCheck className="h-3 w-3 group-hover:text-[#10B981]" />
          </div>
          <span className="text-base font-bold text-[#10B981]">{card.employeesPresentToday ?? 0}</span>
        </Link>

        <Link
          href="/admin/work-reports"
          className="rounded-lg bg-[#1B212A] p-2.5 border border-[#2B3441] hover:border-[#6D28D9]/50 transition-colors group"
        >
          <div className="flex items-center justify-between text-[#7D8795] mb-1">
            <span className="text-[10px] uppercase font-mono">Pending Reports</span>
            <FileText className="h-3 w-3 group-hover:text-[#A78BFA]" />
          </div>
          <span className="text-base font-bold text-[#F3F5F7]">{card.pendingReportsCount ?? 0}</span>
        </Link>

        <Link
          href="/admin/crm/payments"
          className="rounded-lg bg-[#1B212A] p-2.5 border border-[#2B3441] hover:border-[#D6B779]/50 transition-colors group"
        >
          <div className="flex items-center justify-between text-[#7D8795] mb-1">
            <span className="text-[10px] uppercase font-mono">Pending Payments</span>
            <CreditCard className="h-3 w-3 group-hover:text-[#D6B779]" />
          </div>
          <span className="text-base font-bold text-[#F3F5F7]">{card.pendingPaymentRequestsCount ?? 0}</span>
        </Link>
      </div>

      <div className="mt-2.5 pt-2 border-t border-[#262D37] flex justify-end">
        <Link
          href="/admin/reports"
          className="text-[11px] font-medium text-[#10B981] hover:underline inline-flex items-center gap-1"
        >
          Open BI Dashboard <ChevronRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 5. TICKET CREATED CARD
// -----------------------------------------------------------------------------
function TicketCreatedCard({ card }: { card: any }) {
  return (
    <div className="rounded-xl border border-[#262D37] bg-[#14181F] p-3.5 shadow-sm text-left">
      <div className="flex items-center justify-between border-b border-[#262D37] pb-2 mb-2">
        <div className="flex items-center gap-1.5">
          <AlertCircle className="h-4 w-4 text-[#D6B779]" />
          <span className="text-xs font-semibold text-[#F3F5F7]">Support Ticket Created</span>
        </div>
        <span className="rounded bg-yellow-500/10 border border-yellow-500/30 px-2 py-0.5 text-[10px] font-mono text-yellow-400">
          {card.severity || "MEDIUM"}
        </span>
      </div>

      <div className="space-y-1 text-xs text-[#A7B0BC]">
        <p className="font-medium text-[#F3F5F7]">{card.title}</p>
        {card.projectTitle && (
          <p className="text-[11px] text-[#7D8795]">Project: {card.projectTitle}</p>
        )}
        <div className="pt-2 flex justify-end">
          <Link
            href="/client/support"
            className="text-[11px] font-medium text-[#10B981] hover:underline inline-flex items-center gap-1"
          >
            Track Ticket Status <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 6. WORK REPORT SUBMITTED CARD
// -----------------------------------------------------------------------------
function WorkReportSubmittedCard({ card }: { card: any }) {
  return (
    <div className="rounded-xl border border-[#262D37] bg-[#14181F] p-3.5 shadow-sm text-left">
      <div className="flex items-center justify-between border-b border-[#262D37] pb-2 mb-2">
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
          <span className="text-xs font-semibold text-[#F3F5F7]">Daily Work Report Logged</span>
        </div>
        <span className="text-[10px] font-mono text-[#7D8795]">{card.date || "Today"}</span>
      </div>

      <div className="space-y-1 text-xs text-[#A7B0BC]">
        {card.summary && <p className="text-[11px] text-[#F3F5F7] italic">"{card.summary}"</p>}
        {card.hoursWorked && (
          <p className="text-[11px] text-[#7D8795]">Hours Logged: {card.hoursWorked} hrs</p>
        )}
        <div className="pt-2 flex justify-end">
          <Link
            href="/employee/work-reports"
            className="text-[11px] font-medium text-[#10B981] hover:underline inline-flex items-center gap-1"
          >
            View Work History <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 7. PROJECT LIST CARD
// -----------------------------------------------------------------------------
function ProjectListCard({ card }: { card: any }) {
  const projects = card.projects || [];

  return (
    <div className="rounded-xl border border-[#262D37] bg-[#14181F] p-3.5 shadow-sm text-left">
      <div className="flex items-center justify-between border-b border-[#262D37] pb-2 mb-2">
        <div className="flex items-center gap-1.5">
          <Briefcase className="h-4 w-4 text-[#6D28D9]" />
          <span className="text-xs font-semibold text-[#F3F5F7]">Active Projects ({projects.length})</span>
        </div>
      </div>

      <div className="space-y-2 text-xs">
        {projects.map((p: any) => (
          <div key={p.id} className="rounded-lg bg-[#1B212A] p-2.5 border border-[#2B3441]">
            <div className="flex items-center justify-between mb-1">
              <span className="font-semibold text-[#F3F5F7] text-xs truncate">{p.title}</span>
              <span className="rounded bg-[#10B981]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#10B981]">
                {p.status}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#7D8795]">
              <span>Progress: {p.progress}</span>
              <span>Delivery: {p.targetDelivery}</span>
            </div>
          </div>
        ))}

        <div className="pt-1 flex justify-end">
          <Link
            href="/client/projects"
            className="text-[11px] font-medium text-[#10B981] hover:underline inline-flex items-center gap-1"
          >
            Open Client Portal <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 8. TASK LIST CARD
// -----------------------------------------------------------------------------
function TaskListCard({ card }: { card: any }) {
  const tasks = card.tasks || [];

  return (
    <div className="rounded-xl border border-[#262D37] bg-[#14181F] p-3.5 shadow-sm text-left">
      <div className="flex items-center justify-between border-b border-[#262D37] pb-2 mb-2">
        <div className="flex items-center gap-1.5">
          <ListTodo className="h-4 w-4 text-[#10B981]" />
          <span className="text-xs font-semibold text-[#F3F5F7]">Sprint Backlog ({tasks.length})</span>
        </div>
      </div>

      <div className="space-y-1.5 text-xs">
        {tasks.map((t: any) => (
          <div
            key={t.id}
            className="flex items-center justify-between rounded-lg bg-[#1B212A] p-2 border border-[#2B3441]"
          >
            <div className="truncate pr-2">
              <p className="font-medium text-[#F3F5F7] truncate">{t.title}</p>
              <span className="text-[10px] text-[#7D8795]">{t.project} • Due: {t.dueDate}</span>
            </div>
            <span
              className={`rounded px-1.5 py-0.5 text-[9.5px] font-mono font-bold ${
                t.priority === "HIGH" || t.priority === "URGENT"
                  ? "bg-red-500/10 text-red-400"
                  : "bg-blue-500/10 text-blue-400"
              }`}
            >
              {t.priority}
            </span>
          </div>
        ))}

        <div className="pt-1 flex justify-end">
          <Link
            href="/employee/tasks"
            className="text-[11px] font-medium text-[#10B981] hover:underline inline-flex items-center gap-1"
          >
            Manage Tasks <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 9. CERTIFICATE LIST CARD
// -----------------------------------------------------------------------------
function CertificateListCard({ card }: { card: any }) {
  const certificates = card.certificates || [];

  return (
    <div className="rounded-xl border border-[#262D37] bg-[#14181F] p-3.5 shadow-sm text-left">
      <div className="flex items-center gap-1.5 border-b border-[#262D37] pb-2 mb-2">
        <Award className="h-4 w-4 text-[#D6B779]" />
        <span className="text-xs font-semibold text-[#F3F5F7]">Issued Credentials & Letters</span>
      </div>

      <div className="space-y-1.5 text-xs">
        {certificates.map((c: any) => (
          <div
            key={c.id}
            className="flex items-center justify-between rounded-lg bg-[#1B212A] p-2 border border-[#2B3441]"
          >
            <div className="truncate pr-2">
              <p className="font-medium text-[#F3F5F7] truncate">{c.title}</p>
              <code className="text-[10px] text-[#10B981] font-mono">{c.code}</code>
            </div>
            {c.fileUrl && (
              <a
                href={c.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-xs font-medium text-[#10B981] hover:underline inline-flex items-center gap-0.5"
              >
                View <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        ))}

        <div className="pt-1 flex justify-end">
          <Link
            href="/employee/certificates"
            className="text-[11px] font-medium text-[#10B981] hover:underline inline-flex items-center gap-1"
          >
            Certificate Center <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 10. CRM SEARCH RESULTS CARD
// -----------------------------------------------------------------------------
function CrmSearchResultsCard({ card }: { card: any }) {
  const leads = card.leads || [];
  const clients = card.clients || [];
  const projects = card.projects || [];

  return (
    <div className="rounded-xl border border-[#262D37] bg-[#14181F] p-3.5 shadow-sm text-left">
      <div className="flex items-center gap-1.5 border-b border-[#262D37] pb-2 mb-2">
        <Search className="h-3.5 w-3.5 text-[#10B981]" />
        <span className="text-xs font-semibold text-[#F3F5F7]">CRM Results for "{card.query}"</span>
      </div>

      <div className="space-y-2 text-xs">
        {leads.length > 0 && (
          <div>
            <span className="text-[10px] font-mono text-[#7D8795] uppercase">Leads</span>
            {leads.map((l: any) => (
              <Link
                key={l.id}
                href={l.link}
                className="flex items-center justify-between rounded bg-[#1B212A] p-1.5 mt-1 border border-[#2B3441] hover:border-[#10B981]/50 text-[#F3F5F7]"
              >
                <span className="truncate text-xs">{l.name}</span>
                <span className="text-[10px] font-mono text-[#7D8795]">{l.code}</span>
              </Link>
            ))}
          </div>
        )}

        {clients.length > 0 && (
          <div>
            <span className="text-[10px] font-mono text-[#7D8795] uppercase">Clients</span>
            {clients.map((c: any) => (
              <Link
                key={c.id}
                href={c.link}
                className="flex items-center justify-between rounded bg-[#1B212A] p-1.5 mt-1 border border-[#2B3441] hover:border-[#6D28D9]/50 text-[#F3F5F7]"
              >
                <span className="truncate text-xs">{c.name} {c.company ? `(${c.company})` : ""}</span>
                <span className="text-[10px] text-[#10B981]">{c.status}</span>
              </Link>
            ))}
          </div>
        )}

        {projects.length > 0 && (
          <div>
            <span className="text-[10px] font-mono text-[#7D8795] uppercase">Projects</span>
            {projects.map((p: any) => (
              <Link
                key={p.id}
                href={p.link}
                className="flex items-center justify-between rounded bg-[#1B212A] p-1.5 mt-1 border border-[#2B3441] hover:border-blue-500/50 text-[#F3F5F7]"
              >
                <span className="truncate text-xs">{p.title}</span>
                <span className="text-[10px] text-[#A7B0BC]">{p.status}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
