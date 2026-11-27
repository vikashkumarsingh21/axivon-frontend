"use client";

import { useEffect, useState } from "react";
import { Users, TrendingUp, DollarSign, Target, CheckCircle2, Clock, AlertTriangle, ArrowRight, RefreshCw } from "lucide-react";
import Link from "next/link";
import { AnalyticsTabs } from "@/components/admin/AnalyticsTabs";

export default function CrmDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/crm/dashboard/summary", { credentials: "include" });
      if (res.ok) {
        const d = await res.json();
        setData(d.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="space-y-6 pb-24">
      <AnalyticsTabs />

      {/* Header */}
      <div className="flex justify-between items-end border-b border-white/[0.07] pb-6">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">CRM Dashboard</h1>
          <p className="text-neutral-400 mt-1 text-sm">Real-time business development, sales pipeline & lead metrics.</p>
        </div>
        <button
          onClick={loadData}
          className="p-2 rounded-xl border border-white/[0.08] bg-[#18191D] hover:bg-[#22242A] text-neutral-400 hover:text-white transition-colors"
          title="Refresh metrics"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-white" : ""}`} />
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Total Leads</span>
            <div className="w-8 h-8 rounded-lg bg-[#18191D] border border-white/[0.07] flex items-center justify-center text-neutral-300">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-semibold text-white tabular-nums">{loading ? "—" : data?.totalLeads || 0}</p>
          <div className="flex items-center gap-2 mt-2 text-xs text-neutral-400">
            <span className="text-emerald-400 font-medium tabular-nums">{data?.newLeads || 0} new</span>
            <span>·</span>
            <span className="tabular-nums">{data?.qualifiedLeads || 0} qualified</span>
          </div>
        </div>

        <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Pipeline Value</span>
            <div className="w-8 h-8 rounded-lg bg-[#18191D] border border-white/[0.07] flex items-center justify-center text-neutral-300">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-semibold text-white tabular-nums">{loading ? "—" : formatCurrency(data?.pipelineValue || 0)}</p>
          <div className="flex items-center gap-2 mt-2 text-xs text-neutral-400">
            <span>Weighted:</span>
            <span className="text-neutral-200 font-mono tabular-nums">{formatCurrency(data?.weightedPipeline || 0)}</span>
          </div>
        </div>

        <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Won Deals Value</span>
            <div className="w-8 h-8 rounded-lg bg-[#18191D] border border-white/[0.07] flex items-center justify-center text-neutral-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
          <p className="text-3xl font-semibold text-white tabular-nums">{loading ? "—" : formatCurrency(data?.wonDealsValue || 0)}</p>
          <div className="flex items-center gap-2 mt-2 text-xs text-neutral-400">
            <span className="text-emerald-400 font-medium tabular-nums">{data?.wonDealsCount || 0} won</span>
            <span>·</span>
            <span className="tabular-nums">Win Rate: {data?.winRate || 0}%</span>
          </div>
        </div>

        <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Follow-Up Health</span>
            <div className="w-8 h-8 rounded-lg bg-[#18191D] border border-white/[0.07] flex items-center justify-center text-neutral-300">
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
          </div>
          <p className="text-3xl font-semibold text-white tabular-nums">{loading ? "—" : data?.pendingFollowupsCount || 0}</p>
          <div className="flex items-center gap-2 mt-2 text-xs">
            {data?.overdueFollowupsCount > 0 ? (
              <span className="text-red-400 font-medium flex items-center gap-1 tabular-nums">
                <AlertTriangle className="w-3 h-3" /> {data.overdueFollowupsCount} overdue
              </span>
            ) : (
              <span className="text-emerald-400">All follow-ups on track</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Stage Breakdown */}
        <div className="lg:col-span-2 bg-[#111215] border border-white/[0.07] rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-medium text-white">Pipeline Stage Breakdown</h2>
              <p className="text-xs text-neutral-400 mt-0.5">Value and count of active deals by stage</p>
            </div>
            <Link
              href="/admin/crm/pipeline"
              className="inline-flex items-center gap-1 text-xs text-neutral-300 hover:text-white hover:underline font-medium"
            >
              View Pipeline Board <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="py-8 text-center text-neutral-500">Loading pipeline stages...</div>
            ) : !data?.stageBreakdown || data.stageBreakdown.length === 0 ? (
              <div className="py-8 text-center text-neutral-500">No active opportunities found in pipeline.</div>
            ) : (
              data.stageBreakdown.map((s: any) => {
                const totalVal = data.pipelineValue || 1;
                const percentage = Math.min(100, Math.round((s.value / totalVal) * 100));
                return (
                  <div key={s.stage} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-white">{s.stage} ({s.count})</span>
                      <span className="text-neutral-300 font-mono tabular-nums">{formatCurrency(s.value)}</span>
                    </div>
                    <div className="h-2 w-full bg-white/[0.06] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-neutral-300 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Leads */}
        <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-base font-medium text-white">Recent Leads</h2>
            <Link href="/admin/crm/leads" className="text-xs text-neutral-300 hover:text-white hover:underline">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {loading ? (
              <div className="py-8 text-center text-neutral-500">Loading leads...</div>
            ) : !data?.recentLeads || data.recentLeads.length === 0 ? (
              <div className="py-8 text-center text-neutral-500">No leads captured yet.</div>
            ) : (
              data.recentLeads.map((lead: any) => (
                <Link
                  key={lead.id}
                  href={`/admin/crm/leads/${lead.id}`}
                  className="block p-3 rounded-lg bg-[#18191D] border border-white/[0.06] hover:border-white/[0.14] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-white truncate">{lead.name}</p>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
                      {lead.status}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 mt-1 truncate">{lead.companyName || lead.source}</p>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
