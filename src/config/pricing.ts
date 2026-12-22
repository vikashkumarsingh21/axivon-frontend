/**
 * PRICING & PACKAGES CONFIGURATION
 *
 * Official Web Development & Software Engagement Packages for Axivon Technologies.
 * Keep inclusions, pricing indicators, and visual references synchronized across
 * /services/web-development, /services, /pricing, and /contact.
 */

export interface PricingPackage {
  id: string;
  tierLabel?: string;
  name: string;
  tagline: string;
  badge?: string;
  popular?: boolean;
  /**
   * Starting price in INR.
   * Set to null for custom quote-based pricing. Renders "Get a quote".
   */
  price: number | null;
  priceDisplay?: string;
  priceNote?: string;
  billingPeriod: string;
  summary: string;
  serviceSlug: string;
  packageSlug: string;
  image?: string;
  imageAlt?: string;
  hostingDomainNote?: string;
  inclusions: {
    pages: string;
    responsive: string;
    contactAndLead: string;
    whatsapp: string;
    seo: string;
    performance: string;
    deliveryTime: string;
    revisions: string;
    support: string;
    techStack: string;
  };
  features: string[];
}

export interface WebDevelopmentOverviewSpec {
  title: string;
  startingPrice: string;
  deliverySummary: string;
  image: string;
  imageAlt: string;
  whatWeBuild: string[];
  keyHighlights: string[];
}

export interface PricingAddOn {
  id: string;
  title: string;
  description: string;
  priceEstimate: string;
  category: "Design & Content" | "Functionality" | "Growth & Maintenance";
}

export interface PricingComparisonCategory {
  category: string;
  rows: {
    feature: string;
    starter: string | boolean;
    business: string | boolean;
    growth: string | boolean;
    custom: string | boolean;
    tooltip?: string;
  }[];
}

export interface PricingFAQ {
  question: string;
  answer: string;
  category?: string;
}

