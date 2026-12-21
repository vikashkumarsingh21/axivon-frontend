"use client";

import { useEffect, useState, use } from "react";
import {
  FileText,
  Download,
  CheckCircle2,
  AlertCircle,
  Clock,
  Building2,
  Mail,
  Phone,
  ShieldCheck,
  Send,
  Upload,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Lock,
} from "lucide-react";

interface ContractData {
  id: string;
  signToken: string;
  status: "DRAFT" | "SENT" | "VIEWED" | "SIGNED" | "DECLINED" | "EXPIRED";
  templateUsed: string;
  pdfUrl: string;
  paymentTerms?: string;
  paymentRequest?: {
    id: string;
    token: string;
    label: string;
    amount: number;
    currency: string;
    status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED";
    gateway: "RAZORPAY" | "STRIPE";
    paidAt?: string | null;
    gatewayPaymentId?: string | null;
    gatewayLinkUrl?: string | null;
    payUrl: string;
    invoice?: {
      id: string;
      invoiceNumber: string;
      pdfUrl: string;
    } | null;
  } | null;
  signedPdfUrl?: string | null;
  sentAt?: string | null;
  signedAt?: string | null;
  signerName?: string | null;
  signerEmail?: string | null;
  signatureMethod?: "UPLOAD_SIGNED_COPY" | "E_SIGN_PROVIDER" | null;
  expiresAt?: string | null;
  createdAt: string;
  client: {
    fullName: string;
    companyName?: string | null;
    email: string;
    phone: string;
    address?: string | null;
    gstNumber?: string | null;
  } | null;
  project: {
    id: string;
    title: string;
    description?: string | null;
    serviceType: string;
    quotedAmount: number;
    currency: string;
    startDate?: string | null;
    dueDate?: string | null;
  };
}

