export type IndustryEmblemKind =
  | "education"
  | "healthcare"
  | "retail"
  | "hospitality"
  | "real-estate"
  | "saas";

export interface IndustrySector {
  slug: string;
  index: string;
  eyebrow: string;
  title: string;
  emblem: IndustryEmblemKind;
  summary: string;
  tags: string[];
  challenges: string[];
  deliverables: string[];
  stack: string;
  timelineRange: string;
  relatedLink: {
    label: string;
    href: string;
    kind: "Client Case Study" | "Live Demo";
  };
}

export const INDUSTRIES_CATALOG: IndustrySector[] = [
  {
    slug: "education-institutes",
    index: "01",
    eyebrow: "EDUCATION & INSTITUTES",
    title: "Education & Institutes",
    emblem: "education",
    summary:
      "Automating student records, complex fee schedules, role-based LMS workflows, and administrative compliance.",
    tags: ["School ERP", "Multi-Campus LMS", "Billing"],
    challenges: [
      "Manual admission sheets, fee reminders, and attendance reconciliation across classes or campuses.",
      "Disconnected parent, teacher, and student access leading to support bottlenecks.",
      "Lack of auditable report cards, certificate tracking, and fee settlement history.",
    ],
    deliverables: [
      "Student & batch records with role-based staff/parent/student logins",
      "Fee schedules, automated receipts, and payment gateway reconciliation",
      "Assignment portals, attendance ledgers, and verifiable PDF certificates",
      "Responsive mobile-first dashboards with exportable CSV/PDF reports",
    ],
    stack: "Next.js · Node.js · PostgreSQL · Prisma",
    timelineRange: "6–12 Weeks Scoped",
    relatedLink: {
      label: "Explore EduSmart LMS Demo",
      href: "/demo-projects/education/edusmart",
      kind: "Live Demo",
    },
  },
  {
    slug: "healthcare-clinics",
    index: "02",
    eyebrow: "HEALTHCARE & CLINICS",
    title: "Healthcare & Clinics",
    emblem: "healthcare",
    summary:
      "Patient scheduling, secure electronic health records, diagnostic workflows, and automated billing pipelines.",
    tags: ["Clinic Management", "EHR", "Secure Billing"],
    challenges: [
      "Double-booked doctor slots and fragmented WhatsApp/phone appointment reminders.",
      "Paper prescriptions and scattered diagnostic PDFs across reception desks.",
      "Role-permission gaps exposing sensitive patient records to unauthorized staff.",
    ],
    deliverables: [
      "Online appointment booking with slot rules and automated reminders",
      "Role-based patient records, visit notes, and encrypted document storage",
      "Invoice generation, payment tracking, and clinic utilization reports",
      "WCAG 2.2 AA accessible patient portals tuned for mobile networks",
    ],
    stack: "Next.js · TypeScript · PostgreSQL · Encrypted Storage",
    timelineRange: "6–12 Weeks Scoped",
    relatedLink: {
      label: "Explore MediCare Clinic Demo",
      href: "/demo-projects/healthcare/medicare",
      kind: "Live Demo",
    },
  },
  {
    slug: "retail-ecommerce",
    index: "03",
    eyebrow: "RETAIL & E-COMMERCE",
    title: "Retail & E-Commerce",
    emblem: "retail",
    summary:
      "Real-time inventory synchronization, multi-channel checkout, order dispatch, and CRM integration.",
    tags: ["Inventory Sync", "Cart Engines", "Omnichannel"],
    challenges: [
      "Slow catalog sites that lose mobile shoppers before checkout.",
      "Overselling stock across physical showrooms, WhatsApp orders, and online carts.",
      "Manual invoice creation, COD verification, and courier tracking follow-ups.",
    ],
    deliverables: [
      "Fast storefront with category filters, search, wishlist, and mobile checkout",
      "Inventory sync, Razorpay/UPI gateway, COD confirmation, and PDF invoices",
      "Role-based admin panel for orders, stock alerts, and customer CRM",
      "Technical SEO, product schema, and conversion-focused analytics",
    ],
    stack: "Next.js · React · PostgreSQL · Payment APIs",
    timelineRange: "3–6 Weeks Scoped",
    relatedLink: {
      label: "Udaan Furniture Case Study",
      href: "/portfolio/udaan-furniture",
      kind: "Client Case Study",
    },
  },
  {
    slug: "hospitality-leisure",
    index: "04",
    eyebrow: "HOSPITALITY & LEISURE",
    title: "Hospitality & Leisure",
    emblem: "hospitality",
    summary:
      "Unified reservation management, digital guest booking, kitchen workflows, and staff scheduling.",
    tags: ["Booking Engines", "POS", "Operations"],
    challenges: [
      "Heavy reliance on commission-taking aggregators instead of direct bookings.",
      "Outdated PDF menus that break on mobile screens and hurt local SEO.",
      "Unstructured inquiry follow-ups for events, dining reservations, or room stays.",
    ],
    deliverables: [
      "Editorial hospitality website with structured digital menus & photo galleries",
      "Direct table/room inquiry forms routed cleanly to WhatsApp and CRM",
      "Booking availability logic, staff schedules, and guest review loops",
      "Local search schema and fast mobile Core Web Vitals optimization",
    ],
    stack: "Next.js · React · Tailwind CSS · WhatsApp API",
    timelineRange: "2–5 Weeks Scoped",
    relatedLink: {
      label: "Purvarang Restaurant Case Study",
      href: "/portfolio/purvarang-family-restaurant",
      kind: "Client Case Study",
    },
  },
  {
    slug: "real-estate-property",
    index: "05",
    eyebrow: "REAL ESTATE & PROPERTY",
    title: "Real Estate & Property",
    emblem: "real-estate",
    summary:
      "Multi-property portfolios, tenant portals, lease automation, and financial ledger tracking.",
    tags: ["Property Management", "Leases", "CRM"],
    challenges: [
      "Stale property listings managed through disconnected spreadsheets.",
      "Missed buyer leads without structured follow-up stages or site-visit scheduling.",
      "Manual rent schedules, lease renewals, and maintenance ticket logs.",
    ],
    deliverables: [
      "Filterable property catalog with floor plans, galleries, and location context",
      "Lead capture CRM with source attribution and site-visit booking workflows",
      "Owner/tenant dashboards for documents, invoices, and maintenance logs",
      "SEO landing pages tuned for city, neighborhood, and property-type queries",
    ],
    stack: "Next.js · TypeScript · PostgreSQL · REST APIs",
    timelineRange: "4–8 Weeks Scoped",
    relatedLink: {
      label: "Explore EstateVista Demo",
      href: "/demo-projects/real-estate/estatevista",
      kind: "Live Demo",
    },
  },
  {
    slug: "b2b-saas-enterprise",
    index: "06",
    eyebrow: "B2B SAAS & ENTERPRISE",
    title: "B2B SaaS & Enterprise",
    emblem: "saas",
    summary:
      "Multi-tenant subscription billing, client dashboards, API conduits, and automated user onboarding.",
    tags: ["SaaS Billing", "API Pipelines", "Customer Dashboards"],
    challenges: [
      "Brittle prototypes needing secure multi-tenant RBAC and audit trails before scale.",
      "Fragmented internal workflows slowed down by manual CSV transfers.",
      "Slow marketing sites failing to explain product value clearly to buyers.",
    ],
    deliverables: [
      "Multi-tenant architecture, RBAC permissions, and immutable audit logging",
      "Subscription billing, webhooks, customer dashboards, and onboarding flows",
      "AI-assisted workflow routing, RAG search, and API integration layers",
      "Clean TypeScript monorepo or modular codebase with 100% IP transfer",
    ],
    stack: "Next.js · Node.js · Python · PostgreSQL · Redis",
    timelineRange: "8–16 Weeks Scoped",
    relatedLink: {
      label: "Nani Tathagat Case Study",
      href: "/portfolio/nani-tathagat",
      kind: "Client Case Study",
    },
  },
];

export function getIndustryBySlug(slug: string): IndustrySector | undefined {
  return INDUSTRIES_CATALOG.find((item) => item.slug === slug);
}
