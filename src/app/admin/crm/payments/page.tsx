"use client";

import { getErrorMessage, parseApiResponse } from "@/lib/errors/client";
import { AdminProjectBalancesPanel } from "@/components/admin/AdminProjectBalancesPanel";
import { AdminDirectPaymentLinks } from "@/components/admin/AdminDirectPaymentLinks";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, ChevronRight, CreditCard } from "lucide-react";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);
      
      const res = await fetch(`/api/v1/admin/partner-payments?${params}`, {
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(data) || "Failed to fetch payments");
      setPayments(data.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [search, statusFilter]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 pb-24">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Partner Payments</h1>
          <p className="text-sm text-neutral-400 mt-1">Review and verify advance payments submitted by brokers.</p>
        </div>
      </div>

      <AdminDirectPaymentLinks />

      <AdminProjectBalancesPanel />

      <div className="bg-[#111215] border border-white/[0.07] rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-white/[0.07] flex flex-col sm:flex-row gap-3 bg-[#14161B]/50">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={15} />
            <input
              type="text"
              placeholder="Search by project, client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#0B0C0F] border border-white/[0.08] rounded-xl py-2 pl-9 pr-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#0B0C0F] border border-white/[0.08] rounded-xl py-2 px-3 text-sm text-neutral-300 focus:outline-none focus:border-white/20"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending Submission</option>
            <option value="SUBMITTED">Submitted (Needs Review)</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm text-neutral-400">
            <thead className="bg-[#14161B] text-xs uppercase text-neutral-400 font-medium border-b border-white/[0.07]">
              <tr>
                <th className="px-6 py-3.5">Project</th>
                <th className="px-6 py-3.5">Broker</th>
                <th className="px-6 py-3.5">Amount Paid</th>
                <th className="px-6 py-3.5">Method & UTR</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Date</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-neutral-500">Loading...</td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-red-400">{error}</td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-neutral-500">
                    <div className="flex flex-col items-center justify-center">
                      <CreditCard size={32} className="text-neutral-600 mb-3" />
                      <p>No payments found.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white">{payment.partnerProject.clientName}</div>
                      <div className="text-xs text-neutral-500 font-mono">{payment.partnerProject.projectCode}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-neutral-200">{payment.partnerProject.brokerProfile.user.name}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white tabular-nums">{payment.currency} {payment.amountPaid?.toLocaleString() || "0"}</div>
                      <div className="text-xs text-neutral-500 tabular-nums">of {payment.currency} {payment.advanceAmount?.toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      {payment.paymentMethod ? (
                        <>
                          <div className="text-neutral-200">{payment.paymentMethod}</div>
                          <div className="text-xs text-neutral-500 font-mono">{payment.transactionId}</div>
                        </>
                      ) : (
                        <span className="text-neutral-600">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                        payment.status === "VERIFIED" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" :
                        payment.status === "REJECTED" ? "bg-red-500/10 border-red-500/20 text-red-400" :
                        payment.status === "SUBMITTED" || payment.status === "UNDER_REVIEW" ? "bg-white/[0.05] border-white/[0.08] text-neutral-300" :
                        "bg-amber-500/10 border-amber-500/20 text-amber-400"
                      }`}>
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs tabular-nums text-neutral-400">
                      {payment.submittedAt ? new Date(payment.submittedAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/admin/crm/partner-projects/${payment.partnerProject.id}`}>
                        <button className="px-3 py-1.5 bg-[#18191D] hover:bg-[#22242A] border border-white/[0.08] rounded-xl text-neutral-200 hover:text-white transition-colors text-xs font-medium">
                          Review
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
