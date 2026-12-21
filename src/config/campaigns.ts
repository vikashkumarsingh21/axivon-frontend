/**
 * Campaign & Focused Solution Funnel Configuration (SRS Step 4)
 *
 * - Explicit ISO-8601 validity dates in IST (+05:30)
 * - Automatic hiding / labeling when offers expire (zero fake countdown timers)
 * - Synchronized with COMPANY, PRICING_PACKAGES, and portfolioProjects
 */

export interface CampaignOfferItem {
  id: string;
  slug: string;
  title: string;
  audienceTag: string;
  serviceInterest: string;
  startingPriceDisplay: string;
  timeline: string;
  offerBenefit: string;
  summary: string;
  deliverables: readonly string[];
  exclusions: readonly string[];
  funnelHref: string;
  evergreenHref: string;
  validFrom: string;
  validUntil: string;
}

export interface CampaignConfig {
  id: string;
  slug: string;
  name: string;
  headline: string;
  subheadline: string;
  badgeText: string;
  validFrom: string;
  validUntil: string;
  validityDisplay: string;
  upcomingTitle: string;
  upcomingMessage: string;
  expiredTitle: string;
  expiredMessage: string;
  offers: readonly CampaignOfferItem[];
  faqs: ReadonlyArray<{ question: string; answer: string }>;
}

export type CampaignStatus = "UPCOMING" | "ACTIVE" | "EXPIRED";

export interface FocusedFunnelConfig {
  slug: "business-website-development" | "custom-software-erp" | "ai-business-automation";
  funnelId: string;
  badge: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  serviceInterest: string;
  startingPriceLabel: string;
  timelineLabel: string;
  idealFor: readonly string[];
  heroSummary: string;
  architectureHighlights: ReadonlyArray<{ title: string; description: string }>;
  includedScope: readonly string[];
  excludedScope: readonly string[];
  proofSlugs: readonly string[];
  proofDisclaimer: string;
  faqs: ReadonlyArray<{ question: string; answer: string }>;
  evergreenLinks: ReadonlyArray<{ label: string; href: string }>;
  whatsappMessage: string;
}

