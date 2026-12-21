"use client";

export interface PostStatusCounts {
  total: number;
  new: number;
  applied?: number;
  underReview: number;
  shortlisted: number;
  interview: number;
  selected: number;
  rejected: number;
}

export interface CareerPostItem {
  id: string;
  slug: string;
  title: string;
  department: string;
  employmentType: string;
  workArrangement: string;
  location: string;
  experienceLevel: string;
  stipend?: string | null;
  salaryRange?: string | null;
  summary: string;
  description: string;
  responsibilities: string[];
  qualifications: string[];
  skills: string[];
  preferredSkills: string[];
  benefits: string[];
  deadline?: string | null;
  status: "DRAFT" | "PUBLISHED" | "CLOSED" | "ARCHIVED";
  isFeatured: boolean;
  displayOrder: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  _count?: { applications: number };
  statusCounts?: PostStatusCounts;
}

export interface CareerPostFormState {
  title: string;
  slug: string;
  department: string;
  employmentType: string;
  workArrangement: string;
  location: string;
  experienceLevel: string;
  stipend: string;
  salaryRange: string;
  summary: string;
  description: string;
  responsibilities: string[];
  qualifications: string[];
  skills: string;
  benefits: string[];
  deadline: string;
  status: "DRAFT" | "PUBLISHED" | "CLOSED" | "ARCHIVED";
  isFeatured: boolean;
  displayOrder: number;
  seoTitle: string;
  seoDescription: string;
}

export const EMPTY_CAREER_POST_FORM: CareerPostFormState = {
  title: "",
  slug: "",
  department: "Engineering",
  employmentType: "Internship",
  workArrangement: "Remote",
  location: "Remote (India)",
  experienceLevel: "0–1 Years / Freshers Welcome",
  stipend: "Performance-Based / Competitive for Interns",
  salaryRange: "",
  summary: "",
  description: "",
  responsibilities: [""],
  qualifications: [""],
  skills: "",
  benefits: [
    "100% Remote flexibility",
    "Direct mentorship from founding engineers",
    "Work on live client & internal platforms",
  ],
  deadline: "",
  status: "PUBLISHED",
  isFeatured: false,
  displayOrder: 0,
  seoTitle: "",
  seoDescription: "",
};

export type CareerConfirmedRole = "INTERN" | "EMPLOYEE";
export type CareerPasswordMode = "TEMPORARY_PASSWORD" | "ACTIVATION_LINK";

export interface CareerApplicationItem {
  id: string;
  postId: string;
  jobId?: string | null;
  jobTitle: string;
  fullName: string;
  email: string;
  phone?: string | null;
  location?: string | null;
  experience?: string | null;
  currentRole?: string | null;
  resumeUrl: string;
  resumeFileName?: string | null;
  portfolioUrl?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  coverLetter?: string | null;
  status: "NEW" | "UNDER_REVIEW" | "SHORTLISTED" | "INTERVIEW" | "SELECTED" | "REJECTED";
  adminNotes?: string | null;
  rating?: number | null;
  reviewedAt?: string | null;
  reviewedBy?: { id: string; name: string; email: string } | null;
  targetRole?: string | null;
  provisionedRole?: CareerConfirmedRole | null;
  provisionedUserId?: string | null;
  provisionedPortalUrl?: string | null;
  provisionedAt?: string | null;
  credentialEmailStatus?: "QUEUED" | "SENT" | "ACCEPTED" | "FAILED" | string | null;
  credentialEmailSentAt?: string | null;
  credentialEmailError?: string | null;
  createdAt: string;
  post?: { id: string; title: string; slug: string; department: string; employmentType?: string } | null;
  job?: { id: string; title: string; slug: string; department: string; employmentType?: string } | null;
}

export const CAREER_POST_STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  PUBLISHED: { label: "Published", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
  DRAFT: { label: "Draft", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  CLOSED: { label: "Closed", color: "text-rose-400", bg: "bg-rose-500/10 border-rose-500/20" },
  ARCHIVED: { label: "Archived", color: "text-neutral-400", bg: "bg-white/[0.05] border-white/[0.08]" },
};

export const CAREER_APP_STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  NEW: { label: "New Application", color: "text-neutral-300", bg: "bg-white/[0.05] border-white/[0.08]" },
  UNDER_REVIEW: { label: "Under Review", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  SHORTLISTED: { label: "Shortlisted", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
  INTERVIEW: { label: "Interview", color: "text-[#D6B779]", bg: "bg-[#D6B779]/10 border-[#D6B779]/25" },
  SELECTED: { label: "Offer / Selected", color: "text-emerald-300", bg: "bg-emerald-500/15 border-emerald-500/30" },
  REJECTED: { label: "Rejected", color: "text-rose-400", bg: "bg-rose-500/10 border-rose-500/20" },
};

export function jobPostingToFormState(job: CareerPostItem): CareerPostFormState {
  return {
    title: job.title,
    slug: job.slug,
    department: job.department,
    employmentType: job.employmentType,
    workArrangement: job.workArrangement,
    location: job.location,
    experienceLevel: job.experienceLevel,
    stipend: job.stipend || "",
    salaryRange: job.salaryRange || "",
    summary: job.summary,
    description: job.description,
    responsibilities: job.responsibilities?.length ? job.responsibilities : [""],
    qualifications: job.qualifications?.length ? job.qualifications : [""],
    skills: Array.isArray(job.skills) ? job.skills.join(", ") : "",
    benefits: job.benefits?.length ? job.benefits : [""],
    deadline: job.deadline ? job.deadline.slice(0, 10) : "",
    status: job.status,
    isFeatured: job.isFeatured,
    displayOrder: job.displayOrder ?? 0,
    seoTitle: job.seoTitle || "",
    seoDescription: job.seoDescription || "",
  };
}
