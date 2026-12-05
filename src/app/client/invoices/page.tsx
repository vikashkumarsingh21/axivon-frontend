"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  FileText,
  Download,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { normalizeClientCommercial } from "@/lib/clients/normalize";
import { getClientApiUrl } from "@/lib/public-api-cache";

interface PaymentRecord {
  id: string;
  projectPrice: number;
  advancePercentage: number;
  advanceAmount: number;
  remainingAmount: number;
  currency: string;
  status: string;
  paymentMethod?: string | null;
  transactionId?: string | null;
  paymentDate?: string | null;
  verifiedAt?: string | null;
  partnerProject: {
    id: string;
    projectCode: string;
    projectName: string;
    companyName: string;
    status: string;
    contract?: {
      id: string;
      status: string;
      versions: Array<{
        id: string;
        versionNumber: number;
        contractFileUrl: string;
        signedFileUrl?: string | null;
        sentAt: string;
      }>;
    } | null;
  };
}

interface PendingPayment {
  id: string;
  label: string;
  amount: number;
  currency: string;
  status: string;
  token: string;
  payUrl: string;
  expiresAt: string;
  projectName: string;
  milestoneTitle?: string | null;
  createdAt: string;
}

interface SettledInvoice {
  id: string;
  invoiceNumber: string;
  paymentRequestId: string;
  label: string;
  amount: number;
  currency: string;
  paymentMode?: string | null;
  paidAt: string;
  pdfUrl: string;
  projectName: string;
}