export const NEW_YEAR_2027_CAMPAIGN: CampaignConfig = {
  id: "build_digital_future_2027",
  slug: "new-year-2027",
  name: "Build Your Digital Future 2027",
  headline: "Build Your Digital Future 2027",
  subheadline:
    "Launch a faster business website, custom software/ERP platform, or structured AI automation workflow for 2027 with transparent milestone pricing and complimentary launch architecture review.",
  badgeText: "2027 Digital Launch Window",
  validFrom: "2026-12-20T00:00:00+05:30",
  validUntil: "2027-01-31T23:59:59+05:30",
  validityDisplay: "Offer Valid: December 20, 2026 – January 31, 2027 (IST)",
  upcomingTitle: "Build Your Digital Future 2027 Opens December 20, 2026",
  upcomingMessage:
    "The 2027 launch campaign opens on December 20, 2026 (IST). Meanwhile, you can explore standard packages on our pricing page or request an estimate.",
  expiredTitle: "The Build Your Digital Future 2027 Campaign Has Ended",
  expiredMessage:
    "This seasonal launch window closed on January 31, 2027. You can still book a free discovery call under our standard evergreen pricing packages and service roadmaps.",
  offers: [
    {
      id: "ny27-business-website",
      slug: "business-website-development",
      title: "Business Website Development",
      audienceTag: "For Local Brands, Startups & Growing Teams",
      serviceInterest: "Business Website Development",
      startingPriceDisplay: "Starting at ₹7,999 (Tier 1) · ₹15,000 (Tier 2 Business)",
      timeline: "3–5 Days (Starter) · 2–3 Weeks (Business CMS)",
      offerBenefit: "Includes technical SEO + AEO baseline audit and schema setup at zero add-on fee",
      summary:
        "Mobile-first company websites, product showcases, or full e-commerce storefronts with WhatsApp lead routing and admin CMS.",
      deliverables: [
        "Responsive Next.js or React build tailored to mobile and desktop",
        "Structured contact/quote forms connected to email & WhatsApp",
        "On-page technical SEO, sitemap, and Organization/Service schema",
        "15 to 30 days post-launch technical support depending on tier",
      ],
      exclusions: [
        "Third-party domain name fees (billed at actual registrar rates)",
        "Paid advertising budgets (Meta / Google Ads spend)",
        "Hosting for Tier 3 & Tier 4 tiers (deployed to client cloud or Cloudflare)",
      ],
      funnelHref: "/solutions/business-website-development",
      evergreenHref: "/services/web-development",
      validFrom: "2026-12-20T00:00:00+05:30",
      validUntil: "2027-01-31T23:59:59+05:30",
    },
    {
      id: "ny27-custom-software-erp",
      slug: "custom-software-erp",
      title: "Custom Software & ERP Systems",
      audienceTag: "For Multi-Role Operations, Portals & SaaS",
      serviceInterest: "Custom Software & ERP",
      startingPriceDisplay: "Starting at ₹50,000* (Milestone Scope)",
      timeline: "Min. 3 Months* (Sprint-Based Delivery)",
      offerBenefit: "Includes written database schema blueprint and milestone rollout plan before kickoff",
      summary:
        "Role-based CRM portals, inventory/order workflows, client billing, partner dashboards, and custom web applications with full source transfer.",
      deliverables: [
        "PostgreSQL + Prisma relational data modeling and API RBAC",
        "Role-isolated admin, employee, client, or partner workspaces",
        "Payment gateway verification, PDF document generation & audit trails",
        "45 days custom post-launch warranty and engineering handover",
      ],
      exclusions: [
        "External SaaS licenses, SMS credits, or cloud infrastructure usage fees",
        "Physical hardware procurement or on-premise LAN cabling",
        "Undocumented scope expansions outside the signed milestone sheet",
      ],
      funnelHref: "/solutions/custom-software-erp",
      evergreenHref: "/services/custom-software-development",
      validFrom: "2026-12-20T00:00:00+05:30",
      validUntil: "2027-01-31T23:59:59+05:30",
    },
    {
      id: "ny27-ai-business-automation",
      slug: "ai-business-automation",
      title: "AI & Business Automation",
      audienceTag: "For Support Workflows, Lead Triage & Internal Ops",
      serviceInterest: "AI & Business Automation",
      startingPriceDisplay: "Scoped by Workflow (From ₹15,000+ Pilot)",
      timeline: "2–5 Weeks per Workflow",
      offerBenefit: "Includes human-in-the-loop safety guardrails and fallback evaluation checklist",
      summary:
        "Practical automation connecting website inquiries, email triage, WhatsApp notifications, document summaries, and internal copilot tools.",
      deliverables: [
        "Automated inquiry routing from website to CRM, Resend email, and sheets",
        "Controlled knowledge-base assistants with strict prompt/data boundaries",
        "Retry queues, delivery telemetry, and structured logging",
        "Human review fallbacks for edge cases and regulated workflows",
      ],
      exclusions: [
        "Third-party LLM API token bills and WhatsApp Business API template fees",
        "Fully unsupervised autonomous decisions in legal, tax, or medical domains",
        "Scraping or bypassing third-party platform restrictions",
      ],
      funnelHref: "/solutions/ai-business-automation",
      evergreenHref: "/services/ai-solutions",
      validFrom: "2026-12-20T00:00:00+05:30",
      validUntil: "2027-01-31T23:59:59+05:30",
    },
  ],
  faqs: [
    {
      question: "How long is the Build Your Digital Future 2027 offer valid?",
      answer:
        "The launch window runs strictly from December 20, 2026 through January 31, 2027 (IST). Projects initiated within that window keep their agreed milestone scope even if delivery continues into Q1/Q2 2027.",
    },
    {
      question: "What happens after I submit the campaign inquiry form?",
      answer:
        "Your inquiry is assigned a reference code immediately after saving to our database. Within one business day (Mon–Sat, IST), an engineer reviews your scope and sends a clear milestone quote—zero pressure or automated spam.",
    },
    {
      question: "Do I own the source code once my project is paid for?",
      answer:
        "Yes. Upon final milestone settlement, 100% of custom repository code, database schemas, and written deployment guides belong to your organization.",
    },
    {
      question: "Are domain registration and third-party API fees included?",
      answer:
        "Hosting is included only on Web Development Tiers 1 & 2 where explicitly marked. Domain registration, Tier 3/4 cloud hosting, payment gateway transaction fees, and third-party AI API credits are billed directly by those providers.",
    },
  ],
};

/**
 * Checks whether a campaign or individual offer with ISO validFrom/validUntil bounds
 * is strictly active at `now`.
 */
