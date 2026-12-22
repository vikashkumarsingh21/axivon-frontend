"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Mail,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { CONTACT_CONFIG } from "@/config/contact";
import { getClientApiUrl } from "@/lib/public-api-cache";

export interface CareerJobRecord {
  id: string;
  slug?: string;
  title: string;
  department?: string;
  type?: string;
  employmentType?: string;
  workMode?: string;
  workArrangement?: string;
  location?: string;
  experience?: string;
  experienceLevel?: string;
  shortDescription?: string;
  summary?: string;
  roleOverview?: string;
  description?: string;
  responsibilities?: string[];
  qualifications?: string[];
  skills?: string[];
  stipend?: string;
  deadline?: string;
  isFeatured?: boolean;
}

interface CareersWorkbenchClientProps {
  initialJobs: CareerJobRecord[];
  heroTitle?: string;
  heroDescription?: string;
}

function normalizeJob(j: CareerJobRecord) {
  return {
    id: j.id,
    slug: j.slug,
    title: j.title,
    department: j.department || "Engineering",
    type: j.type || j.employmentType || "Internship",
    workMode: j.workMode || j.workArrangement || "Remote",
    location: j.location || "Remote · Pan-India",
    experience: j.experience || j.experienceLevel || "0–1 Years",
    shortDescription: j.shortDescription || j.summary || "",
    roleOverview: j.roleOverview || j.description || j.summary || "",
    responsibilities: Array.isArray(j.responsibilities) ? j.responsibilities : [],
    qualifications: Array.isArray(j.qualifications) ? j.qualifications : [],
    skills: Array.isArray(j.skills) ? j.skills : [],
    stipend: j.stipend,
    deadline: j.deadline,
    isFeatured: Boolean(j.isFeatured),
  };
}

function FirstPrinciplesSketch() {
  return (
    <svg
      width="220"
      height="136"
      viewBox="0 0 220 136"
      fill="none"
      aria-hidden="true"
      className="h-auto w-full"
    >
      {/* Subtle isometric desk base */}
      <polygon points="110,124 202,78 110,32 18,78" fill="#E6E0D5" stroke="#C5BEB1" strokeWidth="1" />
      <polygon points="18,78 110,124 110,130 18,84" fill="#D5CCC0" />
      <polygon points="110,124 202,78 202,84 110,130" fill="#C4B9A6" />
      {/* Open engineering notebook */}
      <polygon points="108,94 148,74 126,63 86,83" fill="#FFFFFF" stroke="#8F8577" strokeWidth="0.9" />
      <polygon points="86,83 126,63 108,54 68,74" fill="#FAF8F4" stroke="#8F8577" strokeWidth="0.9" />
      <line x1="82" y1="73" x2="104" y2="62" stroke="#7D4A2F" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="90" y1="77" x2="112" y2="66" stroke="#525754" strokeWidth="1" strokeLinecap="round" />
      <line x1="102" y1="83" x2="128" y2="70" stroke="#2F4F46" strokeWidth="1.2" strokeLinecap="round" />
      {/* Ruler */}
      <polygon points="140,88 182,67 176,64 134,85" fill="#FBF9F4" stroke="#9A5B3A" strokeWidth="0.9" />
      {/* Pencil cup */}
      <rect x="46" y="42" width="16" height="22" rx="2" fill="#FFFFFF" stroke="#8F8577" strokeWidth="0.9" />
      <line x1="51" y1="42" x2="48" y2="28" stroke="#9A5B3A" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="56" y1="42" x2="58" y2="25" stroke="#2F4F46" strokeWidth="2.2" strokeLinecap="round" />
      {/* Drafting compass */}
      <line x1="138" y1="34" x2="124" y2="60" stroke="#525754" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="138" y1="34" x2="152" y2="54" stroke="#525754" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="138" cy="34" r="3" fill="#2F4F46" />
    </svg>
  );
}

