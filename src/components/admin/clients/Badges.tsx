"use client";

import React from "react";
import { Globe, UserCheck, Handshake, Sparkles, CheckCircle2, Clock, AlertCircle, ShieldAlert, Award, Briefcase } from "lucide-react";
import { ClientSource, ClientStatus, ProjectStatus, ServiceType } from "@/types/client-enums";
import {
  CLIENT_SOURCE_LABELS,
  CLIENT_STATUS_LABELS,
  PROJECT_STATUS_LABELS,
  SERVICE_TYPE_LABELS,
} from "@/lib/clients/client-service";

export function ClientSourceBadge({ source }: { source: ClientSource | string }) {
  switch (source) {
    case "WEBSITE_FORM":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
          <Globe className="w-3 h-3 text-neutral-400" />
          <span>{CLIENT_SOURCE_LABELS.WEBSITE_FORM || "Website Form"}</span>
        </span>
      );
    case "MANUAL_ADMIN":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
          <UserCheck className="w-3 h-3 text-purple-400" />
          <span>{CLIENT_SOURCE_LABELS.MANUAL_ADMIN || "Manual Admin"}</span>
        </span>
      );
    case "PARTNER_REFERRAL":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Handshake className="w-3 h-3 text-amber-400" />
          <span>{CLIENT_SOURCE_LABELS.PARTNER_REFERRAL || "Partner Referral"}</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-500/10 text-zinc-400 border border-zinc-500/20">
          <span>{source}</span>
        </span>
      );
  }
}

export function ClientStatusBadge({ status }: { status: ClientStatus | string }) {
  switch (status) {
    case "NEW":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
          <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
          <span>New Lead</span>
        </span>
      );
    case "CONTACTED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Clock className="w-3 h-3 text-amber-400" />
          <span>Contacted</span>
        </span>
      );
    case "QUALIFIED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-teal-500/10 text-teal-400 border border-teal-500/20">
          <Award className="w-3 h-3 text-teal-400" />
          <span>Qualified</span>
        </span>
      );
    case "ACTIVE":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          <span>Active Client</span>
        </span>
      );
    case "INACTIVE":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-500/10 text-zinc-400 border border-zinc-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
          <span>Inactive</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-500/10 text-zinc-400 border border-zinc-500/20">
          <span>{status}</span>
        </span>
      );
  }
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus | string }) {
  switch (status) {
    case "INQUIRY":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
          Inquiry
        </span>
      );
    case "PROPOSAL_SENT":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/[0.08] text-white border border-white/[0.12]">
          Proposal Sent
        </span>
      );
    case "CONTRACT_PENDING":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
          Contract Pending
        </span>
      );
    case "CONTRACT_SIGNED":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-teal-500/10 text-teal-400 border border-teal-500/20">
          Contract Signed
        </span>
      );
    case "IN_PROGRESS":
    case "ACTIVE":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          In Progress
        </span>
      );
    case "COMPLETED":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
          Completed
        </span>
      );
    case "CANCELLED":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-red-500/10 text-red-400 border border-red-500/20">
          Cancelled
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-500/10 text-zinc-400 border border-zinc-500/20">
          {status}
        </span>
      );
  }
}

export function ServiceTypeBadge({ serviceType }: { serviceType: ServiceType | string }) {
  const label = SERVICE_TYPE_LABELS[serviceType as ServiceType] || serviceType;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono bg-zinc-800 text-zinc-300 border border-zinc-700">
      <Briefcase className="w-2.5 h-2.5 text-[#e8a064]" />
      <span>{label}</span>
    </span>
  );
}

export function ContractStatusBadge({ status }: { status: string }) {
  switch (status) {
    case "DRAFT":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          <span>Draft</span>
        </span>
      );
    case "SENT":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
          <Clock className="w-2.5 h-2.5 text-neutral-400" />
          <span>Sent</span>
        </span>
      );
    case "VIEWED":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
          <span>Viewed by Client</span>
        </span>
      );
    case "SIGNED":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
          <span>Signed & Executed</span>
        </span>
      );
    case "DECLINED":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
          <AlertCircle className="w-2.5 h-2.5 text-red-400" />
          <span>Declined</span>
        </span>
      );
    case "EXPIRED":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-zinc-500/10 text-zinc-400 border border-zinc-500/20">
          <span>Expired</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-zinc-800 text-zinc-400 border border-zinc-700">
          <span>{status}</span>
        </span>
      );
  }
}

export function PaymentRequestStatusBadge({ status }: { status: string }) {
  switch (status) {
    case "PENDING":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Clock className="w-2.5 h-2.5 text-amber-400" />
          <span>Pending Payment</span>
        </span>
      );
    case "PAID":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
          <span>Paid &amp; Invoiced</span>
        </span>
      );
    case "EXPIRED":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-zinc-500/10 text-zinc-400 border border-zinc-500/20">
          <AlertCircle className="w-2.5 h-2.5 text-zinc-400" />
          <span>Expired Link</span>
        </span>
      );
    case "CANCELLED":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
          <span>Cancelled</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-zinc-800 text-zinc-400 border border-zinc-700">
          <span>{status}</span>
        </span>
      );
  }
}

export function PaymentGatewayBadge({ gateway }: { gateway: string }) {
  switch (gateway) {
    case "RAZORPAY":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
          Razorpay
        </span>
      );
    case "STRIPE":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
          Stripe
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono bg-zinc-800 text-zinc-400">
          {gateway}
        </span>
      );
  }
}

export function PartnerStatusBadge({ status }: { status: string }) {
  switch (status) {
    case "APPLIED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
          <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
          <span>Applied</span>
        </span>
      );
    case "UNDER_REVIEW":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Clock className="w-3 h-3 text-amber-400" />
          <span>Under Review</span>
        </span>
      );
    case "APPROVED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          <span>Approved</span>
        </span>
      );
    case "REJECTED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
          <AlertCircle className="w-3 h-3 text-red-400" />
          <span>Rejected</span>
        </span>
      );
    case "SUSPENDED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-500/10 text-zinc-400 border border-zinc-500/20">
          <span>Suspended</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-800 text-zinc-300">
          <span>{status}</span>
        </span>
      );
  }
}

export function ReferralStatusBadge({ status }: { status: string }) {
  switch (status) {
    case "SUBMITTED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
          <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
          <span>Submitted</span>
        </span>
      );
    case "UNDER_REVIEW":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Clock className="w-3 h-3 text-amber-400" />
          <span>Under Review</span>
        </span>
      );
    case "QUALIFIED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-teal-500/10 text-teal-400 border border-teal-500/20">
          <CheckCircle2 className="w-3 h-3 text-teal-400" />
          <span>Qualified</span>
        </span>
      );
    case "CONVERTED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <Award className="w-3 h-3 text-emerald-400" />
          <span>Converted to Project</span>
        </span>
      );
    case "REJECTED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
          <AlertCircle className="w-3 h-3 text-red-400" />
          <span>Rejected</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-800 text-zinc-300">
          <span>{status}</span>
        </span>
      );
  }
}

export function CommissionStatusBadge({ status }: { status: string }) {
  switch (status) {
    case "PENDING":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Clock className="w-2.5 h-2.5 text-amber-400" />
          <span>Pending Payout</span>
        </span>
      );
    case "APPROVED":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#34D399]/10 text-emerald-400/90 border border-[#34D399]/20">
          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
          <span>Approved</span>
        </span>
      );
    case "PAID":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <Award className="w-2.5 h-2.5 text-emerald-400" />
          <span>Disbursed &amp; Paid</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-zinc-800 text-zinc-400">
          <span>{status}</span>
        </span>
      );
  }
}