export function getCampaignStatus(
  bounds: { validFrom: string; validUntil: string },
  now: Date = new Date()
): CampaignStatus {
  const nowMs = now.getTime();
  const startMs = Date.parse(bounds.validFrom);
  const endMs = Date.parse(bounds.validUntil);

  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return "EXPIRED";
  }
  if (nowMs < startMs) return "UPCOMING";
  if (nowMs > endMs) return "EXPIRED";
  return "ACTIVE";
}

export function isCampaignOfferActive(
  bounds: { validFrom: string; validUntil: string },
  now: Date = new Date()
): boolean {
  return getCampaignStatus(bounds, now) === "ACTIVE";
}

export function getVisibleCampaignOffers(
  campaign: CampaignConfig = NEW_YEAR_2027_CAMPAIGN,
  now: Date = new Date()
): CampaignOfferItem[] {
  if (getCampaignStatus(campaign, now) !== "ACTIVE") {
    return [];
  }
  return campaign.offers.filter((offer) => isCampaignOfferActive(offer, now));
}

/**
 * Resolves a query param (`?track=` or `?service=`) to a matching offer ID.
 */
export function resolveCampaignOfferFromParam(
  rawParam: string | null | undefined,
  offers: readonly CampaignOfferItem[]
): string | undefined {
  if (!rawParam || offers.length === 0) return undefined;
  const normalized = rawParam.trim().toLowerCase();
  if (!normalized) return undefined;

  const matched = offers.find(
    (offer) =>
      offer.id.toLowerCase() === normalized ||
      offer.slug.toLowerCase() === normalized ||
      offer.serviceInterest.toLowerCase() === normalized
  );
  return matched?.id;
}

