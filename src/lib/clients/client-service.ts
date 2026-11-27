import { ClientSource, ClientStatus, ProjectStatus, ServiceType } from "@/types/client-enums";

export const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  WEB_DEV: "Web Development",
  MOBILE_APP: "Mobile App Development",
  AI_SOLUTIONS: "AI Solutions",
  DIGITAL_MARKETING: "Digital Marketing",
  SEO: "SEO Services",
  CUSTOM_SOFTWARE: "Custom Software Development",
  CLOUD_SOLUTIONS: "Cloud Solutions",
  UI_UX_DESIGN: "UI/UX Design",
  WORKFLOW_AUTOMATION: "Workflow Automation",
  ROBOTICS_IOT: "Robotics & IoT",
  OTHER: "Other Solution",
};

export const CLIENT_SOURCE_LABELS: Record<ClientSource, string> = {
  WEBSITE_FORM: "Website Form",
  MANUAL_ADMIN: "Manual Admin",
  PARTNER_REFERRAL: "Partner Referral",
};

export const CLIENT_STATUS_LABELS: Record<ClientStatus, string> = {
  NEW: "New Lead",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  ACTIVE: "Active Client",
  INACTIVE: "Inactive",
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  INQUIRY: "Inquiry",
  PROPOSAL_SENT: "Proposal Sent",
  CONTRACT_PENDING: "Contract Pending",
  CONTRACT_SIGNED: "Contract Signed",
  IN_PROGRESS: "In Progress",
  ACTIVE: "Active",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

/**
 * Maps incoming form string / text to a valid ServiceType enum
 */
export function mapToServiceType(service?: string | null): ServiceType {
  if (!service) return "CUSTOM_SOFTWARE";
  const s = service.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (s.includes("web") || s.includes("site") || s.includes("portal")) return "WEB_DEV";
  if (s.includes("mobile") || s.includes("app") || s.includes("ios") || s.includes("android")) return "MOBILE_APP";
  if (s.includes("ai") || s.includes("artificial") || s.includes("ml") || s.includes("machine") || s.includes("gpt")) return "AI_SOLUTIONS";
  if (s.includes("seo") || s.includes("ranking") || s.includes("search")) return "SEO";
  if (s.includes("market") || s.includes("digital") || s.includes("social") || s.includes("ads")) return "DIGITAL_MARKETING";
  if (s.includes("cloud") || s.includes("devops") || s.includes("aws") || s.includes("server")) return "CLOUD_SOLUTIONS";
  if (s.includes("design") || s.includes("ui") || s.includes("ux") || s.includes("figma")) return "UI_UX_DESIGN";
  if (s.includes("automation") || s.includes("workflow") || s.includes("n8n")) return "WORKFLOW_AUTOMATION";
  if (s.includes("robot") || s.includes("iot") || s.includes("hardware")) return "ROBOTICS_IOT";
  if (s.includes("software") || s.includes("saas") || s.includes("custom") || s.includes("backend")) return "CUSTOM_SOFTWARE";
  return "CUSTOM_SOFTWARE";
}

/**
 * Parses numeric budget string (e.g., "₹50,000 - ₹1,50,000" -> 50000 or number)
 */
export function parseQuotedBudget(budget?: string | number | null): number {
  if (!budget) return 0;
  if (typeof budget === "number") return budget;
  const digits = budget.replace(/[^0-9]/g, "");
  if (!digits) return 0;
  const firstToken = budget.split(/[-–—to]/)[0].replace(/[^0-9]/g, "");
  return firstToken ? parseInt(firstToken, 10) : parseInt(digits, 10);
}
