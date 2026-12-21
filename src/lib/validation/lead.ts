import { z } from "zod";
import { ALLOWED_ATTRIBUTION_KEYS, type FirstTouchAttribution } from "@/lib/attribution/utm";

export const LEAD_MAX_BODY_BYTES = 16_384; // 16 KB cap

export const LEAD_SERVICE_OPTIONS = [
  "Business Website Development",
  "Web Development",
  "Custom Software & ERP",
  "Custom Software Development",
  "AI & Business Automation",
  "AI Solutions",
  "Automation & Systems Integration",
  "Mobile App Development",
  "UI/UX Design",
  "Digital Marketing",
  "SEO Services",
  "Cloud & DevOps",
  "Robotics & IoT",
  "Custom Package",
  "General Consultation",
  "Other",
] as const;

export const LEAD_BUDGET_RANGES = [
  "Below ₹15,000",
  "₹15,000 - ₹35,000",
  "₹35,000 - ₹75,000",
  "₹75,000 - ₹2,00,000",
  "₹2,00,000+",
  "Need Guidance / Estimate",
] as const;

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function sanitizeText(val: unknown): string {
  if (typeof val !== "string") return "";
  return val.replace(CONTROL_CHARS_RE, " ").trim();
}

function optionalTrimmedString(maxLen: number) {
  return z
    .string()
    .transform((s) => sanitizeText(s))
    .refine((s) => s.length <= maxLen, { message: `Must be at most ${maxLen} characters.` })
    .optional()
    .or(z.literal(""));
}

const attributionSchema = z
  .object({
    utm_source: optionalTrimmedString(120),
    utm_medium: optionalTrimmedString(120),
    utm_campaign: optionalTrimmedString(120),
    utm_term: optionalTrimmedString(120),
    utm_content: optionalTrimmedString(120),
    campaign_key: optionalTrimmedString(120),
    gclid: optionalTrimmedString(120),
    fbclid: optionalTrimmedString(120),
    msclkid: optionalTrimmedString(120),
    landingPage: optionalTrimmedString(220),
    referrer: optionalTrimmedString(200),
    capturedAt: optionalTrimmedString(40),
  })
  .optional();

export const leadSubmissionSchema = z.object({
  name: z
    .string({ message: "Please provide your full name." })
    .transform((v) => sanitizeText(v))
    .refine((v) => v.length >= 2, { message: "Please enter at least 2 characters for your name." })
    .refine((v) => v.length <= 120, { message: "Name cannot exceed 120 characters." }),

  email: z
    .string({ message: "Please provide a valid email address." })
    .transform((v) => sanitizeText(v).toLowerCase())
    .refine((v) => v.length <= 150, { message: "Email cannot exceed 150 characters." })
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), {
      message: "Please enter a valid business or personal email address.",
    }),

  phone: z
    .string()
    .transform((v) => sanitizeText(v))
    .refine(
      (v) => {
        if (!v) return true;
        const digits = v.replace(/\D/g, "");
        return digits.length >= 7 && digits.length <= 15 && /^[+\d\s\-()]+$/.test(v);
      },
      { message: "Please enter a valid phone number (7-15 digits)." }
    )
    .optional(),

  companyName: optionalTrimmedString(120),
  website: z
    .string()
    .transform((v) => sanitizeText(v))
    .refine((v) => !v || /^https?:\/\/.+/i.test(v) || /^[a-z0-9.-]+\.[a-z]{2,}/i.test(v), {
      message: "Please enter a valid website URL.",
    })
    .refine((v) => v.length <= 200, { message: "Website URL is too long." })
    .optional(),

  serviceInterest: z
    .string()
    .transform((v) => sanitizeText(v))
    .refine((v) => !v || v.length <= 120, { message: "Service selection is too long." })
    .optional(),

  budgetRange: optionalTrimmedString(80),
  timeline: optionalTrimmedString(80),
  industry: optionalTrimmedString(80),
  contactMethod: optionalTrimmedString(60),
  demoProject: optionalTrimmedString(120),
  referralCode: optionalTrimmedString(80),

  message: z
    .string()
    .transform((v) => sanitizeText(v))
    .refine((v) => !v || v.length <= 2500, {
      message: "Project details cannot exceed 2,500 characters.",
    })
    .optional(),

  source: optionalTrimmedString(80),
  formId: optionalTrimmedString(80),
  campaign: optionalTrimmedString(120),

  privacyAcknowledged: z.literal(true, {
    message: "Please acknowledge our Privacy Policy to submit your inquiry.",
  }),

  marketingOptIn: z.boolean().default(false),

  // Honeypot fields
  websiteTrap: z.string().optional(),
  website_trap: z.string().optional(),
  honeypot: z.string().optional(),
  _gotcha: z.string().optional(),

  attribution: attributionSchema,
});