const PROCESS_STEPS = [
  { num: "1", label: "Apply" },
  { num: "2", label: "Technical Review" },
  { num: "3", label: "Team Interview" },
  { num: "4", label: "Role Confirmed" },
] as const;

export function CareersWorkbenchClient({
  initialJobs,
  heroTitle,
  heroDescription,
}: CareersWorkbenchClientProps) {
  const [jobs, setJobs] = useState<CareerJobRecord[]>(initialJobs);
  const [selectedType, setSelectedType] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeJobModal, setActiveJobModal] = useState<ReturnType<typeof normalizeJob> | null>(
    null
  );
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeJobModal) {
        setActiveJobModal(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeJobModal]);

  const normalizedJobs = useMemo(() => jobs.map(normalizeJob), [jobs]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return normalizedJobs.filter((job) => {
      const normalizedType = job.type.toLowerCase();
      const matchesType =
        selectedType === "All" ||
        (selectedType === "Full-Time" && normalizedType.includes("full")) ||
        (selectedType === "Internship" && normalizedType.includes("intern")) ||
        normalizedType === selectedType.toLowerCase();

      const matchesQuery =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.department.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.skills.some((s) => s.toLowerCase().includes(q));

      return matchesType && matchesQuery;
    });
  }, [normalizedJobs, selectedType, searchQuery]);

  const handleApplyClick = (jobId: string, jobTitle: string) => {
    setActiveJobModal(null);
    window.dispatchEvent(
      new CustomEvent("axivon:select-career-post", {
        detail: { jobId, title: jobTitle },
      })
    );
    const formSection = document.getElementById("apply-form");
    if (formSection) {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      formSection.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    }
  };

  const handleRetryFetch = async () => {
    setRetrying(true);
    setRetryError(null);
    try {
      const res = await fetch(getClientApiUrl("/api/v1/public/careers/jobs"), {
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data?.jobs)) throw new Error("Unexpected jobs response");
      setJobs(data.jobs);
    } catch {
      setRetryError("Could not refresh open positions. Please try again in a moment.");
    } finally {
      setRetrying(false);
    }
  };

  return (
    <section className="mx-auto max-w-[90rem] px-5 pt-12 pb-16 sm:px-8 sm:pt-16 lg:px-10">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Main Left Column */}
        <div className="lg:col-span-9">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
            01 · Careers &amp; Opportunities — Join Our Engineering Team
          </p>

          <h1
            className="mt-4 text-[2.55rem] font-semibold leading-[1.04] tracking-[-0.025em] text-[#181715] sm:text-5xl lg:text-[3.5rem]"
            style={{
              fontFamily:
                'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
            }}
          >
            {heroTitle || "Build real systems with us."}
          </h1>

          <p className="mt-4 max-w-[60ch] text-base leading-[1.68] text-[#33302B]">
            {heroDescription ||
              "We are looking for engineers, designers, and systems thinkers who value clean code, full ownership, and direct problem-solving. No artificial bureaucracy, just dependable software."}
          </p>

          {/* Filter Pills + Search Toolbar */}
          <div
            id="open-positions"
            className="mt-8 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center"
          >
            <div
              role="group"
              aria-label="Filter positions by employment type"
              className="flex flex-wrap items-center gap-2"
            >
              {["All", "Full-Time", "Internship"].map((pill) => {
                const active = selectedType === pill;
                return (
                  <button
                    key={pill}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedType(pill)}
                    className={`min-h-[36px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] ${
                      active
                        ? "border-[#2F4F46] bg-[#2F4F46] text-[#F7F6F2]"
                        : "border-[#DDD6C8] bg-[#FFFFFF] text-[#33302B] hover:border-[#B8AF9F]"
                    }`}
                  >
                    {pill}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:w-56 sm:flex-none">
                <label htmlFor="careers-search-input" className="sr-only">
                  Search open positions
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#525754]"
                  aria-hidden="true"
                />
                <input
                  id="careers-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search positions..."
                  className="w-full rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] py-2 pr-3 pl-9 text-xs text-[#181715] placeholder:text-[#525754] transition-colors focus:border-[#2F4F46] focus:outline-none focus:ring-2 focus:ring-[#2F4F46]/20"
                />
              </div>

              <span
                aria-live="polite"
                className="font-mono text-[11px] text-[#525754] whitespace-nowrap"
              >
                Showing {filteredJobs.length} open{" "}
                {filteredJobs.length === 1 ? "position" : "positions"}
              </span>
            </div>
          </div>

          {/* Horizontal Matte Listing Rows (or Honest Empty/Retry State) */}
          <div className="mt-6 space-y-4">
            {jobs.length === 0 ? (
              <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-8 text-center sm:p-10">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#C3D3CD] bg-[#EBF1EE] text-[#2F4F46]">
                  <Briefcase className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-heading text-lg font-semibold text-[#181715]">
                  No open positions listed right now
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#525754]">
                  We only display verified active roles from our recruiting database. You
                  can refresh the feed or send your profile directly to our team.
                </p>
                {retryError && (
                  <p role="alert" className="mt-3 text-xs font-medium text-[#7D4A2F]">
                    {retryError}
                  </p>
                )}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={retrying}
                    onClick={handleRetryFetch}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DDD6C8] bg-[#EFECE4] px-4 py-2 text-xs font-semibold text-[#181715] transition-colors hover:border-[#2F4F46] disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`}
                      aria-hidden="true"
                    />
                    <span>{retrying ? "Refreshing…" : "Refresh Positions"}</span>
                  </button>
                  <a
                    href={`mailto:${CONTACT_CONFIG.email}?subject=Speculative%20Application%20-%20Axivon%20Careers`}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-5 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37]"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Email Your Resume</span>
                  </a>
                </div>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-8 text-center">
                <p className="text-sm font-medium text-[#181715]">
                  No positions match your current filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedType("All");
                    setSearchQuery("");
                  }}
                  className="mt-4 inline-flex min-h-[38px] items-center rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-4 py-1.5 text-xs font-semibold text-[#F7F6F2]"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              filteredJobs.map((job, idx) => {
                const isIntern = job.type.toLowerCase().includes("intern");
                const indexNum = String(idx + 1).padStart(2, "0");

                return (
                  <article
                    key={job.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-5 transition-colors hover:border-[#B8AF9F] sm:flex-row sm:items-center sm:p-6"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-heading text-lg font-semibold tracking-[-0.015em] text-[#181715]">
                          <button
                            type="button"
                            onClick={() => setActiveJobModal(job)}
                            className="text-left transition-colors hover:text-[#2F4F46] focus-visible:outline-none focus-visible:underline"
                          >
                            {job.title}
                          </button>
                        </h2>
                        <span className="rounded bg-[#F6ECE5] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#7D4A2F]">
                          {indexNum}
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span
                          className={`rounded-md border px-2.5 py-0.5 font-semibold ${
                            isIntern
                              ? "border-[#DEC7B7] bg-[#F6ECE5] text-[#7D4A2F]"
                              : "border-[#C3D3CD] bg-[#EBF1EE] text-[#2F4F46]"
                          }`}
                        >
                          {job.type}
                        </span>
                        <span className="rounded-md border border-[#DFDDD6] bg-[#EFECE4] px-2.5 py-0.5 text-[#33302B]">
                          {job.location}
                        </span>
                        {job.skills.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md border border-[#DFDDD6] bg-[#FAF8F4] px-2 py-0.5 font-mono text-[10px] text-[#525754]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F4F46]">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full bg-[#2F4F46]"
                        />
                        <span>Open · Immediate</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => handleApplyClick(job.id, job.title)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-4 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2"
                      >
                        <span>Apply Now</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* 03 / Application Process Strip */}
          <div className="mt-10 border-t border-[#DFDDD6] pt-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525754]">
              03 / The Application Process ↓
            </p>
            <ol className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-[#181715]">
              {PROCESS_STEPS.map((step, idx) => (
                <li key={step.num} className="inline-flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#7D4A2F]">
                    {step.num}.
                  </span>
                  <span>{step.label}</span>
                  {idx < PROCESS_STEPS.length - 1 && (
                    <ArrowRight
                      className="ml-2 h-3.5 w-3.5 text-[#B8AF9F]"
                      aria-hidden="true"
                    />
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right Sidebar Rail: 02 / WHY AXIVON */}
        <aside
          aria-labelledby="why-axivon-heading"
          className="rounded-xl border border-[#DDD6C8] bg-[#EFECE4] p-6 lg:sticky lg:top-24 lg:col-span-3"
        >
          <p
            id="why-axivon-heading"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525754]"
          >
            02 / Why Axivon
          </p>

          <dl className="mt-5 divide-y divide-[#DDD6C8] text-xs leading-relaxed">
            <div className="pb-4">
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7D4A2F]">
                01 // True Engineering Ownership
              </dt>
              <dd className="mt-1 font-medium text-[#181715]">
                Work directly on production systems with clean Git workflows.
              </dd>
            </div>
            <div className="py-4">
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7D4A2F]">
                02 // Direct Collaboration
              </dt>
              <dd className="mt-1 font-medium text-[#181715]">
                Small engineering pods, zero middle management friction.
              </dd>
            </div>
            <div className="pt-4">
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7D4A2F]">
                03 // Modern Stack Only
              </dt>
              <dd className="mt-1 text-[#33302B]">
                React, Next.js, Node.js, PostgreSQL, Prisma, Cloudflare Workers.
              </dd>
            </div>
          </dl>

          <figure className="mt-6 rounded-lg border border-[#DDD6C8] bg-[#F6F3EC] p-3">
            <FirstPrinciplesSketch />
            <figcaption className="mt-2 font-mono text-[10px] text-[#525754]">
              Fig. 02 — Built from first principles
            </figcaption>
          </figure>
        </aside>
      </div>

      {/* Role Details Modal */}
      {activeJobModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="job-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181715]/50 p-4"
          onClick={() => setActiveJobModal(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#EAE5DA] pb-4">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D4A2F]">
                  {activeJobModal.type} · {activeJobModal.location}
                </p>
                <h2
                  id="job-modal-title"
                  className="mt-1 font-heading text-2xl font-semibold text-[#181715]"
                >
                  {activeJobModal.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close role details"
                onClick={() => setActiveJobModal(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DDD6C8] text-[#525754] hover:text-[#181715]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-sm leading-relaxed text-[#33302B]">
              {activeJobModal.roleOverview && <p>{activeJobModal.roleOverview}</p>}

              {activeJobModal.responsibilities.length > 0 && (
                <div>
                  <h3 className="font-heading text-sm font-semibold text-[#181715]">
                    Responsibilities
                  </h3>
                  <ul className="mt-2 space-y-1.5">
                    {activeJobModal.responsibilities.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs sm:text-sm">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2F4F46]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeJobModal.qualifications.length > 0 && (
                <div>
                  <h3 className="font-heading text-sm font-semibold text-[#181715]">
                    Qualifications
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs sm:text-sm">
                    {activeJobModal.qualifications.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE5DA] pt-4">
              {activeJobModal.slug && (
                <Link
                  href={`/careers/${activeJobModal.slug}`}
                  className="text-xs font-semibold text-[#525754] underline underline-offset-4 hover:text-[#181715]"
                >
                  Open full role page
                </Link>
              )}
              <button
                type="button"
                onClick={() => handleApplyClick(activeJobModal.id, activeJobModal.title)}
                className="ml-auto inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-5 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37]"
              >
                <span>Apply for This Role</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
