"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import * as m from "framer-motion/m";
import {
  Award,
  Download,
  Copy,
  Check,
  Calendar,
  Search,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { PageHeader } from "@/components/employee/PageHeader";

interface CertificateItem {
  id: string;
  certificateCode: string;
  title: string;
  category: string;
  description?: string | null;
  fileName: string;
  mimeType: string;
  issuedAt: string;
  createdAt: string;
  issuedBy?: {
    id: string;
    name: string;
    email: string;
  } | null;
}

const CATEGORIES = [
  { key: "ALL", label: "All Credentials" },
  { key: "INTERNSHIP", label: "Internship" },
  { key: "APPRECIATION", label: "Appreciation" },
  { key: "TRAINING", label: "Training" },
  { key: "EXPERIENCE", label: "Experience" },
  { key: "GENERAL", label: "General" },
];

export default function EmployeeCertificatesPage() {
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const fetchCertificates = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory !== "ALL") params.set("category", selectedCategory);

      const res = await fetch(`/api/v1/employee/certificates?${params.toString()}`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setCertificates(data.certificates || []);
      }
    } catch (err) {
      console.error("Failed to load certificates:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleDownload = async (certId: string) => {
    try {
      setDownloadingId(certId);
      const res = await fetch(`/api/v1/employee/certificates/${certId}/download`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        if (data.downloadUrl) {
          window.open(data.downloadUrl, "_blank", "noopener,noreferrer");
        } else {
          alert("Download link not available.");
        }
      } else {
        alert("Unable to generate download link.");
      }
    } catch {
      alert("Error initiating certificate download.");
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredCertificates = useMemo(() => {
    if (!search.trim()) return certificates;
    const q = search.toLowerCase();
    return certificates.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.certificateCode.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q))
    );
  }, [certificates, search]);

  return (
    <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto pb-24">
      {/* Page Header */}
      <PageHeader
        title="My Certificates & Credentials"
        subtitle="Access, download, and verify your official Axivon Technologies certifications and internship credentials."
        icon={Award}
      />

      {/* Info Banner */}
      <div className="p-4 sm:p-5 rounded-xl bg-[#111215] border border-white/[0.07] flex items-start gap-4 shadow-xs">
        <div className="p-2.5 rounded-lg bg-[#18191D] border border-white/[0.08] text-neutral-300 shrink-0 mt-0.5">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="text-sm">
          <h3 className="font-semibold text-[#F4F4F5] flex items-center gap-2">
            Authentic Digital Credentials
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#18191D] text-[#A1A1AA] border border-white/[0.08]">
              Verified
            </span>
          </h3>
          <p className="text-[#A1A1AA] mt-1 leading-relaxed text-xs">
            Every certificate issued here carries an immutable, unique Certificate ID (e.g., <code className="text-[#F4F4F5] font-mono text-xs">AXV-CERT-YYYY-XXXX</code>). You can reference this credential code on your LinkedIn profile, portfolio, and resume as proof of verified tenure and achievements at Axivon Technologies.
          </p>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            placeholder="Search credentials by title, code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#0B0C0F] border border-white/[0.08] rounded-lg text-xs text-[#F4F4F5] placeholder-neutral-500 focus:outline-hidden focus:border-white/20 transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat.key
                  ? "bg-white/[0.08] text-white border border-white/[0.14]"
                  : "bg-[#111215] text-[#A1A1AA] hover:text-white border border-white/[0.07]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-[#71717A]">
          <Loader2 className="w-8 h-8 animate-spin text-neutral-400 mb-3" />
          <p className="text-xs">Loading your credentials...</p>
        </div>
      ) : filteredCertificates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center px-4 bg-[#111215] border border-white/[0.07] rounded-xl">
          <div className="w-14 h-14 rounded-xl bg-[#18191D] border border-white/[0.08] flex items-center justify-center text-neutral-300 mb-4">
            <Award className="w-7 h-7" />
          </div>
          <h3 className="text-base font-semibold text-[#F4F4F5]">No Certificates Found</h3>
          <p className="text-xs text-[#A1A1AA] max-w-md mt-1">
            {search || selectedCategory !== "ALL"
              ? "No certificates match your current search or category filter."
              : "You have not been issued any certificates yet. Official credentials issued by management will automatically appear here."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCertificates.map((cert) => {
            const isDownloading = downloadingId === cert.id;

            return (
              <m.div
                key={cert.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#111215] border border-white/[0.07] hover:border-white/[0.14] rounded-xl p-5 flex flex-col justify-between transition-colors group shadow-xs"
              >
                <div className="space-y-4">
                  {/* Top Bar: Icon + Category Badge */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="p-2.5 rounded-lg border border-white/[0.08] bg-[#18191D] text-neutral-300">
                      <Award className="w-5 h-5" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono uppercase tracking-wider border border-white/[0.08] bg-[#18191D] text-neutral-300">
                      {cert.category}
                    </span>
                  </div>

                  {/* Title & Scope */}
                  <div>
                    <h3 className="text-base font-semibold text-[#F4F4F5] group-hover:text-white transition-colors line-clamp-2">
                      {cert.title}
                    </h3>
                    {cert.description && (
                      <p className="text-xs text-[#A1A1AA] mt-2 line-clamp-3 leading-relaxed">
                        {cert.description}
                      </p>
                    )}
                  </div>

                  {/* Certificate ID Pill with Copy */}
                  <div className="p-2.5 rounded-lg bg-[#0B0C0F] border border-white/[0.08] flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-mono tracking-wider text-[#71717A]">
                        Certificate ID
                      </p>
                      <p className="font-mono text-xs font-medium text-[#F4F4F5] mt-0.5 tabular-nums">
                        {cert.certificateCode}
                      </p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(cert.certificateCode)}
                      className="p-1.5 rounded-md text-[#71717A] hover:text-[#F4F4F5] hover:bg-white/[0.05] transition-colors cursor-pointer"
                      title="Copy Certificate ID"
                    >
                      {copiedCode === cert.certificateCode ? (
                        <Check className="w-4 h-4 text-[#34D399]" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Issue Date Info */}
                  <div className="flex items-center justify-between text-xs text-[#A1A1AA] pt-1">
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#71717A]" />
                      {new Date(cert.issuedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    {cert.issuedBy && (
                      <span className="text-[11px] text-[#71717A] truncate max-w-[140px]">
                        By {cert.issuedBy.name}
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom Action Button */}
                <div className="pt-4 mt-4 border-t border-white/[0.07]">
                  <button
                    onClick={() => handleDownload(cert.id)}
                    disabled={isDownloading}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#09090B] font-medium text-xs transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
                  >
                    {isDownloading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Generating Download Link...
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        View / Download Certificate
                      </>
                    )}
                  </button>
                </div>
              </m.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
