// src/config/siteFacts.ts
// Axivon Technologies — Single Source of Truth for Verified Site Counts & Capabilities
// Computed directly from real data arrays so Homepage, About, and Portfolio match.

import {
  portfolioProjects,
  liveProjects,
  completedProjects,
} from "@/data/portfolio";
import { servicesData } from "@/data/services";
import { DEFAULT_INDUSTRIES } from "@/lib/content/content-db";

export const PROJECTS_COUNT = portfolioProjects.length;
export const LIVE_PROJECTS_COUNT = liveProjects.length;
export const COMPLETED_PROJECTS_COUNT = completedProjects.length;
export const CLIENT_PROJECTS_COUNT = portfolioProjects.filter(
  (p) => p.classification === "Client Project"
).length;

export const PROJECTS_LABEL = "Case Studies Listed";
export const PROJECTS_DISPLAY = `${PROJECTS_COUNT}`;

export const SERVICES_COUNT = servicesData.length;
export const SERVICES_LABEL = "Service Areas";
export const SERVICES_DISPLAY = `${SERVICES_COUNT}`;

export const INDUSTRIES_COUNT = DEFAULT_INDUSTRIES.length;
export const INDUSTRIES_LABEL = "Industry Verticals";
export const INDUSTRIES_DISPLAY = `${INDUSTRIES_COUNT}`;

export const SUPPORT_LABEL = "Business-Day Response";
export const SUPPORT_DISPLAY = "1 Day";
export const SUPPORT_DESCRIPTION =
  "Direct technical evaluation within 1 business day (Mon–Sat, IST)";

export const CODE_QUALITY_LABEL = "Code Ownership";
export const CODE_QUALITY_DISPLAY = "100%";
export const CODE_QUALITY_DESCRIPTION =
  "Clean TypeScript architecture with full source code transfer on completion";

export const SITE_FACTS = {
  projects: {
    count: PROJECTS_COUNT,
    liveCount: LIVE_PROJECTS_COUNT,
    completedCount: COMPLETED_PROJECTS_COUNT,
    clientCount: CLIENT_PROJECTS_COUNT,
    label: PROJECTS_LABEL,
    display: PROJECTS_DISPLAY,
    description: `${PROJECTS_COUNT} documented portfolio projects across client engagements, internal platforms, and IoT prototypes`,
  },
  services: {
    count: SERVICES_COUNT,
    label: SERVICES_LABEL,
    display: SERVICES_DISPLAY,
    description: `Dedicated engineering capabilities across ${SERVICES_COUNT} web, mobile, AI, automation, and cloud domains`,
  },
  industries: {
    count: INDUSTRIES_COUNT,
    label: INDUSTRIES_LABEL,
    display: INDUSTRIES_DISPLAY,
    description: `Structured digital workflows across ${INDUSTRIES_COUNT} commercial and institutional sectors`,
  },
  support: {
    display: SUPPORT_DISPLAY,
    label: SUPPORT_LABEL,
    description: SUPPORT_DESCRIPTION,
  },
  quality: {
    display: CODE_QUALITY_DISPLAY,
    label: CODE_QUALITY_LABEL,
    description: CODE_QUALITY_DESCRIPTION,
  },
} as const;
