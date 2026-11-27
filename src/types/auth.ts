/**
 * Shared Authentication & Authorization Types for Axivon Technologies
 */

export type UserRole = "FOUNDER" | "CO_FOUNDER" | "ADMIN" | "EMPLOYEE" | "BUSINESS_PARTNER" | "CLIENT";

export interface UserSessionPayload {
  userId: string;
  role: string;
  sessionId: string;
  email?: string;
  name?: string;
  mustChangePassword?: boolean;
}

export type PortalType = "admin" | "employee" | "client" | "broker" | "executive";
