"use client";

import { useEffect, useState } from "react";

export default function RemindersPage() {
  const [reminders, setReminders] = useState<{id: string; title: string; dueAt: string; status: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [dueAt, setDueAt] = useState("");

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const load = () => {
    setLoading(true);
    fetch("/api/v1/reminders", { credentials: "include" })
      .then(async (r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => {
        setReminders(d.data || []);
        setLoading(false);
      })
      .catch(() => { setError("Could not load reminders. Please try again."); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/v1/reminders", {
        credentials: "include", method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, dueAt: new Date(dueAt).toISOString() }),
      });
      if (!response.ok) throw new Error();
      setTitle(""); setDueAt(""); load();
    } catch { setError("Could not save your reminder. Please try again."); }
    finally { setSaving(false); }
  };

  const handleComplete = async (id: string) => {
    setError("");
    try {
      const response = await fetch("/api/v1/reminders/" + encodeURIComponent(id), {
        credentials: "include", method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "COMPLETED" }),
      });
      if (!response.ok) throw new Error();
      load();
    } catch { setError("Could not complete this reminder. Please try again."); }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6 text-white">
      <h1 className="text-2xl font-bold tracking-tight">Personal Reminders</h1>

      <form onSubmit={handleCreate} className="bg-[#111111] border border-white/10 rounded-2xl p-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-end">
        <label className="grid min-w-0 gap-1.5 text-sm">Reminder title<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Reminder title..." required className="min-w-0 w-full bg-[#1a1a1a] border border-white/10 px-4 py-2 rounded-xl text-sm" />
        </label>
        <label className="grid min-w-0 gap-1.5 text-sm">Due date and time<input type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} required className="w-full min-w-0 bg-[#1a1a1a] border border-white/10 px-4 py-2 rounded-xl text-sm" />
        </label>
        <button disabled={saving} type="submit" className="min-h-11 bg-emerald-800 hover:bg-emerald-700 px-4 py-2 rounded-xl text-sm font-medium">{saving ? "Saving…" : "Add reminder"}</button>
      </form>

      {error && <p role="alert" className="text-sm text-amber-300">{error}</p>}
      <div className="space-y-3">
        {loading ? <p className="text-gray-500">Loading reminders...</p> : !error && reminders.length === 0 ? <p className="text-gray-300">No reminders yet.</p> : reminders.map((r) => (
          <div key={r.id} className="bg-[#111111] border border-white/10 p-4 rounded-xl flex gap-3 flex-wrap justify-between items-center">
            <div className="min-w-0 break-words">
              <p className={`font-semibold ${r.status === "COMPLETED" ? "line-through text-gray-500" : "text-white"}`}>{r.title}</p>
              <p className="text-xs text-gray-400">Due: {new Date(r.dueAt).toLocaleString()}</p>
            </div>
            {r.status === "PENDING" && (
              <button onClick={() => handleComplete(r.id)} className="px-3 py-1 bg-green-600/20 text-green-400 rounded-lg text-xs">Complete</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
