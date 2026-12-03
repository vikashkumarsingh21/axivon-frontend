export interface NormalizedClientProject {
  id: string;
  projectCode: string;
  projectName: string;
  status: string;
  progressPercentage: number;
  expectedDeliveryDate?: string | null;
  requiredService?: string | null;
  companyName?: string | null;
  createdAt: string;
}

/**
 * Normalizes /api/v1/client/projects responses (array or { partnerProjects, directProjects })
 * into a flat array safe for dashboard, directory, and support selectors.
 */
export function normalizeClientProjects(rawData: unknown): NormalizedClientProject[] {
  if (Array.isArray(rawData)) {
    return rawData;
  }
  if (!rawData || typeof rawData !== "object") {
    return [];
  }

  const obj = rawData as {
    partnerProjects?: Array<Record<string, any>>;
    directProjects?: Array<Record<string, any>>;
  };

  const partnerList: NormalizedClientProject[] = Array.isArray(obj.partnerProjects)
    ? obj.partnerProjects.map((p) => ({
        id: String(p.id || ""),
        projectCode: String(p.projectCode || "PRJ"),
        projectName: String(p.projectName || "Untitled Project"),
        status: String(p.status || "IN_PROGRESS"),
        progressPercentage: Number(p.progressPercentage || 0),
        expectedDeliveryDate: p.expectedDeliveryDate || null,
        requiredService: p.requiredService || null,
        companyName: p.companyName || null,
        createdAt: String(p.createdAt || new Date().toISOString()),
      }))
    : [];

  const directList: NormalizedClientProject[] = Array.isArray(obj.directProjects)
    ? obj.directProjects.map((p) => ({
        id: String(p.id || ""),
        projectCode: String(p.id || "PRJ").slice(-6).toUpperCase(),
        projectName: String(p.title || p.projectName || "Client Project"),
        status: String(p.status || "IN_PROGRESS"),
        progressPercentage: Number(p.progressPercentage || 0),
        expectedDeliveryDate: p.expectedDeliveryDate || null,
        requiredService: p.serviceType || null,
        companyName: null,
        createdAt: String(p.createdAt || new Date().toISOString()),
      }))
    : [];

  return [...partnerList, ...directList];
}

export interface NormalizedClientMilestone {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  order: number;
  targetDate?: string | null;
  completionDate?: string | null;
}

export interface NormalizedClientCommercial {
  activeProjects: Array<{
    id: string;
    projectCode: string;
    projectName: string;
    status: string;
    progressPercentage: number;
    expectedDeliveryDate?: string | null;
    requiredService?: string | null;
    companyName?: string | null;
    milestones: NormalizedClientMilestone[];
  }>;
  pendingPaymentRequests: Array<{
    id: string;
    label: string;
    amount: number;
    currency: string;
    status: string;
    token: string;
    payUrl: string;
    expiresAt: string;
    projectName: string;
    milestoneTitle?: string | null;
    createdAt: string;
  }>;
  settledInvoices: Array<{
    id: string;
    invoiceNumber: string;
    paymentRequestId: string;
    label: string;
    amount: number;
    currency: string;
    paymentMode?: string | null;
    paidAt: string;
    pdfUrl: string;
    projectName: string;
  }>;
}

/**
 * Normalizes /api/v1/client/commercial responses ({ partnerProjects } or legacy shape)
 * into the activeProjects / pendingPaymentRequests / settledInvoices structure.
 */
export function normalizeClientCommercial(rawData: unknown): NormalizedClientCommercial {
  const empty: NormalizedClientCommercial = {
    activeProjects: [],
    pendingPaymentRequests: [],
    settledInvoices: [],
  };

  if (!rawData || typeof rawData !== "object") {
    return empty;
  }

  const obj = rawData as Record<string, any>;
  if (
    Array.isArray(obj.activeProjects) ||
    Array.isArray(obj.pendingPaymentRequests) ||
    Array.isArray(obj.settledInvoices)
  ) {
    return {
      activeProjects: Array.isArray(obj.activeProjects) ? obj.activeProjects : [],
      pendingPaymentRequests: Array.isArray(obj.pendingPaymentRequests) ? obj.pendingPaymentRequests : [],
      settledInvoices: Array.isArray(obj.settledInvoices) ? obj.settledInvoices : [],
    };
  }

  const partnerProjects = Array.isArray(obj.partnerProjects) ? obj.partnerProjects : [];
  const activeProjects: NormalizedClientCommercial["activeProjects"] = [];
  const pendingPaymentRequests: NormalizedClientCommercial["pendingPaymentRequests"] = [];
  const settledInvoices: NormalizedClientCommercial["settledInvoices"] = [];

  for (const pp of partnerProjects) {
    const rawMilestones = Array.isArray(pp.milestones) ? pp.milestones : [];
    activeProjects.push({
      id: String(pp.id || ""),
      projectCode: String(pp.projectCode || "PRJ"),
      projectName: String(pp.projectName || "Project"),
      status: String(pp.status || "IN_PROGRESS"),
      progressPercentage: Number(pp.progressPercentage || 0),
      expectedDeliveryDate: pp.expectedDeliveryDate || null,
      requiredService: pp.requiredService || null,
      companyName: pp.companyName || null,
      milestones: rawMilestones.map((m: Record<string, any>, idx: number) => ({
        id: String(m.id || `m-${idx}`),
        title: String(m.title || "Milestone"),
        description: m.description || null,
        status: String(m.status || "NOT_STARTED"),
        order: Number(m.order ?? idx),
        targetDate: m.targetDate || null,
        completionDate: m.completionDate || null,
      })),
    });

    const prs = Array.isArray(pp.paymentRequests) ? pp.paymentRequests : [];
    for (const pr of prs) {
      if (pr.status === "PENDING") {
        pendingPaymentRequests.push({
          id: String(pr.id || ""),
          label: String(pr.label || "Milestone Payment"),
          amount: Number(pr.amount || 0),
          currency: String(pr.currency || "INR"),
          status: String(pr.status || "PENDING"),
          token: String(pr.token || ""),
          payUrl: String(pr.gatewayLinkUrl || `/pay/${pr.token}`),
          expiresAt: String(pr.expiresAt || new Date().toISOString()),
          projectName: String(pp.projectName || "Project"),
          milestoneTitle: pr.milestone?.title || null,
          createdAt: String(pr.createdAt || new Date().toISOString()),
        });
      }
      if (pr.status === "PAID" && pr.invoice) {
        settledInvoices.push({
          id: String(pr.invoice.id || ""),
          invoiceNumber: String(pr.invoice.invoiceNumber || ""),
          paymentRequestId: String(pr.id || ""),
          label: String(pr.label || "Invoice"),
          amount: Number(pr.amount || 0),
          currency: String(pr.currency || "INR"),
          paymentMode: pr.paymentMode || null,
          paidAt: String(pr.paidAt || pr.invoice.issuedAt || new Date().toISOString()),
          pdfUrl: String(pr.invoice.pdfUrl || `/api/v1/public/invoices/${pr.invoice.id}/pdf`),
          projectName: String(pp.projectName || "Project"),
        });
      }
    }
  }

  return { activeProjects, pendingPaymentRequests, settledInvoices };
}
