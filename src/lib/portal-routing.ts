import { normalizeRole, resolveRoleDashboardUrl } from "@/lib/auth/roles";

export type PortalHostScope = "INTERN_PORTAL" | "EMPLOYEE_PORTAL" | "MAIN";

export const EMPLOYEE_PORTAL_ALLOWED_ROLES = new Set([
  "EMPLOYEE",
  "DEVELOPER",
  "LEAD_DEVELOPER",
  "HR",
  "FINANCE",
  "DEPARTMENT_MANAGER",
  "MANAGER",
  "EXECUTIVE",
  "ADMIN",
  "FOUNDER",
  "CO_FOUNDER",
  "USER",
]);

export function getPortalHostScope(hostname?: string | null): PortalHostScope {
  const host = String(hostname || "").split(":")[0].trim().toLowerCase();
  if (host === "intern.axivontech.in") return "INTERN_PORTAL";
  if (host === "employee.axivontech.in") return "EMPLOYEE_PORTAL";
  return "MAIN";
}

export function canRoleAccessHostScope(
  role: string | null | undefined,
  scope: PortalHostScope
): boolean {
  const normalized = normalizeRole(role);
  if (scope === "INTERN_PORTAL") return normalized === "INTERN";
  if (scope === "EMPLOYEE_PORTAL") return EMPLOYEE_PORTAL_ALLOWED_ROLES.has(normalized);
  return true;
}

export interface OnboardingRoutingState {
  mustChangePassword?: boolean | null;
  onboardingState?: string | null;
  profileComplete?: boolean | null;
}

export function isS1ProfilePending(state?: OnboardingRoutingState | null): boolean {
  if (!state || state.mustChangePassword) return false;
  const raw = typeof state.onboardingState === "string" ? state.onboardingState.trim().toUpperCase() : "";
  if (state.profileComplete === true) return false;
  return raw === "S1_PROFILE_PENDING" || (state.profileComplete === false && raw !== "");
}

export function isS2FeeLocked(state?: OnboardingRoutingState | null): boolean {
  if (!state || state.mustChangePassword) return false;
  if (isS1ProfilePending(state)) return false;
  const raw = typeof state.onboardingState === "string" ? state.onboardingState.trim().toUpperCase() : "";
  return raw === "S2_FEE_LOCKED";
}

export function resolveOnboardingLandingPath(
  role: string | null | undefined,
  state?: OnboardingRoutingState | null
): string {
  const normalized = normalizeRole(role);
  if (state?.mustChangePassword || state?.onboardingState === "S0_PROVISIONED") {
    return normalized === "BUSINESS_PARTNER" ? "/broker/onboarding" : "/auth/change-password";
  }
  if (isS1ProfilePending(state)) {
    if (normalized === "INTERN") return "/intern/profile";
    if (normalized === "EMPLOYEE") return "/employee/onboarding";
  }
  if (isS2FeeLocked(state) && normalized === "INTERN") {
    return "/intern/profile";
  }
  return resolveRoleDashboardUrl(normalized);
}

export function resolvePortalOriginForRole(
  role: string | null | undefined,
  currentHostname?: string | null
): string | null {
  const host = String(currentHostname || "").split(":")[0].trim().toLowerCase();
  if (!["axivontech.in", "www.axivontech.in", "intern.axivontech.in", "employee.axivontech.in"].includes(host)) {
    return null;
  }
  const normalized = normalizeRole(role);
  if (normalized === "INTERN") return "https://intern.axivontech.in";
  if (normalized === "EMPLOYEE") return "https://employee.axivontech.in";
  return "https://axivontech.in";
}

export function resolvePortalTargetUrl(
  role: string | null | undefined,
  currentUrl: string | URL,
  state?: OnboardingRoutingState | null
): string {
  const urlObj = typeof currentUrl === "string" ? new URL(currentUrl) : currentUrl;
  const path = resolveOnboardingLandingPath(role, state);
  const currentHost = urlObj.hostname.toLowerCase();
  const targetOrigin = resolvePortalOriginForRole(role, currentHost);
  return new URL(path, targetOrigin || urlObj).toString();
}