export const WEB_DEVELOPMENT_OVERVIEW: WebDevelopmentOverviewSpec = {
  title: "Web Development",
  startingPrice: "₹7,999",
  deliverySummary: "Delivery: 3–4 Days (Landing Page) | 1–6 Months (Custom)",
  image: "/assets/images/services/packages/web-development-overview.jpg",
  imageAlt:
    "Axivon Technologies Web Development overview displaying custom business websites, e-commerce, web applications, landing pages, key highlights, and starting package rates",
  whatWeBuild: [
    "Business & Corporate Websites",
    "E-Commerce",
    "Custom Web Applications",
    "Landing Pages",
  ],
  keyHighlights: [
    "React & Modern Tech Stack",
    "Mobile Responsive",
    "SEO-Friendly",
    "Admin Dashboard",
  ],
};

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: "starter",
    tierLabel: "Tier 1",
    name: "Starter Website",
    tagline: "Essential web presence with clean responsive layout and basic SEO",
    badge: "Fixed Base Scope",
    popular: false,
    price: 7999,
    priceDisplay: "₹7,999",
    priceNote: "Fixed base · starting at ₹7,999",
    billingPeriod: "one-time",
    summary:
      "Fast 1–5 page website combining curated templates and custom styling to launch your brand online quickly.",
    serviceSlug: "web-development",
    packageSlug: "starter",
    image: "/assets/images/services/packages/tier-1-starter-website.jpg",
    imageAlt:
      "Tier 1 Starter Website package sheet — ₹7,999 with 3–5 days delivery, 1–5 pages, basic SEO, hosting included, and 15-day / 3-change support",
    hostingDomainNote: "Hosting included · Domain excluded",
    inclusions: {
      pages: "1–5 pages",
      responsive: "Mobile, tablet & desktop responsive layout",
      contactAndLead: "Enquiry & lead capture section",
      whatsapp: "Direct WhatsApp click-to-chat button",
      seo: "Basic SEO",
      performance: "Hosting included · Domain excluded",
      deliveryTime: "3–5 days",
      revisions: "Up to 3 changes within 15 days",
      support: "15-day / 3-change support",
      techStack: "Next.js / React / Tailwind CSS",
    },
    features: [
      "1–5 pages",
      "Template / custom design",
      "Subtle animation",
      "Basic SEO",
      "Hosting included",
      "15-day / 3-change support",
      "Domain excluded",
    ],
  },
  {
    id: "business",
    tierLabel: "Tier 2",
    name: "Business / Premium",
    tagline: "Dynamic business site with CMS/CRM, login/signup, analytics & SEO+AEO+GEO",
    badge: "Most Popular",
    popular: true,
    price: 15000,
    priceDisplay: "₹15,000",
    priceNote: "Starting at ₹15,000",
    billingPeriod: "one-time",
    summary:
      "Built for growing businesses needing up to 10 pages, CMS/CRM workflows, login/signup, analytics, enquiry forms, and search visibility.",
    serviceSlug: "web-development",
    packageSlug: "business",
    image: "/assets/images/services/packages/tier-2-business-website.jpg",
    imageAlt:
      "Tier 2 Business / Premium Website package sheet — ₹15,000 with 2–3 weeks delivery, up to 10 pages plus CMS/CRM, login/signup, analytics, SEO+AEO+GEO, and hosting included",
    hostingDomainNote: "Hosting included · Domain excluded",
    inclusions: {
      pages: "Up to 10 pages + CMS/CRM",
      responsive: "Mobile-responsive custom design",
      contactAndLead: "Enquiry form, login/signup & admin dashboard",
      whatsapp: "WhatsApp routing & visitor analytics",
      seo: "SEO+AEO+GEO",
      performance: "Hosting included · Domain excluded",
      deliveryTime: "2–3 weeks",
      revisions: "Up to 3 UI/UX changes within 30 days",
      support: "30-day / 3 UI/UX change support",
      techStack: "Next.js / React / Tailwind CSS / CMS",
    },
    features: [
      "Up to 10 pages + CMS/CRM",
      "Login / signup & admin dashboard",
      "Analytics & enquiry form",
      "SEO+AEO+GEO",
      "Hosting included",
      "30-day / 3 UI/UX change support",
      "Domain excluded",
    ],
  },
  {
    id: "growth",
    tierLabel: "Tier 3",
    name: "E-Commerce",
    tagline: "Full online storefront for up to 50 products with payments, COD/invoice & RBAC",
    badge: "Recommended for Commerce",
    popular: false,
    price: 27999,
    priceDisplay: "₹27,999",
    priceNote: "Starting at ₹27,999",
    billingPeriod: "one-time",
    summary:
      "Complete digital storefront with 15+ pages, CMS/CRM for up to 50 products, payment gateway, COD/invoice, RBAC login, and CRM/WhatsApp integrations.",
    serviceSlug: "web-development",
    packageSlug: "ecommerce",
    image: "/assets/images/services/packages/tier-3-ecommerce-store.jpg",
    imageAlt:
      "Tier 3 E-Commerce package sheet — ₹27,999 with 3–5 weeks delivery, 15+ pages and up to 50 products CMS/CRM, payment gateway, COD/invoice, RBAC login, orders and inventory analytics",
    hostingDomainNote: "Hosting & domain excluded",
    inclusions: {
      pages: "15+ pages + CMS/CRM (up to 50 products)",
      responsive: "All Tier 2 capabilities included",
      contactAndLead: "RBAC login, orders, inventory & analytics",
      whatsapp: "Email, map, CRM & WhatsApp integration",
      seo: "SEO+AEO+GEO",
      performance: "Payment gateway & COD/invoice · Hosting/domain excluded",
      deliveryTime: "3–5 weeks",
      revisions: "Up to 5 UI/UX changes within 30 days",
      support: "30-day / 5 UI/UX change support",
      techStack: "Next.js / TypeScript / Payment Gateway / RBAC",
    },
    features: [
      "15+ pages + CMS/CRM (up to 50 products)",
      "Payment gateway & COD/invoice",
      "RBAC login",
      "Orders, inventory & analytics",
      "Email, map, CRM & WhatsApp integration",
      "SEO+AEO+GEO",
      "30-day / 5 UI/UX change support",
      "Hosting & domain excluded",
    ],
  },
  {
    id: "custom",
    tierLabel: "Tier 4",
    name: "Custom Web App / SaaS",
    tagline: "Custom architecture, multi-role workflows & bespoke SaaS capabilities",
    badge: "Quote-Based Scope",
    popular: false,
    price: 50000,
    priceDisplay: "₹50,000+",
    priceNote: "Quote-based · from ₹50,000+",
    billingPeriod: "project-based",
    summary:
      "Tailored multi-module engineering combining Tiers 1–3 capabilities with custom architecture, advanced SEO+AEO+GEO, and 45-day custom support.",
    serviceSlug: "web-development",
    packageSlug: "custom",
    image: "/assets/images/services/packages/tier-4-custom-saas.jpg",
    imageAlt:
      "Tier 4 Custom Web App and SaaS package sheet — ₹50,000+ with minimum 3 months delivery, custom architecture, advanced SEO+AEO+GEO, and 45-day custom support",
    hostingDomainNote: "Hosting & domain excluded",
    inclusions: {
      pages: "Custom architecture & modules",
      responsive: "Tiers 1–3 capabilities + custom features",
      contactAndLead: "Multi-role dashboards, RBAC & custom workflows",
      whatsapp: "Custom CRM, email, WhatsApp & webhook APIs",
      seo: "Advanced SEO+AEO+GEO",
      performance: "Hosting & domain excluded",
      deliveryTime: "Min. 3 months",
      revisions: "Sprint-based reviews per written scope",
      support: "45-day custom support",
      techStack: "Next.js / TypeScript / Node.js / PostgreSQL",
    },
    features: [
      "Custom architecture",
      "Tiers 1–3 capabilities + custom features",
      "Advanced SEO+AEO+GEO",
      "45-day custom support",
      "Hosting & domain excluded",
    ],
  },
];

