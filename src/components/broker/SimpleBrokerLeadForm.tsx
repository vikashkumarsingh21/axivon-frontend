"use client";

import React, { useEffect, useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";
import { BrokerCard } from "./BrokerCard";
import { BrokerButton } from "./BrokerButton";
import { getErrorMessage } from "@/lib/errors/client";
import { fetchCachedJson, invalidateApiCache } from "@/lib/public-api-cache";

interface SimpleLeadItem {
  id: string;
  leadCode: string;
  name: string;
  phone: string;
  email: string;
  companyName?: string | null;
  serviceInterest: string;
  status: string;
  createdAt: string;
  commission?: {
    commissionRate?: number | null;
    commissionAmount?: number;
    status?: string;
  } | null;
}

const SERVICE_TYPES = [
  "Website Development",
  "Mobile App Development",
  "Custom Software Development",
  "E-Commerce Platform",
  "AI / Automation Solution",
  "UI/UX Design",
];

export function SimpleBrokerLeadForm() {
  const [leads, setLeads] = useState<SimpleLeadItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [serviceType, setServiceType] = useState(SERVICE_TYPES[0]);
  const [requirementNote, setRequirementNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const loadLeads = async (force = false) => {
    try {
      setLoadingList(true);
      if (force) invalidateApiCache("/api/v1/broker/leads/simple");
      const json = await fetchCachedJson<any>("/api/v1/broker/leads/simple", {
        ttlMs: 30_000,
        credentials: "include",
      });
      setLeads(json?.data || []);
    } catch {
      // Ignore initial load error
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/broker/leads/simple", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          clientPhone,
          clientEmail,
          businessName,
          serviceType,
          requirementNote,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(getErrorMessage(json));

      setClientName("");
      setClientPhone("");
      setClientEmail("");
      setBusinessName("");
      setRequirementNote("");
      setFeedback({ type: "success", message: json.message || "Client lead submitted!" });
      await loadLeads(true);
    } catch (err: any) {
      setFeedback({ type: "error", message: err?.message || "Failed to submit client lead." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <BrokerCard
        title="Submit New Client Lead"
        subtitle="Fast intake form — automatically tagged with source = BROKER and attributed to your account"
      >
        <div className="space-y-4 text-xs">
          {feedback && (
            <div
              className={`p-3 rounded-lg border flex items-center gap-2 ${
                feedback.type === "success"
                  ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                  : "bg-red-500/10 border-red-500/25 text-red-300"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[#8B94A1] mb-1">Client Name *</label>
                <input
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Rajesh Verma"
                  className="w-full px-3 py-2 rounded-lg bg-[#0E1013] border border-[#22262D] text-[#E6E8EB]"
                />
              </div>
              <div>
                <label className="block text-[#8B94A1] mb-1">Client Phone *</label>
                <input
                  required
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full px-3 py-2 rounded-lg bg-[#0E1013] border border-[#22262D] text-[#E6E8EB]"
                />
              </div>
              <div>
                <label className="block text-[#8B94A1] mb-1">Client Email (optional)</label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="client@company.com"
                  className="w-full px-3 py-2 rounded-lg bg-[#0E1013] border border-[#22262D] text-[#E6E8EB]"
                />
              </div>
              <div>
                <label className="block text-[#8B94A1] mb-1">Business / Shop Name</label>
                <input
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Verma Traders"
                  className="w-full px-3 py-2 rounded-lg bg-[#0E1013] border border-[#22262D] text-[#E6E8EB]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#8B94A1] mb-1">Project / Service Type *</label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0E1013] border border-[#22262D] text-[#E6E8EB]"
              >
                {SERVICE_TYPES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#8B94A1] mb-1">Short Requirement Note</label>
              <textarea
                rows={3}
                value={requirementNote}
                onChange={(e) => setRequirementNote(e.target.value)}
                placeholder="Brief summary of what the client needs..."
                className="w-full px-3 py-2 rounded-lg bg-[#0E1013] border border-[#22262D] text-[#E6E8EB]"
              />
            </div>

            <div className="flex justify-end">
              <BrokerButton type="submit" disabled={submitting} icon={<Send className="w-3.5 h-3.5" />}>
                {submitting ? "Submitting..." : "Submit Client Lead"}
              </BrokerButton>
            </div>
          </form>
        </div>
      </BrokerCard>

      <BrokerCard
        title="My Submitted Client Leads"
        subtitle="Track lead status and commission attribution once converted"
      >
        {loadingList ? (
          <div className="text-xs text-[#8B94A1]">Loading submitted leads...</div>
        ) : leads.length === 0 ? (
          <div className="text-xs text-[#8B94A1]">No client leads submitted yet.</div>
        ) : (
          <div className="overflow-x-auto border border-[#22262D] rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0E1013] text-[#8B94A1] border-b border-[#22262D]">
                <tr>
                  <th className="px-3 py-2">Code</th>
                  <th className="px-3 py-2">Client / Business</th>
                  <th className="px-3 py-2">Service</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Commission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#22262D] text-[#E6E8EB]">
                {leads.map((l) => (
                  <tr key={l.id}>
                    <td className="px-3 py-2 font-mono">{l.leadCode}</td>
                    <td className="px-3 py-2">
                      <div className="font-medium">{l.name}</div>
                      <div className="text-[11px] text-[#8B94A1]">
                        {l.companyName ? `${l.companyName} · ` : ""}{l.phone}
                      </div>
                    </td>
                    <td className="px-3 py-2">{l.serviceInterest}</td>
                    <td className="px-3 py-2">{l.status}</td>
                    <td className="px-3 py-2 font-mono text-[#C2A878]">
                      {l.commission
                        ? `₹${(l.commission.commissionAmount || 0).toLocaleString("en-IN")} (${l.commission.commissionRate ?? 10}%)`
                        : "Pending conversion"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </BrokerCard>
    </div>
  );
}
