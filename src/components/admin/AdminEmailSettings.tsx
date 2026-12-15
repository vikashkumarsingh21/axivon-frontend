"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { RefreshCw, Send } from "lucide-react";
import { getClientApiUrl } from "@/lib/public-api-cache";

interface MailSettings {
  settings: {
    provider: string;
    senderEmail: string;
    internalNotificationRecipient: string;
    emailMode: string;
    testRecipient: string;
  };
  health: { configured: boolean; verified: boolean; message: string };
  metrics: { totalSent: number; totalFailed: number; totalQueued: number };
  recentLogs: Array<{
    id: string; toEmail: string; sentAt: string; status: string; provider: string;
    templateKey: string; error?: string; isTestMode?: boolean;
  }>;
}

export function AdminEmailSettings() {
  const [data, setData] = useState<MailSettings>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recipient, setRecipient] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string }>();

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(getClientApiUrl("/api/v1/admin/email/settings"), {
        credentials: "include", cache: "no-store",
      });
      if (!response.ok) throw new Error();
      const current: MailSettings = await response.json();
      if (!current.settings || !current.health || !current.metrics) throw new Error();
      setData(current);
      setRecipient(previous => previous || current.settings.internalNotificationRecipient);
    } catch {
      setError("Could not load mail settings. Check your admin session and refresh.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  const sandbox = data?.settings.emailMode !== "production";

  async function test(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !data?.health.configured) return;
    setBusy(true);
    setResult(undefined);
    try {
      const response = await fetch(getClientApiUrl("/api/v1/admin/email/test"), {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipient: sandbox ? data.settings.testRecipient : recipient.trim() }),
      });
      const body = await response.json();
      setResult({ success: response.ok && body.success, message: body.message || "The test was not accepted." });
      await refresh();
    } catch {
      setResult({ success: false, message: "No response. Check the mail log before sending another test." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-5 text-sm text-stone-200">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">Outbound email</h2>
        <button type="button" onClick={refresh} disabled={loading} className="inline-flex items-center gap-2 text-stone-300 disabled:opacity-50">
          <RefreshCw size={15} /> {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>
      {error && <p role="alert" className="text-amber-200">{error}</p>}
      {data && <>
        <div className="rounded-xl border border-stone-700 bg-[#191b1a] p-5">
          <p className="text-xs uppercase tracking-wider text-stone-400">{data.settings.provider} · {data.settings.emailMode}</p>
          <p className="mt-2 break-all text-lg font-medium">{data.settings.senderEmail}</p>
          <p className={data.health.configured ? "mt-1 text-stone-300" : "mt-1 text-amber-200"}>{data.health.message}</p>
          <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-stone-700 pt-4">
            {Object.entries({ Accepted: data.metrics.totalSent, Failed: data.metrics.totalFailed, Queued: data.metrics.totalQueued }).map(([label, value]) =>
              <div key={label}><dt className="text-stone-400">{label}</dt><dd className="mt-1 text-xl tabular-nums">{value}</dd></div>)}
          </dl>
        </div>
        <form onSubmit={test} className="space-y-3">
          <label htmlFor="mail-test-recipient" className="block font-medium">Test recipient</label>
          {sandbox && <p className="text-amber-200">Test mode redirects messages to the configured test inbox.</p>}
          <div className="flex flex-wrap gap-3">
            <input type="email" id="mail-test-recipient" required readOnly={sandbox}
              value={sandbox ? data.settings.testRecipient : recipient} onChange={event => setRecipient(event.target.value)}
              className="min-w-0 flex-auto rounded-lg border border-stone-600 bg-[#161817] px-3 py-2 text-white" />
            <button disabled={busy || loading || !data.health.configured} className="inline-flex items-center gap-2 rounded-lg bg-[#236146] px-4 py-2 text-white disabled:opacity-50">
              <Send size={15} />{busy ? "Sending…" : "Send test"}
            </button>
          </div>
          {result && <p role="status" className={result.success ? "text-emerald-200" : "text-amber-200"}>{result.message}</p>}
        </form>
        <h3 className="font-semibold">Recent attempts</h3>
        <div className="overflow-x-auto rounded-lg border border-stone-700">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#202220] text-stone-300"><tr>{["Time (IST)", "Recipient", "Template", "Provider", "Result"].map(label =>
              <th key={label} className="p-3">{label}</th>)}</tr></thead>
            <tbody>{data.recentLogs.map(row => (
              <tr className="border-t border-stone-800" key={row.id}>
                <td className="p-3">{new Date(row.sentAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                <td className="p-3">{row.toEmail}</td>
                <td className="p-3">{row.templateKey}</td>
                <td className="p-3">{row.provider}</td>
                <td className="min-w-40 p-3">{row.status === "SENT" ? row.isTestMode ? "Test" : "Accepted" : row.status}
                  {row.error && <p className="mt-1 text-amber-200">{row.error}</p>}
                </td>
              </tr>
            ))}</tbody>
          </table>
          {!data.recentLogs.length && <p className="p-4 text-stone-400">No attempts recorded.</p>}
        </div>
      </>}
    </section>
  );
}