export const PRICING_COMPARISON_MATRIX: PricingComparisonCategory[] = [
  {
    category: "Pricing, Scope & Design",
    rows: [
      {
        feature: "Investment Model",
        starter: "₹7,999 (fixed base)",
        business: "₹15,000 (starting from)",
        growth: "₹27,999 (starting from)",
        custom: "₹50,000+ (quote-based)",
      },
      {
        feature: "Delivery Timeline",
        starter: "3–5 days",
        business: "2–3 weeks",
        growth: "3–5 weeks",
        custom: "Min. 3 months",
      },
      {
        feature: "Pages & Content Architecture",
        starter: "1–5 pages",
        business: "Up to 10 pages + CMS/CRM",
        growth: "15+ pages + CMS/CRM (up to 50 products)",
        custom: "Custom architecture & modules",
      },
      {
        feature: "Design & Motion",
        starter: "Template / custom design + subtle animation",
        business: "Custom responsive design + subtle animation",
        growth: "Custom storefront UX + Tier 2 base",
        custom: "Tiers 1–3 capabilities + custom features",
      },
    ],
  },
  {
    category: "Platform Features & Integrations",
    rows: [
      {
        feature: "Login / Signup & RBAC",
        starter: false,
        business: "Login / signup",
        growth: "RBAC login",
        custom: "Enterprise RBAC & custom auth",
      },
      {
        feature: "Analytics & Admin Tools",
        starter: false,
        business: "Analytics + CMS/CRM",
        growth: "Orders, inventory & analytics",
        custom: "Custom dashboards & reporting",
      },
      {
        feature: "Payment Gateway & COD / Invoice",
        starter: false,
        business: false,
        growth: true,
        custom: true,
      },
      {
        feature: "Enquiry, Email, Map, CRM & WhatsApp",
        starter: "Basic enquiry / WhatsApp CTA",
        business: "Enquiry form + CMS/CRM",
        growth: "Email, map, CRM & WhatsApp integration",
        custom: "Custom APIs & workflow automation",
      },
      {
        feature: "Search Optimization",
        starter: "Basic SEO",
        business: "SEO+AEO+GEO",
        growth: "SEO+AEO+GEO",
        custom: "Advanced SEO+AEO+GEO",
      },
    ],
  },
  {
    category: "Exclusions & External Costs",
    rows: [
      {
        feature: "Domain Registration",
        starter: "Excluded",
        business: "Excluded",
        growth: "Excluded",
        custom: "Excluded",
      },
      {
        feature: "Production Hosting",
        starter: "Included",
        business: "Included",
        growth: "Excluded (client-owned billing)",
        custom: "Excluded (client-owned billing)",
      },
      {
        feature: "Third-Party API & Subscription Costs",
        starter: "Excluded",
        business: "Excluded",
        growth: "Excluded (gateway/email/maps fees)",
        custom: "Excluded (cloud/LLM/API fees)",
      },
      {
        feature: "Applicable Taxes",
        starter: "Excluded (billed as applicable)",
        business: "Excluded (billed as applicable)",
        growth: "Excluded (billed as applicable)",
        custom: "Excluded (billed as applicable)",
      },
    ],
  },
  {
    category: "Revisions, Support & Ownership",
    rows: [
      {
        feature: "Included Revisions",
        starter: "Up to 3 changes",
        business: "Up to 3 UI/UX changes",
        growth: "Up to 5 UI/UX changes",
        custom: "Sprint-based per written scope",
      },
      {
        feature: "Post-Launch Support Window",
        starter: "15-day / 3-change support",
        business: "30-day / 3 UI/UX change support",
        growth: "30-day / 5 UI/UX change support",
        custom: "45-day custom support",
      },
      {
        feature: "Source Code & IP Ownership",
        starter: true,
        business: true,
        growth: true,
        custom: true,
      },
    ],
  },
];

export interface PricingMilestoneStage {
  step: string;
  title: string;
  description: string;
  note: string;
}

