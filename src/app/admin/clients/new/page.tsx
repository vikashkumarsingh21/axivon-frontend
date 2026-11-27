"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  UserPlus,
  Building2,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  DollarSign,
  FileText,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  MapPin,
  Receipt,
  Layers,
} from "lucide-react";
import {
  SERVICE_TYPE_LABELS,
  CLIENT_STATUS_LABELS,
  PROJECT_STATUS_LABELS,
} from "@/lib/clients/client-service";
import { ClientSource, ClientStatus, ProjectStatus, ServiceType } from "@/types/client-enums";

export default function NewClientPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [address, setAddress] = useState("");
  const [gstNumber, setGstNumber] = useState("");

  // Admin Intake Settings
  const [status, setStatus] = useState<ClientStatus>("QUALIFIED");
  const [source, setSource] = useState<ClientSource>("MANUAL_ADMIN");
  const [assignedSalesRep, setAssignedSalesRep] = useState("Direct Sales / Founder Desk");

  // Project Fields
  const [createProject, setCreateProject] = useState(true);
  const [serviceType, setServiceType] = useState<ServiceType>("WEB_DEV");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectStatus, setProjectStatus] = useState<ProjectStatus>("INQUIRY");
  const [quotedAmount, setQuotedAmount] = useState("");
  const [startDate, setStartDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  // Initial Internal Note
  const [initialNote, setInitialNote] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!fullName.trim()) {
      setErrorMsg("Full Name is required.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg("A valid email address is required.");
      return;
    }
    if (!phone.trim()) {
      setErrorMsg("Phone number is required.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        companyName: companyName.trim() || undefined,
        address: address.trim() || undefined,
        gstNumber: gstNumber.trim().toUpperCase() || undefined,
        status,
        source,
        createProject,
        ...(createProject
          ? {
              serviceType,
              projectTitle:
                projectTitle.trim() ||
                (companyName
                  ? `${companyName.trim()} — ${SERVICE_TYPE_LABELS[serviceType]}`
                  : `${fullName.trim()} — ${SERVICE_TYPE_LABELS[serviceType]}`),
              projectStatus,
              quotedAmount: quotedAmount ? parseFloat(quotedAmount.replace(/[^0-9.]/g, "")) : 0,
              currency: "INR",
              startDate: startDate || undefined,
              dueDate: dueDate || undefined,
              projectDescription: projectDescription.trim() || undefined,
            }
          : {}),
        notes: initialNote.trim()
          ? `[Intake Note / Assigned to: ${assignedSalesRep}] ${initialNote.trim()}`
          : assignedSalesRep
          ? `Client manually onboarded. Assigned to: ${assignedSalesRep}.`
          : undefined,
      };

      const res = await fetch("/api/v1/admin/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to create client.");
      }

      // Navigate to the newly created client detail view
      router.push(`/admin/clients/${json.data.id}`);
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-24">
      {/* ─── Breadcrumb & Header ─── */}
      <div className="flex items-center gap-2 text-xs text-neutral-400">
        <Link href="/admin/clients" className="hover:text-white transition-colors">
          Clients Directory
        </Link>
        <span>/</span>
        <span className="text-white font-medium">Add Client</span>
      </div>

      <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/[0.07]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <UserPlus className="w-5 h-5 text-neutral-300" />
            <span>Manual Client &amp; Project Intake</span>
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            Manually create a client record and initialize their project scope without requiring a public form submission.
          </p>
        </div>

        <Link
          href="/admin/clients"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-neutral-300 bg-[#18191D] hover:bg-[#22242A] border border-white/[0.08] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to List</span>
        </Link>
      </div>

      {/* Error alert */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Unable to save client</p>
            <p className="text-xs text-red-300 mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ─── SECTION 1: Client Profile Details ─── */}
        <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-white/[0.07]">
            <Building2 className="w-4 h-4 text-neutral-300" />
            <h2 className="text-base font-semibold text-white">Client &amp; Contact Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Full Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Email Address <span className="text-red-400">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. rahul@company.com"
                className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Phone Number <span className="text-red-400">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 98765 43210"
                className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Company Name <span className="text-xs text-neutral-500">(Optional)</span>
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Acme Innovations Pvt Ltd"
                className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Billing / Office Address <span className="text-xs text-neutral-500">(Optional)</span>
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Floor 4, Cyber City, Gurugram, HR, India"
                className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                GSTIN / Tax Registration <span className="text-xs text-neutral-500">(Optional)</span>
              </label>
              <input
                type="text"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
                placeholder="e.g. 07AAAAA0000A1Z5"
                className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20 uppercase font-mono"
              />
            </div>
          </div>
        </div>

        {/* ─── SECTION 2: Admin Intake & Governance Settings ─── */}
        <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-white/[0.07]">
            <ShieldCheck className="w-4 h-4 text-neutral-300" />
            <h2 className="text-base font-semibold text-white">Admin Intake &amp; Governance</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
              Admin Only
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Initial Client Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ClientStatus)}
                className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/20"
              >
                {Object.entries(CLIENT_STATUS_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Source Channel
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as ClientSource)}
                className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/20"
              >
                <option value="MANUAL_ADMIN">Manual Admin Entry</option>
                <option value="PARTNER_REFERRAL">Partner / Broker Referral</option>
                <option value="WEBSITE_FORM">Website Form (Historical/Manual Import)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Assigned Sales Rep / Owner
              </label>
              <input
                type="text"
                value={assignedSalesRep}
                onChange={(e) => setAssignedSalesRep(e.target.value)}
                placeholder="e.g. Sales Desk / Founder"
                className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
              />
            </div>
          </div>
        </div>

        {/* ─── SECTION 3: Linked Project Setup (Optional) ─── */}
        <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-neutral-300" />
              <h2 className="text-base font-semibold text-white">Linked Project Details</h2>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-400">
              <input
                type="checkbox"
                checked={createProject}
                onChange={(e) => setCreateProject(e.target.checked)}
                className="rounded border-white/20 text-white focus:ring-0 bg-[#18191D] w-4 h-4"
              />
              <span>Create project in same step</span>
            </label>
          </div>

          {createProject && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Service Type Needed
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value as ServiceType)}
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/20"
                  >
                    {Object.entries(SERVICE_TYPE_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Initial Project Status
                  </label>
                  <select
                    value={projectStatus}
                    onChange={(e) => setProjectStatus(e.target.value as ProjectStatus)}
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/20"
                  >
                    {Object.entries(PROJECT_STATUS_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Project Title <span className="text-xs text-neutral-500">(Leave blank to auto-generate)</span>
                  </label>
                  <input
                    type="text"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder={
                      companyName
                        ? `${companyName} — ${SERVICE_TYPE_LABELS[serviceType]}`
                        : `${fullName || "Client"} — ${SERVICE_TYPE_LABELS[serviceType]}`
                    }
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Quoted Amount (INR)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-neutral-400">
                      ₹
                    </span>
                    <input
                      type="number"
                      value={quotedAmount}
                      onChange={(e) => setQuotedAmount(e.target.value)}
                      placeholder="e.g. 75000"
                      className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl pl-8 pr-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20 tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                      Target Due Date
                    </label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Project Scope / Requirements Summary
                  </label>
                  <textarea
                    rows={3}
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                    placeholder="Enter project deliverables, technology stack requirements, or client brief..."
                    className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl p-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ─── SECTION 4: Initial Admin Note ─── */}
        <div className="bg-[#111215] border border-white/[0.07] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-white/[0.07]">
            <FileText className="w-4 h-4 text-neutral-300" />
            <h2 className="text-base font-semibold text-white">Internal Admin Note</h2>
            <span className="text-xs text-neutral-400">(Recorded on client timeline)</span>
          </div>

          <div>
            <textarea
              rows={3}
              value={initialNote}
              onChange={(e) => setInitialNote(e.target.value)}
              placeholder="e.g. Connected via direct call. Client requested rapid proposal by Friday. Budget is approved for Phase 1."
              className="w-full bg-[#18191D] border border-white/[0.08] rounded-xl p-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/20"
            />
          </div>
        </div>

        {/* ─── Form Action Buttons ─── */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <Link
            href="/admin/clients"
            className="px-5 py-2.5 rounded-xl border border-white/[0.08] bg-[#18191D] text-sm font-medium text-neutral-300 hover:text-white transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] text-sm font-medium disabled:opacity-50 transition-colors"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-neutral-400 border-t-neutral-900 rounded-full animate-spin" />
                <span>Creating Client...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Client &amp; Project</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