export type ValidatedLeadPayload = z.infer<typeof leadSubmissionSchema>;

/**
 * Checks whether any invisible honeypot field contains input (indicating automated bot submission).
 */
export function isHoneypotTriggered(rawBody: Record<string, unknown> | null | undefined): boolean {
  if (!rawBody || typeof rawBody !== "object") return false;
  const fields = [rawBody.websiteTrap, rawBody.website_trap, rawBody.honeypot, rawBody._gotcha];
  return fields.some((val) => typeof val === "string" && val.trim().length > 0);
}

/**
 * Normalizes legacy and modern payload aliases before Zod validation.
 */
export function normalizeRawLeadInput(rawBody: Record<string, unknown>): Record<string, unknown> {
  const rawAttribution: Record<string, unknown> =
    rawBody.attribution && typeof rawBody.attribution === "object"
      ? { ...(rawBody.attribution as Record<string, unknown>) }
      : {};

  for (const key of ALLOWED_ATTRIBUTION_KEYS) {
    if (typeof rawBody[key] === "string" && !rawAttribution[key]) {
      rawAttribution[key] = rawBody[key];
    }
  }
  if (typeof rawBody.landingPage === "string" && !rawAttribution.landingPage) {
    rawAttribution.landingPage = rawBody.landingPage;
  }
  if (typeof rawBody.referrer === "string" && !rawAttribution.referrer) {
    rawAttribution.referrer = rawBody.referrer;
  }

  return {
    ...rawBody,
    name: rawBody.name ?? rawBody.fullName ?? rawBody.contactName,
    phone: rawBody.phone ?? rawBody.mobile ?? undefined,
    companyName: rawBody.companyName ?? rawBody.company ?? undefined,
    serviceInterest: rawBody.serviceInterest ?? rawBody.service ?? rawBody.subject ?? undefined,
    budgetRange: rawBody.budgetRange ?? rawBody.budget ?? undefined,
    message: rawBody.message ?? rawBody.notes ?? undefined,
    privacyAcknowledged:
      rawBody.privacyAcknowledged === true || rawBody.privacyPolicyAcknowledged === true,
    marketingOptIn: rawBody.marketingOptIn === true,
    attribution: Object.keys(rawAttribution).length > 0 ? (rawAttribution as FirstTouchAttribution) : undefined,
  };
}

export interface LeadValidationResult {
  success: boolean;
  data?: ValidatedLeadPayload;
  message?: string;
  fieldErrors: Record<string, string>;
}

/**
 * Validates and sanitizes an incoming lead payload, returning clean field-level errors on failure.
 */
export function validateLeadPayload(rawBody: unknown): LeadValidationResult {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return {
      success: false,
      message: "Invalid request payload.",
      fieldErrors: {},
    };
  }

  const normalized = normalizeRawLeadInput(rawBody as Record<string, unknown>);
  const parsed = leadSubmissionSchema.safeParse(normalized);

  if (parsed.success) {
    return {
      success: true,
      data: parsed.data,
      fieldErrors: {},
    };
  }

  const fieldErrors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : "_form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }

  const firstError =
    parsed.error.issues[0]?.message || "Please check the highlighted form fields and try again.";

  return {
    success: false,
    message: firstError,
    fieldErrors,
  };
}