export default function ClientInvoicesPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [commercialData, setCommercialData] = useState<{
    pendingPaymentRequests: PendingPayment[];
    settledInvoices: SettledInvoice[];
  }>({
    pendingPaymentRequests: [],
    settledInvoices: [],
  });
  const [loading, setLoading] = useState(true);
  const [directBalances, setDirectBalances] = useState<
    Array<{
      id: string;
      title: string;
      quotedAmount: number;
      paidAmount: number;
      remainingBalance: number;
      paymentStatus: string;
      currency: string;
    }>
  >([]);

  useEffect(() => {
    Promise.all([
      fetch(getClientApiUrl("/api/v1/client/invoices"), { credentials: "include" }).then((res) => (res.ok ? res.json() : { data: [] })),
      fetch(getClientApiUrl("/api/v1/client/commercial"), { credentials: "include" }).then((res) => (res.ok ? res.json() : { data: {} })),
    ])
      .then(([invJson, commJson]) => {
        if (invJson?.data) setPayments(Array.isArray(invJson.data) ? invJson.data : []);
        if (commJson?.data) {
          const normalized = normalizeClientCommercial(commJson.data);
          setCommercialData({
            pendingPaymentRequests: normalized.pendingPaymentRequests,
            settledInvoices: normalized.settledInvoices,
          });
        }
      })
      .catch((err) => console.error("Error loading client invoices:", err))
      .finally(() => setLoading(false));

    fetch(getClientApiUrl("/api/v1/client/projects"), { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data?.directProjects) {
          setDirectBalances(json.data.directProjects);
        }
      })
      .catch(() => {});
  }, []);

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case "VERIFIED":
        return <Badge variant="success">Verified & Cleared</Badge>;
      case "SUBMITTED":
      case "UNDER_REVIEW":
        return <Badge variant="warning">Under Reconciliation</Badge>;
      case "PENDING":
        return <Badge variant="neutral">Pending Milestone</Badge>;
      case "REJECTED":
        return <Badge variant="danger">Reconciliation Exception</Badge>;
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#F3F5F7] tracking-tight">
          Financial Engagements & Tax Invoices
        </h1>
        <p className="text-sm text-[#7E8997] mt-0.5">
          Review commercial contracts, payment schedules, and verified GST tax invoices.
        </p>
      </div>

      {directBalances.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {directBalances.map((proj) => (
            <Card key={proj.id} className="bg-[#151A21] border-white/[0.08]">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-sm text-[#F3F5F7]">{proj.title}</CardTitle>
                  <Badge variant={proj.remainingBalance <= 0 ? "success" : "warning"}>
                    {proj.paymentStatus || (proj.remainingBalance <= 0 ? "PAID_IN_FULL" : "PARTIALLY_PAID")}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-3 gap-2 text-xs pt-2">
                <div>
                  <span className="text-[#7E8997] block">Total Cost</span>
                  <span className="font-mono font-semibold text-[#F3F5F7]">
                    {proj.currency || "INR"} {(proj.quotedAmount || 0).toLocaleString("en-IN")}
                  </span>
                </div>
                <div>
                  <span className="text-[#7E8997] block">Paid</span>
                  <span className="font-mono font-semibold text-emerald-400">
                    {proj.currency || "INR"} {(proj.paidAmount || 0).toLocaleString("en-IN")}
                  </span>
                </div>
                <div>
                  <span className="text-[#7E8997] block">Remaining</span>
                  <span className="font-mono font-semibold text-amber-300">
                    {proj.currency || "INR"} {Math.max(0, proj.remainingBalance || 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* PENDING PAYMENT REQUESTS (Direct "Pay Now") */}
      {commercialData.pendingPaymentRequests.length > 0 && (
        <Card className="bg-gradient-to-r from-amber-500/10 via-[#151A21] to-emerald-500/10 border-amber-500/30">
          <CardHeader className="pb-3">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider w-fit">
              <CreditCard className="w-3.5 h-3.5" />
              Action Required: Pending Payments
            </div>
            <CardTitle className="text-white mt-1">Pending Commercial Invoices</CardTitle>
            <CardDescription className="text-gray-300">
              Disbursements awaiting settlement via our secure payment gateway.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-white/10 bg-[#0E1217]">
              {commercialData.pendingPaymentRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white text-sm">{req.label}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        PENDING
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Project: <span className="text-white font-medium">{req.projectName}</span>
                      {req.milestoneTitle && (
                        <span> · Milestone: <span className="text-emerald-400">{req.milestoneTitle}</span></span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-auto">
                    <div className="text-right">
                      <span className="font-mono text-base font-extrabold text-white">
                        {req.currency === "INR" ? "₹" : req.currency} {req.amount.toLocaleString()}
                      </span>
                      <span className="block text-[11px] text-gray-400">GST Inclusive</span>
                    </div>

                    <a
                      href={req.payUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-[#04130E] font-bold text-xs shadow-lg shadow-emerald-500/10 transition-colors"
                    >
                      <span>Pay Now</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* SETTLED GST TAX INVOICES */}
      <Card className="bg-[#151A21] border-[#29313B]">
        <CardHeader className="border-b border-[#1E2530] pb-4">
          <CardTitle className="text-[#F3F5F7] flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            Official GST Tax Invoices & Receipts
          </CardTitle>
          <CardDescription className="text-[#7E8997]">
            Download tax-compliant PDF invoices for settled milestones and advance disbursements.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {commercialData.settledInvoices.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#7E8997]">
              No settled invoices recorded yet. Once payment is received, your official GST invoice will appear here automatically.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs text-[#A7B0BC]">
                <thead className="bg-[#101318]/80 text-[#7E8997] text-[11px] uppercase font-bold tracking-wider border-b border-[#29313B]">
                  <tr>
                    <th className="px-6 py-3.5">Invoice Number</th>
                    <th className="px-6 py-3.5">Description / Project</th>
                    <th className="px-6 py-3.5">Mode</th>
                    <th className="px-6 py-3.5">Settled Amount</th>
                    <th className="px-6 py-3.5">Date Paid</th>
                    <th className="px-6 py-3.5 text-right">Tax Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E2530]">
                  {commercialData.settledInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-[#202833] transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-white whitespace-nowrap">
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-white">{inv.label}</div>
                        <span className="text-[11px] text-[#7E8997]">{inv.projectName}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                            inv.paymentMode === "CASH"
                              ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                              : "bg-white/[0.06] border-white/10 text-neutral-300"
                          }`}
                        >
                          {inv.paymentMode === "CASH" ? "Cash" : "Online"}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono font-bold text-emerald-400 whitespace-nowrap">
                        {inv.currency === "INR" ? "₹" : inv.currency} {inv.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-[#7E8997] whitespace-nowrap">
                        {new Date(inv.paidAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <a
                          href={inv.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold hover:bg-emerald-500/20 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download GST Invoice</span>
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* PARTNER PROJECT CONTRACTS & DISBURSAL RECORDS (Legacy & Partner compatibility) */}
      <Card className="bg-[#151A21] border-[#29313B]">
        <CardHeader className="border-b border-[#1E2530] pb-4">
          <CardTitle className="text-[#F3F5F7]">Contract Schedules & Milestone Agreements</CardTitle>
          <CardDescription className="text-[#7E8997]">
            Authorized statements and executed agreements tied to contracted engineering projects.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-16 text-center text-sm text-[#7E8997]">
              Loading financial records...
            </div>
          ) : payments.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={CreditCard}
                title="No Agreement Records"
                description="Financial schedules and payment acknowledgments will be listed here once agreements are verified."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs text-[#A7B0BC]">
                <thead className="bg-[#101318]/80 text-[#7E8997] text-[11px] uppercase font-bold tracking-wider border-b border-[#29313B]">
                  <tr>
                    <th className="px-6 py-3.5">Project</th>
                    <th className="px-6 py-3.5">Contract Value</th>
                    <th className="px-6 py-3.5">Advance Amount</th>
                    <th className="px-6 py-3.5">Balance Amount</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Contract Agreement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E2530]">
                  {payments.map((p) => {
                    const latestContractVersion = p.partnerProject.contract?.versions?.[0];

                    return (
                      <tr key={p.id} className="hover:bg-[#202833] transition-colors">
                        <td className="px-6 py-4">
                          <div className="space-y-0.5">
                            <span className="font-mono text-emerald-400 font-bold">
                              {p.partnerProject.projectCode}
                            </span>
                            <p className="font-semibold text-[#F3F5F7]">{p.partnerProject.projectName}</p>
                          </div>
                        </td>

                        <td className="px-6 py-4 font-mono font-bold text-[#F3F5F7]">
                          {p.currency} {p.projectPrice?.toLocaleString()}
                        </td>

                        <td className="px-6 py-4 font-mono text-[#A7B0BC]">
                          {p.currency} {p.advanceAmount?.toLocaleString()}{" "}
                          <span className="text-[10px] text-[#566171]">({p.advancePercentage}%)</span>
                        </td>

                        <td className="px-6 py-4 font-mono text-[#A7B0BC]">
                          {p.currency} {p.remainingAmount?.toLocaleString()}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          {getPaymentStatusBadge(p.status)}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          {latestContractVersion ? (
                            <a
                              href={latestContractVersion.signedFileUrl || latestContractVersion.contractFileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Agreement v{latestContractVersion.versionNumber}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-xs text-[#566171] italic">Not Dispatched</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