export const PRICING_PAYMENT_MILESTONES: PricingMilestoneStage[] = [
  {
    step: "01",
    title: "Written Scope & Kickoff",
    description:
      "Before engineering starts, we agree on exact pages, integrations, exclusions, delivery dates, and invoice milestones in writing.",
    note: "Initial kickoff milestone unlocks design & build",
  },
  {
    step: "02",
    title: "Staging Preview & Feedback",
    description:
      "You review working pages on a private staging URL and submit your included UI/UX revision batch before launch.",
    note: "Mid-project milestone tied to verified review",
  },
  {
    step: "03",
    title: "Production Launch & Handover",
    description:
      "After QA verification, final settlement transfers production deployment, documentation, and 100% source code ownership.",
    note: "Support window begins at live handover",
  },
];

export const PRICING_ADD_ONS: PricingAddOn[] = [
  {
    id: "domain-setup",
    title: "Custom Domain & DNS Configuration",
    description:
      "End-to-end assistance with domain purchase under your own registrar account, Cloudflare DNS routing, and business email DNS records.",
    priceEstimate: "Billed at registrar cost + setup",
    category: "Growth & Maintenance",
  },
  {
    id: "extra-pages",
    title: "Additional Custom Pages or Catalog Slots",
    description:
      "Expand beyond base page or 50-product limits with tailored service, landing, or category pages matching your design system.",
    priceEstimate: "Quote based on page count",
    category: "Design & Content",
  },
  {
    id: "payment-gateway",
    title: "Payment Gateway Integration (Razorpay / Stripe)",
    description:
      "Checkout integration supporting UPI, cards, NetBanking, webhook verification, and automated PDF invoices for Tier 1/2 builds.",
    priceEstimate: "Included in Tier 3+",
    category: "Functionality",
  },
  {
    id: "booking-system",
    title: "Online Appointment / Table Booking System",
    description:
      "Self-service calendar scheduling with time-slot management, WhatsApp confirmation alerts, and admin availability controls.",
    priceEstimate: "Available as package add-on",
    category: "Functionality",
  },
  {
    id: "maintenance-plan",
    title: "Ongoing Maintenance & Cloud Management",
    description:
      "Uptime monitoring, dependency & security patching, cloud backups, and monthly iteration hours after your initial free support period.",
    priceEstimate: "Monthly or Annual retainer",
    category: "Growth & Maintenance",
  },
  {
    id: "copywriting",
    title: "Conversion Copywriting & Bilingual Localization",
    description:
      "Structured, SEO/AEO/GEO-friendly headlines and bilingual English/Hindi interfaces crafted for higher engagement across India.",
    priceEstimate: "Per page / custom scope",
    category: "Design & Content",
  },
];

export const PRICING_FAQS: PricingFAQ[] = [
  {
    question: "What is the difference between fixed base, starting-from, and quote-based pricing?",
    answer:
      "Tier 1 (Starter Website, ₹7,999) covers a fixed base scope of 1–5 pages. Tier 2 (₹15,000) and Tier 3 (₹27,999) are starting-from rates that adjust if you request extra pages, products beyond 50, or third-party integrations. Tier 4 (Custom Web App / SaaS, ₹50,000+) is quote-based after a written technical specification.",
  },
  {
    question: "What costs are excluded from package prices?",
    answer:
      "Domain registration is excluded on all four tiers. Hosting is included on Tier 1 and Tier 2, and excluded on Tier 3 and Tier 4 so you own your cloud billing directly. Third-party API, payment gateway, email/map, or SaaS subscription fees and applicable taxes are also excluded and billed separately.",
  },
  {
    question: "How do milestone payments work?",
    answer:
      "Engagements follow written milestones tied to progress: a kickoff milestone when scope is signed, a mid-project milestone at staging review, and the final milestone before live launch and full source handover. Exact schedules are confirmed in your written proposal.",
  },
  {
    question: "What is included in SEO+AEO+GEO?",
    answer:
      "Alongside technical SEO (metadata, semantic HTML, sitemap, and Core Web Vitals), Tier 2–4 builds structure Schema.org markup and answer-first content for Answer Engine Optimization (AEO) and Generative Engine Optimization (GEO).",
  },
  {
    question: "How do revisions and post-launch support windows work?",
    answer:
      "Tier 1 includes 15-day / 3-change support. Tier 2 includes 30-day / 3 UI/UX change support. Tier 3 includes 30-day / 5 UI/UX change support. Tier 4 includes 45-day custom post-launch support. Optional maintenance retainers are available afterward.",
  },
  {
    question: "Do I own the source code and data after launch?",
    answer:
      "Yes. Once final project milestones are settled, 100% of the custom source code, repository access, and intellectual property transfer directly to your business with no proprietary lock-in.",
  },
];
