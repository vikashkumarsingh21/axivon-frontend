// src/lib/seo/config.ts
// Axivon Technologies — Single Source of Truth for Site & SEO Configuration
// Derived from src/lib/company.ts so UI, metadata, and JSON-LD stay aligned.

import { COMPANY } from "@/lib/company";
import { CANONICAL_ORIGIN } from "./canonical";

export const SITE_URL =
  (() => {
    const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
    if (!raw) return CANONICAL_ORIGIN;
    try {
      const parsed = new URL(raw);
      return parsed.hostname === "www.axivontech.in"
        ? CANONICAL_ORIGIN
        : parsed.origin;
    } catch {
      return CANONICAL_ORIGIN;
    }
  })();

export const SITE_NAME = COMPANY.brandName;
export const SHORT_NAME = COMPANY.shortName;

export const DEFAULT_TITLE = `${COMPANY.brandName} | Web, Software & AI Solutions`;
export const DEFAULT_DESCRIPTION = COMPANY.shortMetaDescription;

export const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/logo/logo-full.png`;
export const DEFAULT_OG_IMAGE_SQUARE = `${SITE_URL}/assets/logo/logo-icon.png`;

export const CONTACT_INFO = {
  email: COMPANY.contact.email,
  phone: COMPANY.contact.phoneDisplay,
  phoneTel: COMPANY.contact.phone,
  operatingModel: COMPANY.operatingModel.serviceAreaHeadline,
  areaServed: COMPANY.operatingModel.areaServed,
  languages: COMPANY.operatingModel.availableLanguages,
};

// Confirmed official social profiles only. Do NOT add unverified profiles.
export const SOCIAL_PROFILES = COMPANY.social;

export const siteConfig = {
  name: SITE_NAME,
  shortName: SHORT_NAME,
  url: SITE_URL,
  description: DEFAULT_DESCRIPTION,
  defaultTitle: DEFAULT_TITLE,
  ogImage: DEFAULT_OG_IMAGE,
  ogImageSquare: DEFAULT_OG_IMAGE_SQUARE,
  contact: CONTACT_INFO,
  social: SOCIAL_PROFILES,
} as const;

export type SiteConfig = typeof siteConfig;
