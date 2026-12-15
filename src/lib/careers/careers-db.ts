import { CONTACT_CONFIG } from "@/config/contact";
import { HIRING_PROCESS_STAGES, CANDIDATE_FAQS, WHY_WORK_PILLARS, CAREERS_PAGE_STATS } from "@/data/careers";
import { getBackendBaseUrl } from "@/lib/api-url";
import { handleContentFetchFallback } from "@/lib/content/fetch-guard";
import { cache } from "react";

const DEFAULT_SETTINGS = {
  id: "default",
  careersPageEnabled: false,
  heroEyebrow: "CAREERS AT AXIVON • INNOVATION & ENGINEERING",
  heroTitle: "Build the Future of Enterprise Software & AI",
  heroDescription:
    "Join our engineering-driven team building mission-critical SaaS, robotics, IoT, and AI solutions. We offer high-impact opportunities with hands-on production code, direct mentorship, and fast-track career growth.",
  primaryCtaText: "Explore Open Positions",
  secondaryCtaText: "Submit General Application",
  statTotalOpenings: "0",
  statWorkPolicy: CAREERS_PAGE_STATS.workArrangement || "100% Remote-First",
  statExperienceLevel: "Freshers & Experienced",
  statResponseTime: "< 48h Response",
  whyWorkTitle: "Why Launch Your Career at Axivon",
  whyWorkSubtitle:
    "We value real engineering impact. From day one, you contribute to real software deployed to production.",
  culturePillars: WHY_WORK_PILLARS,
  hiringSteps: HIRING_PROCESS_STAGES,
  faqs: CANDIDATE_FAQS,
  ctaHeading: "Don't See the Perfect Match?",
  ctaDescription:
    "We are always looking for driven engineers, designers, and innovators. Submit your profile for future openings or speculative roles.",
  ctaButtonText: "Send Speculative Application",
  ctaEmail: CONTACT_CONFIG.email,
  seoTitle: "Careers at Axivon Technologies | Engineering & AI Careers",
  seoDescription:
    "Explore engineering, AI/ML, and UI/UX opportunities at Axivon Technologies. Work on production software with mentorship and high-growth potential.",
  sectionsVisibility: {
    hero: true,
    stats: true,
    whyWork: true,
    positions: true,
    hiringProcess: true,
    faq: true,
    cta: true,
    applicationForm: true,
  },
  updatedById: null,
  updatedAt: new Date().toISOString(),
};

function getApiUrl(): string {
  return getBackendBaseUrl();
}

let cachedCareersEnabled: { value: boolean; expiresAt: number } | null = null;

/**
 * Check whether the public careers page is enabled by administrators.
 * Cached in-memory for 60s per Worker isolate with a short timeout to keep SSR fast.
 */
export const isCareersPageEnabled = cache(async (): Promise<boolean> => {
  const now = Date.now();
  if (cachedCareersEnabled && cachedCareersEnabled.expiresAt > now) {
    return cachedCareersEnabled.value;
  }
  try {
    const res = await fetch(`${getApiUrl()}/api/v1/public/careers/settings`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) throw new Error(`Careers settings returned HTTP ${res.status}`);
    const { setting } = await res.json();
    const enabled = setting === null ? false : setting?.careersPageEnabled;
    if (typeof enabled !== "boolean") throw new Error("Unexpected careers settings response");
    cachedCareersEnabled = { value: enabled, expiresAt: Date.now() + 60_000 };
    return enabled;
  } catch (err) {
    handleContentFetchFallback("careers-db:isCareersPageEnabled", err);
    cachedCareersEnabled = { value: false, expiresAt: Date.now() + 15_000 };
    return false;
  }
});

/**
 * Fetch all published, eligible jobs for the public careers page.
 * Returns ONLY genuine database records with status === 'PUBLISHED'.
 * Never returns mock or fake jobs.
 */
export async function getPublishedJobs(options?: {
  department?: string;
  search?: string;
  limit?: number;
}): Promise<any[]> {
  try {
    const res = await fetch(`${getApiUrl()}/api/v1/public/careers/jobs`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data?.jobs)) throw new Error("Unexpected careers jobs response");
    let jobs: any[] = data.jobs;

    if (options?.department && options.department !== "All") {
      jobs = jobs.filter((j) => j.department === options.department);
    }

    if (options?.search?.trim()) {
      const q = options.search.trim().toLowerCase();
      jobs = jobs.filter(
        (j) =>
          (j.title && j.title.toLowerCase().includes(q)) ||
          (j.summary && j.summary.toLowerCase().includes(q)) ||
          (j.department && j.department.toLowerCase().includes(q)) ||
          (Array.isArray(j.skills) && j.skills.some((s: string) => s.toLowerCase().includes(q)))
      );
    }

    if (options?.limit) {
      jobs = jobs.slice(0, options.limit);
    }

    return jobs;
  } catch (error) {
    handleContentFetchFallback("careers-db:getPublishedJobs", error);
    return [];
  }
}

/**
 * Fetch a single published job by slug.
 * Returns null if not found or unpublished.
 */
export async function getPublishedJobBySlug(slug: string): Promise<any | null> {
  try {
    const res = await fetch(`${getApiUrl()}/api/v1/public/careers/jobs/${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data?.job || null;
  } catch (error) {
    handleContentFetchFallback("careers-db:getPublishedJobBySlug", error);
    return null;
  }
}

/**
 * Fetch the public Careers Page Settings.
 */
export async function getCareersPageSettings(): Promise<any> {
  try {
    const res = await fetch(`${getApiUrl()}/api/v1/public/careers/settings`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { setting } = await res.json();
    if (setting === null) return DEFAULT_SETTINGS;
    if (!setting || typeof setting !== "object") throw new Error("Unexpected careers settings response");
    return { ...DEFAULT_SETTINGS, ...setting, ctaEmail: CONTACT_CONFIG.email };
  } catch (error) {
    handleContentFetchFallback("careers-db:getCareersPageSettings", error);
  }

  return DEFAULT_SETTINGS;
}

/**
 * Compute administrative stats.
 */
export async function getAdminCareersStats() {
  return {
    jobs: { total: 0, published: 0, draft: 0, closed: 0, archived: 0 },
    applications: { total: 0, new: 0, underReview: 0, shortlisted: 0, interview: 0, rejected: 0 },
  };
}
