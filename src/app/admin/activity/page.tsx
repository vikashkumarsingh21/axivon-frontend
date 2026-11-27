"use client";

import { useEffect, useState } from "react";

export default function AdminActivityPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/v1/admin/audit", { credentials: "include" })
      .then(r => r.json())
      .then(d => { setLogs(d.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 pb-24">
      <h1 className="text-2xl font-bold text-white tracking-tight">Activity / Audit Log</h1>
      <p className="text-neutral-400 text-sm">Track sensitive administrative actions.</p>

      <div className="bg-[#111215] border border-white/[0.07] rounded-xl overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm text-neutral-400">
          <thead className="bg-[#0B0C0F] text-neutral-300 text-xs uppercase font-semibold border-b border-white/[0.07]">
            <tr>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Resource</th>
              <th className="px-4 py-3">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="p-4 text-center">Loading...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={4} className="p-4 text-center">No audit events recorded.</td></tr>
            ) : (
              logs.map(l => (
                <tr key={l.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="px-4 py-3 text-white">{l.user?.name || "System"}</td>
                  <td className="px-4 py-3 font-mono text-xs">{l.action}</td>
                  <td className="px-4 py-3">{l.resource}</td>
                  <td className="px-4 py-3">{new Date(l.createdAt).toLocaleString()}</td>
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
