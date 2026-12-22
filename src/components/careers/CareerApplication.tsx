"use client";

import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  FileText,
  Code2,
  Link2,
  Globe,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Info,
  Check
} from "lucide-react";
import { RequiredPolicyAcknowledgement } from "@/components/legal/RequiredPolicyAcknowledgement";
import { parseApiResponse, getErrorMessage } from "@/lib/errors/client";
import { toast } from "@/lib/notifications/toast";
import { getClientApiUrl } from "@/lib/public-api-cache";

interface ApplicationFormData {
  fullName: string;
  email: string;
  phone: string;
  position: string;
  jobId?: string;
  location: string;
  experience: string;
  linkedin: string;
  github: string;
  portfolio: string;
  resumeUrl: string;
  coverLetter: string;
}

interface CareerApplicationProps {
  initialJobs?: { id: string; title: string; department?: string }[];
  preselectedJobTitle?: string;
  preselectedJobId?: string;
}

export default function CareerApplication({
  initialJobs,
  preselectedJobTitle,
  preselectedJobId,
}: CareerApplicationProps) {
  const [availableJobs, setAvailableJobs] = useState<{ id: string; title: string }[]>(
    initialJobs || []
  );

  const defaultPosition =
    preselectedJobTitle ||
    (initialJobs && initialJobs[0]?.title) ||
    "";
  const defaultJobId =
    preselectedJobId ||
    (initialJobs && initialJobs[0]?.id) ||
    "";

  const [form, setForm] = useState<ApplicationFormData>({
    fullName: "",
    email: "",
    phone: "",
    position: defaultPosition,
    jobId: defaultJobId,
    location: "",
    experience: "",
    linkedin: "",
    github: "",
    portfolio: "",
    resumeUrl: "",
    coverLetter: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [policyAcknowledged, setPolicyAcknowledged] = useState(false);
  const [policyError, setPolicyError] = useState<string | null>(null);

  // Sync preselected position if props change
  useEffect(() => {
    if (preselectedJobId || preselectedJobTitle) {
      setForm((prev) => ({
        ...prev,
        position: preselectedJobTitle || prev.position,
        jobId: preselectedJobId || prev.jobId,
      }));
    }
  }, [preselectedJobTitle, preselectedJobId]);

  useEffect(() => {
    const onSelectPost = (event: Event) => {
      const detail = (event as CustomEvent<{ jobId?: string; title?: string }>).detail;
      if (!detail?.jobId) return;
      setForm((prev) => ({
        ...prev,
        jobId: detail.jobId,
        position: detail.title || prev.position,
      }));
      setFieldErrors((prev) => {
        if (!prev.position) return prev;
        const next = { ...prev };
        delete next.position;
        return next;
      });
    };
    window.addEventListener("axivon:select-career-post", onSelectPost);
    return () => window.removeEventListener("axivon:select-career-post", onSelectPost);
  }, []);

  const [jobsAttempt, setJobsAttempt] = useState(0);
  const [jobsState, setJobsState] = useState<"loading" | "ready" | "failed">(initialJobs?.length ? "ready" : "loading");

  useEffect(() => {
    if (initialJobs?.length) {
      setAvailableJobs(initialJobs);
      setJobsState("ready");
      return;
    }
    const controller = new AbortController();
    async function loadJobs() {
      setJobsState("loading");
      try {
        const res = await fetch(getClientApiUrl("/api/v1/public/careers/jobs"), {
          signal: controller.signal, cache: "no-store",
        });
        if (!res.ok) throw new Error("Job list unavailable");
        const data = await res.json();
        if (!Array.isArray(data.jobs) || data.jobs.some((job: { id?: string; title?: string } | null) =>
          typeof job?.id !== "string" || typeof job.title !== "string")) throw new Error("Invalid job list");
        if (controller.signal.aborted) return;
        const jobs: { id: string; title: string }[] = data.jobs;
        setAvailableJobs(jobs);
        setForm(prev => {
          const selected = jobs.find(job => job.id === prev.jobId) || jobs[0];
          return { ...prev, jobId: selected?.id || "", position: selected?.title || "" };
        });
        setJobsState("ready");
      } catch {
        if (!controller.signal.aborted) setJobsState("failed");
      }
    }
    void loadJobs();
    return () => controller.abort();
  }, [initialJobs, jobsAttempt]);

  const handleInputChange = (field: keyof ApplicationFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handlePositionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const found = availableJobs.find((j) => j.id === selectedId);
    setForm((prev) => ({
      ...prev,
      jobId: found?.id || selectedId || "",
      position: found?.title || "",
    }));
    if (fieldErrors.position) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.position;
        return next;
      });
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!form.fullName.trim()) {
      errors.fullName = "Full name is required.";
    }

    if (!form.email.trim()) {
      errors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!form.jobId?.trim()) {
      errors.position = "Please select an active job or internship position.";
    }

    if (!form.location.trim()) {
      errors.location = "Location is required.";
    }

    if (!form.resumeUrl.trim()) {
      errors.resumeUrl = "Please provide your Google Drive resume link.";
    } else if (!/^https:\/\/(drive|docs)\.google\.com\//i.test(form.resumeUrl.trim())) {
      errors.resumeUrl = "Please enter a valid Google Drive link (https://drive.google.com/...).";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!validateForm()) {
      return;
    }

    if (!policyAcknowledged) {
      setPolicyError("Please acknowledge the Applicant Privacy Policy before submitting.");
      setErrorMessage("Please acknowledge the Applicant Privacy Policy before submitting.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(getClientApiUrl("/api/v1/public/careers"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          postId: form.jobId,
          jobId: form.jobId,
          privacyPolicyAcknowledged: true,
          policyVersion: "1.0.0",
        }),
      });

      const parsed = await parseApiResponse(response);

      if (!parsed.ok) {
        const msg = parsed.errorMessage || "Failed to submit application. Please try again.";
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }

      setSuccess(true);
      toast.success("Application submitted successfully! Our recruiting team will review your profile.");
      setForm({
        fullName: "",
        email: "",
        phone: "",
        position: defaultPosition,
        jobId: defaultJobId,
        location: "",
        experience: "",
        linkedin: "",
        github: "",
        portfolio: "",
        resumeUrl: "",
            coverLetter: "",
      });
    } catch (err: unknown) {
      const cleanErr = getErrorMessage(err);
      console.error("[Career Application Form]", cleanErr);
      setErrorMessage(cleanErr);
      toast.error(cleanErr);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="apply-form" className="py-16 sm:py-24 bg-[#F6F3EC] border-t border-[#DFDDD6]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF1EE] border border-[#C3D3CD] text-[#2F4F46] font-mono text-[10px] font-semibold uppercase tracking-[0.1em] mb-3">
            <Send className="w-3.5 h-3.5" />
            <span>Apply Now</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold text-[#181715] tracking-tight mb-3">
            Submit Your Application
          </h2>
          <p className="text-sm sm:text-base text-[#33302B] leading-relaxed font-light max-w-xl mx-auto">
            Take the first step toward building your technical career with Axivon. Fill out the application form below.
          </p>
        </div>

        {/* Success Message Card */}
        {success ? (
          <div className="p-8 sm:p-12 rounded-2xl bg-[#FFFFFF] border border-[#C3D3CD] text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#EBF1EE] text-[#2F4F46] border border-[#C3D3CD] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold text-[#181715]">Application Received!</h3>
            <p className="text-sm sm:text-base text-[#33302B] leading-relaxed max-w-lg mx-auto font-light">
              Thank you for applying to Axivon Technologies. Our engineering team reviews applications on a rolling basis. If your profile matches our requirements, we will contact you within 3–7 business days.
            </p>
            <div className="pt-4">
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="px-6 py-2.5 rounded-xl bg-[#2F4F46] text-[#F7F6F2] font-semibold text-xs transition-colors hover:bg-[#243E37]"
              >
                Submit Another Application
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="p-6 sm:p-10 rounded-2xl bg-[#FFFFFF] border border-[#DDD6C8] space-y-6"
            noValidate
          >
            {/* Global Error Banner */}
            {errorMessage && (
              <div className="p-4 rounded-xl bg-[#F6ECE5] border border-[#DEC7B7] text-[#7D4A2F] text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMessage}</span>
              </div>
            )}

            {/* Row 1: Full Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label className="block text-xs font-medium text-[#33302B] mb-1.5">
                  Full Name <span className="text-[#9A3412]">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#525754] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => handleInputChange("fullName", e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className={`w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#F6F3EC] border ${
                      fieldErrors.fullName ? "border-[#9A3412]" : "border-[#DDD6C8]"
                    } text-xs text-[#181715] placeholder:text-[#525754] focus:outline-none focus:border-[#2F4F46] transition-colors`}
                  />
                </div>
                {fieldErrors.fullName && (
                  <p className="text-[11px] text-[#9A3412] mt-1">{fieldErrors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#33302B] mb-1.5">
                  Email Address <span className="text-[#9A3412]">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#525754] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="you@domain.com"
                    className={`w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#F6F3EC] border ${
                      fieldErrors.email ? "border-[#9A3412]" : "border-[#DDD6C8]"
                    } text-xs text-[#181715] placeholder:text-[#525754] focus:outline-none focus:border-[#2F4F46] transition-colors`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="text-[11px] text-[#9A3412] mt-1">{fieldErrors.email}</p>
                )}
              </div>
            </div>

            {/* Row 2: Phone & Position */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label className="block text-xs font-medium text-[#33302B] mb-1.5">
                  Phone / WhatsApp Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#525754] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#F6F3EC] border border-[#DDD6C8] text-xs text-[#181715] placeholder:text-[#525754] focus:outline-none focus:border-[#2F4F46] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="position-select" className="block text-xs font-medium text-[#33302B] mb-1.5">
                  Target Position <span className="text-[#9A3412]">*</span>
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-[#525754] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    id="position-select"
                    value={form.jobId || ""}
                    onChange={handlePositionChange}
                    className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#F6F3EC] border border-[#DDD6C8] text-xs text-[#181715] focus:outline-none focus:border-[#2F4F46] transition-colors"
                  >
                    {availableJobs.length === 0 ? (
                      <option value="" disabled className="bg-[#151A21] text-[#525754]">
                        {jobsState === "loading" ? "Loading open positions…" : jobsState === "failed" ? "Positions unavailable" : "No open positions right now"}
                      </option>
                    ) : (
                      availableJobs.map((job) => (
                        <option key={job.id} value={job.id} className="bg-[#FFFFFF] text-[#181715]">
                          {job.title}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                {jobsState === "failed" && (
                  <div className="mt-2 text-xs font-medium text-[#7D4A2F]" role="alert">
                    Open positions could not be loaded.{" "}
                    <button type="button" className="underline underline-offset-2" onClick={() => setJobsAttempt(n => n + 1)}>Retry loading positions</button>
                  </div>
                )}
                {fieldErrors.position && (
                  <p className="text-[11px] text-[#9A3412] mt-1">{fieldErrors.position}</p>
                )}
              </div>
            </div>

            {/* Row 3: Location & Experience */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label className="block text-xs font-medium text-[#33302B] mb-1.5">
                  Current City / State <span className="text-[#9A3412]">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#525754] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                    placeholder="e.g. Surat, Gujarat, India"
                    className={`w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#F6F3EC] border ${
                      fieldErrors.location ? "border-[#9A3412]" : "border-[#DDD6C8]"
                    } text-xs text-[#181715] placeholder:text-[#525754] focus:outline-none focus:border-[#2F4F46] transition-colors`}
                  />
                </div>
                {fieldErrors.location && (
                  <p className="text-[11px] text-[#9A3412] mt-1">{fieldErrors.location}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#33302B] mb-1.5">
                  Years of Coding Experience
                </label>
                <div className="relative">
                  <Code2 className="w-4 h-4 text-[#525754] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={form.experience}
                    onChange={(e) => handleInputChange("experience", e.target.value)}
                    placeholder="e.g. Student / 6 months / 1 year"
                    className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#F6F3EC] border border-[#DDD6C8] text-xs text-[#181715] placeholder:text-[#525754] focus:outline-none focus:border-[#2F4F46] transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Row 4: Google Drive resume link */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-medium text-[#33302B]">
                Resume / CV (Google Drive Link) <span className="text-[#9A3412]">*</span>
              </label>
              <div className="relative">
                <Link2 className="w-4 h-4 text-[#525754] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  required
                  value={form.resumeUrl}
                  onChange={(e) => handleInputChange("resumeUrl", e.target.value)}
                  placeholder="https://drive.google.com/file/d/..."
                  className={`w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#F6F3EC] border ${
                    fieldErrors.resumeUrl ? "border-[#9A3412]" : "border-[#DDD6C8]"
                  } text-xs text-[#181715] placeholder:text-[#525754] focus:outline-none focus:border-[#2F4F46] transition-colors`}
                />
              </div>
              <p className="text-[11px] text-[#525754] flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#7D4A2F] shrink-0" />
                <span>Upload your resume to Google Drive and set sharing to &quot;Anyone with the link can view&quot;.</span>
              </p>
              {fieldErrors.resumeUrl && <p className="text-[11px] text-[#9A3412] mt-1">{fieldErrors.resumeUrl}</p>}
            </div>

            {/* Row 5: Profile Links */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#33302B] mb-1.5">LinkedIn Profile</label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-[#525754] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={form.linkedin}
                    onChange={(e) => handleInputChange("linkedin", e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#F6F3EC] border border-[#DDD6C8] text-xs text-[#181715] placeholder:text-[#525754] focus:outline-none focus:border-[#2F4F46] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#33302B] mb-1.5">GitHub Profile</label>
                <div className="relative">
                  <Code2 className="w-4 h-4 text-[#525754] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={form.github}
                    onChange={(e) => handleInputChange("github", e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#F6F3EC] border border-[#DDD6C8] text-xs text-[#181715] placeholder:text-[#525754] focus:outline-none focus:border-[#2F4F46] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#33302B] mb-1.5">Portfolio / Website</label>
                <div className="relative">
                  <Link2 className="w-4 h-4 text-[#525754] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={form.portfolio}
                    onChange={(e) => handleInputChange("portfolio", e.target.value)}
                    placeholder="https://yourportfolio.dev"
                    className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#F6F3EC] border border-[#DDD6C8] text-xs text-[#181715] placeholder:text-[#525754] focus:outline-none focus:border-[#2F4F46] transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Row 6: Cover Letter */}
            <div>
              <label className="block text-xs font-medium text-[#33302B] mb-1.5">
                Brief Cover Note or Personal Projects Overview
              </label>
              <textarea
                rows={4}
                value={form.coverLetter}
                onChange={(e) => handleInputChange("coverLetter", e.target.value)}
                placeholder="Tell us about what you have built, which tools you love using, and why you want to intern at Axivon Technologies..."
                className="w-full px-4 py-3 rounded-xl bg-[#F6F3EC] border border-[#DDD6C8] text-xs text-[#181715] placeholder:text-[#525754] focus:outline-none focus:border-[#2F4F46] transition-colors resize-none leading-relaxed"
              />
            </div>

            {/* Honeypot field for bot deterrence */}
            <input
              type="text"
              name="website_trap"
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
              style={{ display: "none" }}
            />

            {/* Applicant Privacy Policy Acknowledgement */}
            <div className="pt-2">
              <RequiredPolicyAcknowledgement
                checked={policyAcknowledged}
                onChange={(val) => {
                  setPolicyAcknowledged(val);
                  setPolicyError(null);
                  setErrorMessage(null);
                }}
                error={policyError}
                policySlug="careers-privacy"
                policyTitle="Applicant Privacy Notice"
                policyHref="/careers-privacy"
                showVersionBadge={true}
                policyVersion="1.0.0"
              />
            </div>

            {/* Submit Action */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading || jobsState !== "ready" || availableJobs.length === 0}
                className="w-full py-3.5 px-6 min-h-[44px] rounded-xl bg-[#2F4F46] hover:bg-[#243E37] disabled:opacity-50 text-[#F7F6F2] font-bold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Application...</span>
                  </>
                ) : jobsState !== "ready" ? (
                  <span>{jobsState === "loading" ? "Loading open positions…" : "Positions unavailable"}</span>
                ) : availableJobs.length === 0 ? (
                  <span>No Open Job or Internship Posts Right Now</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>
                      {form.position ? `Submit Application for ${form.position}` : "Submit Application"}
                    </span>
                  </>
                )}
              </button>
              <p className="text-[11px] text-[#525754] text-center mt-3 font-light">
                Your candidate data is protected under the Digital Personal Data Protection (DPDP) Act 2023 and retained strictly for talent evaluation.
              </p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