export const FOCUSED_FUNNELS: Record<FocusedFunnelConfig["slug"], FocusedFunnelConfig> = {
  "business-website-development": {
    slug: "business-website-development",
    funnelId: "funnel_business_website",
    badge: "Focused Solution · Web Engineering",
    title: "Business Website Development",
    metaTitle: "Business Website Development for Indian Startups & SMEs",
    metaDescription:
      "Fast, mobile-ready business websites built with Next.js, clear transparent pricing starting at ₹7,999, technical SEO foundations, and WhatsApp lead routing.",
    serviceInterest: "Business Website Development",
    startingPriceLabel: "Starting at ₹7,999 (Starter) · ₹15,000 (Business CMS)",
    timelineLabel: "3–5 Days to 3 Weeks depending on tier",
    idealFor: [
      "Local hospitality, showroom, retail & service businesses",
      "B2B startups needing credible conversion landing pages",
      "Brands migrating slow WordPress sites to modern React / Next.js",
    ],
    heroSummary:
      "Turn visitors into qualified calls and WhatsApp inquiries with a fast, search-structured business website engineered for real Indian mobile networks—no bloated page builders.",
    architectureHighlights: [
      {
        title: "Speed-First Core Web Vitals",
        description:
          "Server-rendered HTML and optimized media sizing keep initial page loads responsive even on mid-range mobile connections.",
      },
      {
        title: "Verified SEO & Schema Ready",
        description:
          "Clean heading hierarchy, canonical tags, sitemap wiring, and Organization/Service JSON-LD structured strictly around real page content.",
      },
      {
        title: "Conversion-Focused Lead Capture",
        description:
          "Server-validated inquiry forms, instant email acknowledgments, and direct WhatsApp click-to-chat options tailored for Indian buyers.",
      },
    ],
    includedScope: [
      "Custom responsive layout across 360px mobile, tablet & desktop",
      "Transparent milestone scope across Tier 1 (Starter), Tier 2 (Business), or Tier 3 (E-Commerce)",
      "Direct WhatsApp & server-validated inquiry form integration",
      "Basic SEO or full SEO + AEO + GEO technical setup (per selected tier)",
      "15 to 30 days complimentary post-launch engineering support",
    ],
    excludedScope: [
      "New domain name registration fees (registered cleanly under your company account)",
      "Hosting on Tier 3 & Tier 4 systems beyond Tiers 1–2",
      "Paid ad spend (Google Ads / Meta campaigns) and ongoing monthly copywriting retainers",
    ],
    proofSlugs: ["purvarang-family-restaurant", "udaan-furniture"],
    proofDisclaimer:
      "Every case study shown is tagged accurately by origin (`Client Project`) with verifiable live links.",
    faqs: [
      {
        question: "Which web package should a growing service or showroom brand choose?",
        answer:
          "If you only need a clean 1–5 page digital presence, Tier 1 (₹7,999) launches in 3–5 days. If you want an editable CMS/CRM dashboard, client login, or analytics with up to 10 pages, Tier 2 Business (₹15,000) is usually the best fit.",
      },
      {
        question: "Can I upgrade a Starter site into an E-Commerce store later?",
        answer:
          "Yes. Because we engineer modular TypeScript/Next.js components rather than locked templates, pages and forms carry forward smoothly into Tier 3 E-Commerce or custom workflows.",
      },
      {
        question: "Do you handle copy editing and privacy compliance pages?",
        answer:
          "Yes, we help structure service messaging and integrate standard privacy/cookie acknowledgments across every lead form.",
      },
    ],
    evergreenLinks: [
      { label: "All Web Development Capabilities", href: "/services/web-development" },
      { label: "Compare Transparent Packages & Add-Ons", href: "/pricing" },
      { label: "Explore 2027 Launch Campaign", href: "/new-year-2027" },
    ],
    whatsappMessage: "Hi Axivon, I want to discuss a Business Website Development project.",
  },
  "custom-software-erp": {
    slug: "custom-software-erp",
    funnelId: "funnel_custom_software_erp",
    badge: "Focused Solution · Software & ERP",
    title: "Custom Software & ERP Systems",
    metaTitle: "Custom Software, CRM Portals & ERP Engineering",
    metaDescription:
      "Bespoke web applications, multi-role portals, CRM/ERP dashboards, billing workflows, and PostgreSQL/Prisma APIs built with full source ownership.",
    serviceInterest: "Custom Software & ERP",
    startingPriceLabel: "Starting at ₹50,000* (Milestone-Based)",
    timelineLabel: "Min. 3 Months* (Phased Sprint Releases)",
    idealFor: [
      "Agencies & B2B teams outgrowing spreadsheets and manual billing",
      "Organizations needing role-based portals (Admin, Employee, Partner, Client)",
      "Founders building vertical SaaS products with strict data ownership",
    ],
    heroSummary:
      "Replace fragmented spreadsheets with an authoritative, role-scoped platform—covering leads, project milestones, Razorpay/Stripe payments, PDF contract generation, and audit logs.",
    architectureHighlights: [
      {
        title: "Authoritative Backend RBAC & Audit Logs",
        description:
          "Every operational endpoint verifies session role boundaries server-side rather than trusting client UI visibility alone.",
      },
      {
        title: "PostgreSQL Data Integrity & Concurrency Safety",
        description:
          "Transactional writes, optimistic versioning, and idempotent payment reconciliation keep accounting and status workflows consistent.",
      },
      {
        title: "Clean Handover & Full Repository Ownership",
        description:
          "Documented Prisma schemas, TypeScript API contracts, and CI builds stay completely owned by your company.",
      },
    ],
    includedScope: [
      "Discovery architecture blueprint & normalized relational database design",
      "Role-isolated portals with password/session security and audit logs",
      "Document generation (offers, invoices, contracts) & payment gateway webhooks",
      "End-to-end automated integration tests for critical flows",
      "45 days post-launch stabilization support",
    ],
    excludedScope: [
      "Third-party SaaS subscriptions (database hosting tiers, transactional email volume, SMS gateways)",
      "Legacy on-premise mainframe or closed proprietary hardware drivers",
      "Post-handover ongoing feature sprints outside the signed milestone scope",
    ],
    proofSlugs: ["axivon-technologies", "nani-tathagat"],
    proofDisclaimer:
      "Includes both client engagements (`Client Project`) and our own multi-role operational architecture (`Internal Platform`), labeled clearly without inflation.",
    faqs: [
      {
        question: "Why start custom ERP/portal development with a written schema blueprint?",
        answer:
          "Most custom software overruns come from ambiguous roles and workflow transitions. Locking database models, permission matrices, and milestone criteria upfront keeps build estimates predictable.",
      },
      {
        question: "Can Axivon integrate Razorpay, Zoho/Tally exports, or existing PostgreSQL databases?",
        answer:
          "Yes. Our engineering team regularly wires idempotent payment webhooks, Excel/CSV accounting exports, and typed REST APIs into existing company data stores.",
      },
      {
        question: "Is mobile app access supported for internal staff or partners?",
        answer:
          "Yes, we can expose versioned APIs compatible with responsive web portals, Capacitor Android wrappers, or native Kotlin clients.",
      },
    ],
    evergreenLinks: [
      { label: "Full Custom Software Capabilities", href: "/services/custom-software-development" },
      { label: "View Tier 4 SaaS & Custom Architecture", href: "/pricing" },
      { label: "See Multi-Role Portfolio Architecture", href: "/portfolio/axivon-technologies" },
    ],
    whatsappMessage: "Hi Axivon, I want to scope a Custom Software / ERP platform.",
  },
  "ai-business-automation": {
    slug: "ai-business-automation",
    funnelId: "funnel_ai_automation",
    badge: "Focused Solution · Automation & AI",
    title: "AI & Business Automation",
    metaTitle: "Practical AI Assistants & Business Workflow Automation",
    metaDescription:
      "Automate lead routing, customer inquiry triage, email/WhatsApp follow-ups, and controlled knowledge-base assistants with human-in-the-loop guardrails.",
    serviceInterest: "AI & Business Automation",
    startingPriceLabel: "Scoped from ₹15,000+ per Workflow",
    timelineLabel: "2–5 Weeks (Pilot to Production)",
    idealFor: [
      "Sales and support teams losing leads due to slow manual follow-ups",
      "Growing firms wanting structured document summaries and CRM sync",
      "Teams seeking grounded AI Q&A assistants without hallucination risks",
    ],
    heroSummary:
      "Automate repetitive lead capture, routing, notifications, and document workflows with deterministic queues and human oversight—never fragile black-box promises.",
    architectureHighlights: [
      {
        title: "Deterministic Workflow Queues First",
        description:
          "Before reaching for an LLM, we automate lead enrichment, Resend notifications, calendar routing, and retry queues cleanly in code.",
      },
      {
        title: "Human-in-the-Loop Safety Boundaries",
        description:
          "AI summaries and chat triage surface confidence context and hand off smoothly to real staff instead of fabricating prices or legal terms.",
      },
      {
        title: "Telemetry & Zero-Secret Logging",
        description:
          "Every automated job logs bounded delivery status while keeping customer PII, OTPs, and API keys redacted.",
      },
    ],
    includedScope: [
      "Workflow mapping & manual bottleneck identification",
      "API/webhook automation linking website forms, CRM, email & WhatsApp notifications",
      "Scoped RAG / support assistant prompt guardrails and human escalation triggers",
      "Automated retry handling and failure telemetry alerts",
    ],
    excludedScope: [
      "Usage-based external model provider token fees (OpenAI, Gemini, etc.)",
      "Unsupervised autonomous financial, medical, or legal approvals",
      "Bot automation intended to bypass CAPTCHAs, rate limits, or platform policies",
    ],
    proofSlugs: ["nani-tathagat", "axivon-technologies"],
    proofDisclaimer:
      "Examples reflect documented `Client Project` lead-automation builds and `Internal Platform` workflow telemetry rather than synthetic benchmarks.",
    faqs: [
      {
        question: "Does every business need a generative AI model to automate operations?",
        answer:
          "Usually no. Roughly 80% of wasted manual time is solved more reliably and cheaply with structured API webhooks, validated forms, scheduled cron jobs, and automated email/CRM sync—adding AI only where unstructured text genuinely needs classification or drafting.",
      },
      {
        question: "How do you prevent customer-facing AI widgets from inventing prices or policies?",
        answer:
          "We anchor responses to verified static configuration, disable unverified commitments, clearly explain AI usage limits on `/ai-usage`, and route commercial quotes straight to human engineers.",
      },
      {
        question: "What third-party channels can be automated together?",
        answer:
          "Website inquiry forms, Resend transactional email, Razorpay payment confirmations, WhatsApp Business links/alerts, Google Sheets/Apps Script, and internal admin dashboards.",
      },
    ],
    evergreenLinks: [
      { label: "AI Solutions Overview", href: "/services/ai-solutions" },
      { label: "Systems Automation Overview", href: "/services/automation" },
      { label: "Review AI Usage & Disclosure Standards", href: "/ai-usage" },
    ],
    whatsappMessage: "Hi Axivon, I want to automate lead/business workflows with AI & APIs.",
  },
};

export const FOCUSED_FUNNEL_LIST: readonly FocusedFunnelConfig[] = [
  FOCUSED_FUNNELS["business-website-development"],
  FOCUSED_FUNNELS["custom-software-erp"],
  FOCUSED_FUNNELS["ai-business-automation"],
];