export default function ContractReviewSignPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);

  const [loading, setLoading] = useState(true);
  const [contract, setContract] = useState<ContractData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Signing form state
  const [signerName, setSignerName] = useState("");
  const [signerEmail, setSignerEmail] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [signingOnline, setSigningOnline] = useState(false);
  const [signSuccess, setSignSuccess] = useState<string | null>(null);

  // Upload copy state
  const [activeTab, setActiveTab] = useState<"online" | "upload">("online");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const fetchContract = async (options?: { silent?: boolean }) => {
    try {
      if (!options?.silent) setLoading(true);
      setError(null);
      const res = await fetch(`/api/contracts/${token}`, { cache: "no-store" });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || json.error?.message || json.error || "Failed to load contract agreement.");
      }

      setContract(json.data);
      if (json.data.client) {
        setSignerName((prev) => prev || json.data.client.fullName || "");
        setSignerEmail((prev) => prev || json.data.client.email || "");
      }
    } catch (err: any) {
      if (!options?.silent) {
        setError(err.message || "Failed to load agreement.");
      }
    } finally {
      if (!options?.silent) setLoading(false);
    }
  };

  useEffect(() => {
    void fetchContract();
  }, [token]);

  // Keep paymentRequest status synchronized cleanly when returning from Razorpay/payment tab
  useEffect(() => {
    if (contract?.paymentRequest?.status !== "PENDING") return;
    const onResume = () => {
      if (document.visibilityState && document.visibilityState !== "visible") return;
      void fetchContract({ silent: true });
    };
    window.addEventListener("focus", onResume);
    document.addEventListener("visibilitychange", onResume);
    return () => {
      window.removeEventListener("focus", onResume);
      document.removeEventListener("visibilitychange", onResume);
    };
  }, [contract?.paymentRequest?.status, token]);

  const handleOnlineSign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsAccepted) {
      setError("Please confirm acceptance of agreement terms before proceeding.");
      return;
    }
    try {
      setSigningOnline(true);
      setError(null);
      const res = await fetch(`/api/contracts/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          signerName,
          signerEmail,
          termsAccepted: true,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || json.error?.message || json.error || "Failed to sign contract.");
      }

      setSignSuccess("Contract signed and recorded.");
      fetchContract();
    } catch (err: any) {
      setError(err.message || "Signing failed.");
    } finally {
      setSigningOnline(false);
    }
  };

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please select a signed contract file to upload.");
      return;
    }

    try {
      setUploading(true);
      setError(null);
      const formData = new FormData();
      formData.append("file", selectedFile);
      if (signerName) formData.append("signerName", signerName);

      const res = await fetch(`/api/contracts/${token}/upload`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || json.error?.message || json.error || "Upload failed.");
      }

      setSignSuccess("Signed contract uploaded successfully. Our team has received your copy.");
      setSelectedFile(null);
      fetchContract();
    } catch (err: any) {
      setError(err.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0D10] text-[#F3F5F7] flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-[#e8a064] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#7E8997]">Retrieving secure contract document...</p>
        </div>
      </div>
    );
  }

  if (error && !contract) {
    return (
      <div className="min-h-screen bg-[#0B0D10] text-[#F3F5F7] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#141820] border border-[#222730] rounded-2xl p-8 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
          <h1 className="text-xl font-bold text-white">Agreement Unavailable</h1>
          <p className="text-sm text-[#7E8997]">{error}</p>
          <p className="text-xs text-[#525E6F]">
            If you believe this is an error, please reach out to <a href="mailto:info@axivontech.in" className="text-[#e8a064] underline">info@axivontech.in</a>.
          </p>
        </div>
      </div>
    );
  }

  if (!contract) return null;

  const isSigned = contract.status === "SIGNED";
  const contractNumber = `AXV-CNT-${contract.id.slice(-6).toUpperCase()}`;

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F3F5F7] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Branding Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#222730] pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#e8a064]" />
              <span className="text-xs uppercase tracking-widest font-bold text-[#e8a064]">
                Axivon Technologies
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Master Services Agreement
            </h1>
            <p className="text-xs text-[#7E8997] font-mono">
              Ref: {contractNumber} • Issued: {new Date(contract.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                isSigned
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                  : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isSigned ? "bg-emerald-400" : "bg-amber-400"}`} />
              {isSigned ? "Executed & Signed" : "Awaiting Client Signature"}
            </span>

            <a
              href={`/api/contracts/${contract.signToken || contract.id}/pdf`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium bg-[#1a202a] hover:bg-[#252c38] text-white border border-[#2a3340] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#e8a064]" />
              <span>Download PDF</span>
            </a>
          </div>
        </div>

        {/* Feedback Banners */}
        {signSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{signSuccess}</span>
          </div>
        )}
        {error && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Signed Status Banner if Already Signed */}
        {isSigned && (
          <div className="bg-[#141820] border border-emerald-500/30 rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-emerald-400 font-semibold text-sm">
              <ShieldCheck className="w-5 h-5" />
              <span>Agreement Successfully Executed</span>
            </div>
            <p className="text-xs sm:text-sm text-[#A7B0BC]">
              This contract was legally confirmed and executed by{" "}
              <strong className="text-white">{contract.signerName || contract.client?.fullName}</strong>
              {contract.signedAt && (
                <> on {new Date(contract.signedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</>
              )}
              .
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={contract.signedPdfUrl || `/api/contracts/${contract.signToken || contract.id}/pdf`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500 text-zinc-950 hover:bg-emerald-400 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>View Executed Contract Copy</span>
              </a>
              <span className="text-xs text-[#7E8997] flex items-center gap-1 font-mono">
                <Lock className="w-3.5 h-3.5" />
                <span>Digitally Sealed &amp; Archived</span>
              </span>
            </div>
          </div>
        )}

        {/* Contract Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Parties */}
          <div className="bg-[#141820] border border-[#222730] rounded-2xl p-6 space-y-4">
            <h2 className="text-xs uppercase tracking-wider font-bold text-[#7E8997]">1. Parties to Agreement</h2>
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[#0e1217] border border-[#1f2530] space-y-1">
                <div className="text-[#e8a064] font-semibold">Service Provider (Agency)</div>
                <div className="text-white font-medium">Axivon Technologies Pvt. Ltd.</div>
                <div className="text-[#7E8997]">Email: info@axivontech.in | Phone: +91 9473263768</div>
                <div className="text-[#525E6F]">Headquarters: India</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0e1217] border border-[#1f2530] space-y-1">
                <div className="text-[#e8a064] font-semibold">Customer (Client)</div>
                <div className="text-white font-medium">
                  {contract.client?.fullName}{" "}
                  {contract.client?.companyName && `(${contract.client.companyName})`}
                </div>
                <div className="text-[#7E8997]">
                  Email: {contract.client?.email || "N/A"} | Phone: {contract.client?.phone || "N/A"}
                </div>
                {contract.client?.gstNumber && (
                  <div className="text-[#525E6F] font-mono">GSTIN: {contract.client.gstNumber}</div>
                )}
              </div>
            </div>
          </div>

          {/* Project & Commercials */}
          <div className="bg-[#141820] border border-[#222730] rounded-2xl p-6 space-y-4">
            <h2 className="text-xs uppercase tracking-wider font-bold text-[#7E8997]">2. Project Deliverables &amp; Terms</h2>
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[#7E8997]">Project Title:</span>
                <p className="text-white font-semibold text-sm">{contract.project.title}</p>
              </div>
              <div>
                <span className="text-[#7E8997]">Service Domain:</span>
                <p className="text-[#F3F5F7] font-medium">{contract.project.serviceType.replace(/_/g, " ")}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#0e1217] border border-[#1f2530] flex items-center justify-between">
                <span className="text-[#7E8997]">Agreed Consideration:</span>
                <span className="text-base font-bold text-emerald-400">
                  {contract.project.currency} {contract.project.quotedAmount.toLocaleString("en-IN")}
                </span>
              </div>
              <div>
                <span className="text-[#7E8997]">Payment Milestones:</span>
                <p className="text-[#A7B0BC] text-xs pt-1">
                  {contract.paymentTerms || "See the payment schedule in the agreement."}
                </p>
              </div>
              {contract.paymentRequest && (
                <div className="p-3.5 rounded-xl bg-[#0e1217] border border-[#1f2530] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#7E8997] font-medium">{contract.paymentRequest.label}</span>
                    {contract.paymentRequest.status === "PAID" ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <CheckCircle2 className="w-3 h-3" />
                        Paid · Payment Confirmed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        <Clock className="w-3 h-3" />
                        {contract.paymentRequest.status}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-white font-semibold">
                      {contract.paymentRequest.currency} {contract.paymentRequest.amount.toLocaleString("en-IN")}
                    </span>
                    {contract.paymentRequest.status === "PAID" ? (
                      <div className="flex items-center gap-2">
                        {contract.paymentRequest.invoice && (
                          <a
                            href={contract.paymentRequest.payUrl}
                            className="text-emerald-400 hover:underline font-medium"
                          >
                            View Receipt ({contract.paymentRequest.invoice.invoiceNumber}) →
                          </a>
                        )}
                      </div>
                    ) : contract.paymentRequest.status === "PENDING" ? (
                      <a
                        href={contract.paymentRequest.payUrl}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#e8a064] text-zinc-950 font-bold hover:bg-[#d69055] transition-colors"
                      >
                        Pay Advance Now
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Project Scope Description */}
        <div className="bg-[#141820] border border-[#222730] rounded-2xl p-6 space-y-3">
          <h2 className="text-xs uppercase tracking-wider font-bold text-[#7E8997]">3. Statement of Work (Scope Summary)</h2>
          <div className="text-xs sm:text-sm text-[#A7B0BC] leading-relaxed whitespace-pre-wrap bg-[#0e1217] p-4 rounded-xl border border-[#1f2530]">
            {contract.project.description ||
              "See the scope in the agreement."}
          </div>
        </div>

        {/* Signature Action Section (Only if NOT signed) */}
        {!isSigned && (
          <div className="bg-[#141820] border border-[#222730] rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#e8a064]" />
                <span>Execute &amp; Sign Agreement</span>
              </h2>
              <p className="text-xs text-[#7E8997] pt-1">
                Choose your preferred method to complete execution: sign directly in your browser or upload a physically signed document.
              </p>
            </div>

            {/* Method Tabs */}
            <div className="flex border-b border-[#222730] gap-4">
              <button
                type="button"
                onClick={() => setActiveTab("online")}
                className={`pb-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === "online"
                    ? "border-[#e8a064] text-[#e8a064]"
                    : "border-transparent text-[#7E8997] hover:text-white"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Option A: E-Sign Online (Recommended)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("upload")}
                className={`pb-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === "upload"
                    ? "border-[#e8a064] text-[#e8a064]"
                    : "border-transparent text-[#7E8997] hover:text-white"
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>Option B: Upload Signed Copy</span>
              </button>
            </div>

            {/* Option A: Online E-Sign Form */}
            {activeTab === "online" && (
              <form onSubmit={handleOnlineSign} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#7E8997] mb-1.5">
                      Authorized Signatory Full Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e1217] border border-[#2a3340] text-sm text-white focus:outline-none focus:border-[#e8a064]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#7E8997] mb-1.5">
                      Signatory Official Corporate Email <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={signerEmail}
                      onChange={(e) => setSignerEmail(e.target.value)}
                      placeholder="e.g. john@company.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e1217] border border-[#2a3340] text-sm text-white focus:outline-none focus:border-[#e8a064]"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#0e1217] border border-[#222730] flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="termsAccept"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-[#e8a064] focus:ring-0 focus:ring-offset-0 cursor-pointer"
                  />
                  <label htmlFor="termsAccept" className="text-xs text-[#A7B0BC] leading-relaxed cursor-pointer">
                    I acknowledge that I am an authorized legal signatory for the Customer organization. I have reviewed
                    the Master Services Agreement terms, scope of work, and commercial milestones, and agree that clicking
                    &ldquo;Confirm &amp; Execute Agreement&rdquo; constitutes a legally binding electronic signature.
                  </label>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs text-[#525E6F] flex items-center gap-1.5 font-mono">
                    <Lock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>256-Bit SSL Encrypted Audit Trail</span>
                  </span>

                  <button
                    type="submit"
                    disabled={signingOnline || !termsAccepted}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-[#e8a064] text-zinc-950 hover:bg-[#d69055] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {signingOnline ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                        <span>Sealing Agreement...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirm &amp; Execute Agreement</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Option B: Upload Physical Signed Document */}
            {activeTab === "upload" && (
              <form onSubmit={handleFileUpload} className="space-y-4">
                <p className="text-xs text-[#A7B0BC]">
                  Download the agreement PDF above, print or sign physically/electronically in your document editor,
                  and upload the signed PDF or high-resolution scan below.
                </p>

                <div className="border-2 border-dashed border-[#2a3340] hover:border-[#e8a064] rounded-2xl p-6 text-center transition-colors">
                  <Upload className="w-8 h-8 text-[#7E8997] mx-auto mb-2" />
                  <input
                    type="file"
                    id="contractUpload"
                    accept=".pdf,image/png,image/jpeg,image/jpg"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <label
                    htmlFor="contractUpload"
                    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1a202a] text-xs font-semibold text-white hover:bg-[#252c38] transition-colors"
                  >
                    <span>Browse Signed File</span>
                  </label>
                  <p className="text-xs text-[#525E6F] pt-2">
                    {selectedFile ? `Selected: ${selectedFile.name} (${(selectedFile.size / 1024).toFixed(0)} KB)` : "PDF, PNG, or JPG (max 5MB)"}
                  </p>
                </div>

                <div className="flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={uploading || !selectedFile}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 text-zinc-950 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {uploading ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                        <span>Uploading Signed Copy...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        <span>Upload Signed Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-xs text-[#525E6F] pt-4 border-t border-[#1f2530]">
          © {new Date().getFullYear()} Axivon Technologies Pvt. Ltd. • All Rights Reserved • Master Services Agreement
        </div>
      </div>
    </div>
  );
}
