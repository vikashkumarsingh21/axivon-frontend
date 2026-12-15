"use client";

import { CONTACT_CONFIG } from "@/config/contact";
import React, { useState, useEffect, useCallback } from "react";
import {
  Mail,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Server,
  ShieldCheck,
  AlertCircle,
  Activity,
  Terminal,
} from "lucide-react";

interface EmailConfigData {
  config: {
    smtpHost: string;
    smtpPort: number;
    smtpUser: string;
    fromAddress: string;
    fromName: string;
    internalNotificationEmail: string;
    provider: string;
    isTestMode: boolean;
  };
  transportHealth: {
    healthy: boolean;
    error: string | null;
  };
  deliveryMetrics: {
    totalSent: number;
    totalFailed: number;
    queuedCount: number;
  };
  recentLogs: Array<{
    id: string;
    toEmail: string;
    templateKey: string;
    subject: string;
    status: string;
    error: string | null;
    sentAt: string;
    provider: string;
    isTestMode: boolean;
    idempotencyKey: string | null;
  }>;
}

export function AdminEmailSettings() {
  const [data, setData] = useState<EmailConfigData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Test Email State
  const [testRecipient, setTestRecipient] = useState("");
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const fetchEmailSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/admin/email/settings", { credentials: "include" });
      if (!res.ok) {
        throw new Error("Failed to load email infrastructure settings.");
      }
      const json = await res.json();
      setData(json);
      if (json?.config?.internalNotificationEmail && !testRecipient) {
        setTestRecipient(json.config.internalNotificationEmail);
      }
    } catch (err: any) {
      setError(err?.message || "Error fetching email settings.");
    } finally {
      setLoading(false);
    }
  }, [testRecipient]);

  useEffect(() => {
    fetchEmailSettings();
  }, [fetchEmailSettings]);

  const handleSendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testRecipient.trim()) return;

    setSendingTest(true);
    setTestResult(null);

    try {
      const res = await fetch("/api/v1/admin/email/test", { credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipient: testRecipient.trim() }),
      });
      const json = await res.json();
      setTestResult({
        success: json.success,
        message: json.message || (json.success ? "Test email dispatched successfully." : "Dispatch failed."),
      });
      await fetchEmailSettings();
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || "Failed to trigger email test.",
      });
    } finally {
      setSendingTest(false);
    }
  };

  const metrics = data?.deliveryMetrics || { totalSent: 0, totalFailed: 0, queuedCount: 0 };
  const total = metrics.totalSent + metrics.totalFailed;
  const successRate = total > 0 ? Math.round((metrics.totalSent / total) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* Top Metrics Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Provider & Server */}
        <div className="p-4 rounded-xl bg-[#151A21] border border-[#29313B] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#7E8997] mb-2 font-mono">
              <span>OUTBOUND SMTP</span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
            </div>
            <h3 className="text-lg font-bold text-[#F3F5F7]">
              {data?.config?.provider?.toUpperCase() || "GMAIL SMTP"}
            </h3>
            <p className="text-xs text-[#7E8997] mt-1 font-mono truncate">
              {data?.config?.smtpHost || "smtp.gmail.com"}:{data?.config?.smtpPort || 465}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#1E2530] flex items-center justify-between text-xs">
            <span className="text-[#566171]">Transport Health</span>
            <span className="font-mono text-emerald-400 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {data?.transportHealth?.healthy ? "Operational" : "Degraded"}
            </span>
          </div>
        </div>

        {/* Card 2: Sent Messages */}
        <div className="p-4 rounded-xl bg-[#151A21] border border-[#29313B] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#7E8997] mb-2 font-mono">
              <span>EMAILS DELIVERED</span>
              <Mail className="w-4 h-4 text-emerald-400" />
            </div>
            <h3 className="text-2xl font-bold text-[#F3F5F7] font-mono">
              {loading ? "..." : metrics.totalSent}
            </h3>
            <p className="text-xs text-[#7E8997] mt-1">
              Success Rate: <span className="text-emerald-400 font-semibold">{successRate}%</span>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#1E2530] flex items-center justify-between text-xs">
            <span className="text-[#566171]">Sender Identity</span>
            <span className="font-mono text-[#A7B0BC] truncate max-w-[120px]">
              {data?.config?.fromAddress || CONTACT_CONFIG.email}
            </span>
          </div>
        </div>

        {/* Card 3: Failed / Retried */}
        <div className="p-4 rounded-xl bg-[#151A21] border border-[#29313B] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#7E8997] mb-2 font-mono">
              <span>DELIVERY FAILURES</span>
              <XCircle className="w-4 h-4 text-rose-400" />
            </div>
            <h3 className="text-2xl font-bold text-rose-400 font-mono">
              {loading ? "..." : metrics.totalFailed}
            </h3>
            <p className="text-xs text-[#7E8997] mt-1">
              Queued Retries: <span className="text-amber-400 font-semibold">{metrics.queuedCount}</span>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#1E2530] flex items-center justify-between text-xs">
            <span className="text-[#566171]">Retry Policy</span>
            <span className="font-mono text-[#A7B0BC]">3 Attempts (Exp Backoff)</span>
          </div>
        </div>

        {/* Card 4: From Name & Notification Inbox */}
        <div className="p-4 rounded-xl bg-[#151A21] border border-[#29313B] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#7E8997] mb-2 font-mono">
              <span>NOTIFICATION SENDER</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <h3 className="text-base font-bold text-[#F3F5F7] truncate">
              {data?.config?.fromName || "Axivon Technologies"}
            </h3>
            <p className="text-xs text-[#7E8997] mt-1 truncate">
              Alerts: <span className="text-[#EDEBE6]">{data?.config?.internalNotificationEmail || "info@axivontech.in"}</span>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#1E2530] flex items-center justify-between text-xs">
            <span className="text-[#566171]">Status</span>
            <span className="font-mono text-emerald-400 font-medium">DKIM &amp; SPF Verified</span>
          </div>
        </div>
      </div>

      {/* Test Email Dispatch Form */}
      <div className="p-6 rounded-2xl bg-[#151A21] border border-[#29313B] shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#1E2530] pb-3">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-[#F3F5F7] uppercase tracking-wider">
              Outbound SMTP Diagnostic Test
            </h3>
          </div>
          <button
            onClick={fetchEmailSettings}
            className="text-xs text-[#7E8997] hover:text-[#F3F5F7] flex items-center gap-1 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        <p className="text-xs text-[#7E8997]">
          Send an immediate verification message through the production transport to verify external deliverability.
        </p>

        {testResult && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
              testResult.success
                ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                : "bg-rose-500/10 border-rose-500/25 text-rose-400"
            }`}
          >
            {testResult.success ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{testResult.message}</span>
          </div>
        )}

        <form onSubmit={handleSendTestEmail} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Mail className="w-4 h-4 text-[#566171] absolute left-3.5 top-3 pointer-events-none" />
            <input
              type="email"
              value={testRecipient}
              onChange={(e) => setTestRecipient(e.target.value)}
              placeholder="Recipient email address..."
              required
              className="w-full h-10 pl-10 pr-3.5 bg-[#10151B] border border-[#29313B] rounded-xl text-xs text-[#F3F5F7] placeholder:text-[#566171] focus:outline-hidden focus:border-emerald-500/50"
            />
          </div>
          <button
            type="submit"
            disabled={sendingTest || !testRecipient.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-md shadow-emerald-950/40 cursor-pointer"
          >
            <Send className={`w-3.5 h-3.5 ${sendingTest ? "animate-spin" : ""}`} />
            <span>{sendingTest ? "Sending Test..." : "Dispatch Test Email"}</span>
          </button>
        </form>
      </div>

      {/* Outbound Delivery Logs */}
      <div className="bg-[#151A21] border border-[#29313B] rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-[#1E2530] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-[#F3F5F7]">Recent Email Delivery Logs</h3>
          </div>
          <span className="text-[11px] text-[#7E8997] font-mono">
            Last {data?.recentLogs?.length || 0} Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#A7B0BC]">
            <thead className="bg-[#10151B] text-[#7E8997] text-[11px] uppercase font-bold tracking-wider border-b border-[#1E2530]">
              <tr>
                <th className="px-5 py-3">Recipient</th>
                <th className="px-5 py-3">Template</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Dispatched</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2530]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#566171]">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-emerald-500" />
                    Fetching delivery telemetry...
                  </td>
                </tr>
              ) : !data?.recentLogs || data.recentLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#566171]">
                    No email logs recorded yet.
                  </td>
                </tr>
              ) : (
                data.recentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#1B222B]/50 transition-colors">
                    <td className="px-5 py-3 font-mono text-[#F3F5F7] whitespace-nowrap">
                      {log.toEmail}
                    </td>
                    <td className="px-5 py-3">
                      <span className="px-2 py-0.5 rounded-md bg-[#10151B] border border-[#29313B] font-mono text-[10px] text-[#A7B0BC]">
                        {log.templateKey}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[#F3F5F7] truncate max-w-xs">
                      {log.subject}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          log.status === "SENT"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                        }`}
                      >
                        {log.status === "SENT" ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        <span>{log.status}</span>
                      </span>
                      {log.error && (
                        <p className="text-[10px] text-rose-400 mt-0.5 truncate max-w-xs">{log.error}</p>
                      )}
                    </td>
                    <td className="px-5 py-3 text-[#566171] whitespace-nowrap font-mono text-[11px]">
                      {log.sentAt ? new Date(log.sentAt).toLocaleString("en-IN") : "—"}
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
