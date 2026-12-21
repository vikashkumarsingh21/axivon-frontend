// src/config/contact.ts
// Axivon Technologies — Official Contact & Business Details Configuration
// Derived from central COMPANY facts registry (src/lib/company.ts).

import { COMPANY } from "@/lib/company";

export interface ContactConfig {
  /** Primary contact email address */
  email: string;
  /** Primary phone number in E.164 format */
  phone: string;
  /** Formatted phone number for human display */
  phoneDisplay: string;
  /** WhatsApp direct international number */
  whatsappNumber: string;
  /** Default prefilled WhatsApp inquiry message */
  whatsappMessage: string;

  // ── Optional Registered Business Details ──────────────────────────────────
  // Intentionally undefined when operating remote-first without a public office.
  officeCity?: string;
  officeAddress?: string;
  businessHours?: string;
  responseSla?: string;
  gstNumber?: string;
  udyamNumber?: string;
}

export const CONTACT_CONFIG: ContactConfig = {
  email: COMPANY.contact.email,
  phone: COMPANY.contact.phone,
  phoneDisplay: COMPANY.contact.phoneDisplay,
  whatsappNumber: COMPANY.contact.whatsappNumber,
  whatsappMessage: COMPANY.contact.whatsappMessage,

  // Remote-first / service-area model — do not invent a street office address
  officeCity: undefined,
  officeAddress: undefined,
  businessHours: COMPANY.contact.businessHours,
  responseSla: COMPANY.contact.responseSla,
  gstNumber: undefined,
  udyamNumber: undefined,
};

/**
 * Returns the fully encoded WhatsApp URL with prefilled message.
 */
export function getWhatsAppUrl(customMessage?: string): string {
  const text = customMessage || CONTACT_CONFIG.whatsappMessage;
  return `https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

/**
 * Returns click-to-call tel: link.
 */
export function getPhoneTelLink(): string {
  return `tel:${CONTACT_CONFIG.phone}`;
}

/**
 * Returns mailto: link.
 */
export function getEmailMailtoLink(): string {
  return `mailto:${CONTACT_CONFIG.email}`;
}
