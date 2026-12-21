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
    name: "Simple / Starter Website",
    tagline: "Essential web presence with clean responsive layout and basic SEO",
    popular: false,
    price: 7999,
    priceDisplay: "₹7,999",
    priceNote: "Starting at ₹7,999",
    billingPeriod: "one-time",
    summary:
      "Fast 1 to 5 page website combining curated templates and custom styling to launch your brand online quickly.",
    serviceSlug: "web-development",
    packageSlug: "starter",
    image: "/assets/images/services/packages/tier-1-starter-website.jpg",
    imageAlt:
      "Tier 1 Simple Starter Website package sheet — Starting at ₹7,999 with 3 to 5 Days delivery, 1 to 5 pages, basic SEO, hosting included, and up to 15 days free support",
    hostingDomainNote: "Hosting Included · No Domain Provided",
    inclusions: {
      pages: "1 to 5 Pages",
      responsive: "Mobile, Tablet & Desktop responsive layout",
      contactAndLead: "Interactive enquiry & lead capture section",
      whatsapp: "Direct WhatsApp click-to-chat button",
      seo: "Basic SEO",
      performance: "Hosting Included · No Domain Provided",
      deliveryTime: "3 to 5 Days",
      revisions: "Template Based & Custom Design (Up to 3 Changes)",
      support: "Free Support: Up to 15 Days (Up to 3 Changes)",
      techStack: "React / Next.js / Tailwind CSS / Responsive Modular Design",
    },
    features: [
      "1 to 5 Pages",
      "Template Based & Custom Design",
      "Interactive Animation",
      "Basic SEO",
      "Hosting Included",
      "Free Support: Up to 15 Days (Up to 3 Changes)",
      "No Domain Provided",
    ],
  },
  {
    id: "business",
    tierLabel: "Tier 2",
    name: "Business / Premium Website",
    tagline: "Dynamic business site with CMS/CRM, admin dashboard, login & SEO + AEO + GEO",
    badge: "Most Popular",
    popular: true,
    price: 15000,
    priceDisplay: "₹15,000",
    priceNote: "Starting at ₹15,000",
    billingPeriod: "one-time",
    summary:
      "Built for growing companies needing up to 10 pages, CMS/CRM workflows, client analytics, login/signup, and search visibility.",
    serviceSlug: "web-development",
    packageSlug: "business",
    image: "/assets/images/services/packages/tier-2-business-website.jpg",
    imageAlt:
      "Tier 2 Business Premium Website package sheet — Starting at ₹15,000 with 2 to 3 Weeks delivery, up to 10 pages plus CMS/CRM, admin dashboard, SEO + AEO + GEO, and hosting included",
    hostingDomainNote: "Hosting Included · No Domain Provided",
    inclusions: {
      pages: "Up to 10 Pages + CMS/CRM",
      responsive: "Mobile Responsive & Custom Design",
      contactAndLead: "Enquiry Form, Login & Signup, Admin Dashboard",
      whatsapp: "WhatsApp routing & visitor analytics tracking",
      seo: "SEO + AEO + GEO",
      performance: "Hosting Included · No Domain Provided",
      deliveryTime: "2 to 3 Weeks",
      revisions: "Up to 3 UI/UX Changes",
      support: "Free Support: Up to 30 Days (Up to 3 UI/UX Changes)",
      techStack: "Next.js / React / Tailwind CSS / Admin Dashboard & Analytics",
    },
    features: [
      "Up to 10 Pages + CMS/CRM",
      "Mobile Responsive & Custom Design",
      "Interactive Animation",
      "Admin Dashboard",
      "Login & Signup",
      "Analytics",
      "Enquiry Form",
      "SEO + AEO + GEO",
      "Hosting Included",
      "Free Support: Up to 30 Days (Up to 3 UI/UX Changes)",
      "No Domain Provided",
    ],
  },
  {
    id: "growth",
    tierLabel: "Tier 3",
    name: "E-Commerce Store",
    tagline: "Full online storefront for up to 50 products with payments, COD/invoice & RBAC",
    badge: "E-Commerce Store",
    popular: false,
    price: 27999,
    priceDisplay: "₹27,999",
    priceNote: "Starting at ₹27,999",
    billingPeriod: "one-time",
    summary:
      "Complete digital commerce store supporting up to 15+ pages, 50 products, payment gateway, COD/invoice, RBAC login, and CRM/WhatsApp sync.",
    serviceSlug: "web-development",
    packageSlug: "ecommerce",
    image: "/assets/images/services/packages/tier-3-ecommerce-store.jpg",
    imageAlt:
      "Tier 3 E-Commerce Store package sheet — Starting at ₹27,999 with 3 to 5 Weeks delivery, 15+ pages and 50 products CMS/CRM, payment gateway, RBAC login, orders and inventory analytics",
    hostingDomainNote: "No Hosting & No Domain Included",
    inclusions: {
      pages: "Up to 15+ Pages + CMS/CRM (50 Products)",
      responsive: "All Tier 2 Features Included",
      contactAndLead: "RBAC (Role-Based Login), Orders, Inventory & Analytics",
      whatsapp: "CRM & WhatsApp Integration + Email & Map Integration",
      seo: "SEO + AEO + GEO",
      performance: "Payment Gateway & COD/Invoice · No Hosting & No Domain Included",
      deliveryTime: "3 to 5 Weeks",
      revisions: "Up to 5 UI/UX Changes",
      support: "Free Support: Up to 30 Days (Up to 5 UI/UX Changes)",
      techStack: "Next.js / TypeScript / Payment Gateway / RBAC / Inventory CMS",
    },
    features: [
      "Up to 15+ Pages + CMS/CRM (50 Products)",
      "All Tier 2 Features Included",
      "Payment Gateway & COD/Invoice",
      "RBAC (Role-Based Login)",
      "Orders, Inventory & Analytics",
      "Email & Map Integration",
      "CRM & WhatsApp Integration",
      "SEO + AEO + GEO",
      "Free Support: Up to 30 Days (Up to 5 UI/UX Changes)",
      "No Hosting & No Domain Included",
    ],
  },
  {
    id: "custom",
    tierLabel: "Tier 4",
    name: "Custom Web Application / SaaS",
    tagline: "Bespoke web applications, multi-role portals & scalable SaaS architectures",
    badge: "Bespoke SaaS",
    popular: false,
    price: 50000,
    priceDisplay: "₹50,000*",
    priceNote: "Starting at ₹50,000*",
    billingPeriod: "project-based",
    summary:
      "Tailored multi-module engineering combining all Tier 1–3 foundations with bespoke architecture, advanced SEO + AEO + GEO, and 45 days custom support.",
    serviceSlug: "web-development",
    packageSlug: "custom",
    image: "/assets/images/services/packages/tier-4-custom-saas.jpg",
    imageAlt:
      "Tier 4 Custom Web Application and SaaS package sheet — Starting at ₹50,000* with Min. 3 Months* project-based delivery, custom architecture, advanced SEO + AEO + GEO, and 45 days support",
    hostingDomainNote: "No Hosting Included · No Domain Included",
    inclusions: {
      pages: "Custom Pages & Architecture",
      responsive: "Tier 1 + Tier 2 + Tier 3 + Custom Features",
      contactAndLead: "Multi-role dashboards, RBAC, workflows & custom integrations",
      whatsapp: "Custom CRM, Email, WhatsApp & Webhook Automation",
      seo: "SEO + AEO + GEO (Advanced)",
      performance: "No Hosting Included · No Domain Included",
      deliveryTime: "Min. 3 Months* (Project-Based)",
      revisions: "Sprint-based architectural & UI/UX reviews",
      support: "Free Support: 45 Days (Custom)",
      techStack: "Next.js / TypeScript / Node.js / PostgreSQL / Cloud Architecture",
    },
    features: [
      "Custom Pages & Architecture",
      "Tier 1 + Tier 2 + Tier 3 + Custom Features",
      "SEO + AEO + GEO (Advanced)",
      "Free Support: 45 Days (Custom)",
      "No Hosting Included",
      "No Domain Included",
    ],
  },
];

export const PRICING_COMPARISON_MATRIX: PricingComparisonCategory[] = [
  {
    category: "Pricing, Scope & Design",
    rows: [
      {
        feature: "Starting Investment",
        starter: "₹7,999",
        business: "₹15,000",
        growth: "₹27,999",
        custom: "₹50,000* (Project-Based)",
      },
      {
        feature: "Pages & Content Architecture",
        starter: "1 to 5 Pages",
        business: "Up to 10 Pages + CMS/CRM",
        growth: "Up to 15+ Pages + CMS/CRM (50 Products)",
        custom: "Custom Pages & Architecture",
      },
      {
        feature: "Design Approach",
        starter: "Template Based & Custom Design",
        business: "Mobile Responsive & Custom Design",
        growth: "All Tier 2 Features + Storefront UX",
        custom: "Tier 1 + Tier 2 + Tier 3 + Custom Features",
      },
      {
        feature: "Interactive Animation",
        starter: true,
        business: true,
        growth: true,
        custom: true,
      },
    ],
  },
  {
    category: "Functionality & Integrations",
    rows: [
      {
        feature: "Admin Dashboard & Analytics",
        starter: false,
        business: true,
        growth: "Orders, Inventory & Analytics",
        custom: "Custom SaaS / Multi-Role Telemetry",
      },
      {
        feature: "Login, Signup & Access Control",
        starter: false,
        business: "Login & Signup",
        growth: "RBAC (Role-Based Login)",
        custom: "Enterprise RBAC & Custom Auth",
      },
      {
        feature: "Payment Gateway & COD / Invoice",
        starter: false,
        business: false,
        growth: true,
        custom: true,
      },
      {
        feature: "Enquiry, Email, Map & WhatsApp",
        starter: "Basic Enquiry",
        business: "Enquiry Form",
        growth: "Email, Map, CRM & WhatsApp Integration",
        custom: "Custom APIs, CRM & Automation Flows",
      },
    ],
  },
  {
    category: "Search Optimization & Infrastructure",
    rows: [
      {
        feature: "Search Optimization (SEO / AEO / GEO)",
        starter: "Basic SEO",
        business: "SEO + AEO + GEO",
        growth: "SEO + AEO + GEO",
        custom: "SEO + AEO + GEO (Advanced)",
      },
      {
        feature: "Hosting Inclusion",
        starter: "Hosting Included",
        business: "Hosting Included",
        growth: "No Hosting Included",
        custom: "No Hosting Included",
      },
      {
        feature: "Domain Inclusion",
        starter: "No Domain Provided",
        business: "No Domain Provided",
        growth: "No Domain Included",
        custom: "No Domain Included",
      },
    ],
  },
  {
    category: "Delivery & Post-Launch Support",
    rows: [
      {
        feature: "Typical Delivery Timeline",
        starter: "3 to 5 Days",
        business: "2 to 3 Weeks",
        growth: "3 to 5 Weeks",
        custom: "Min. 3 Months* (Project-Based)",
      },
      {
        feature: "Free Post-Launch Support",
        starter: "Up to 15 Days (Up to 3 Changes)",
        business: "Up to 30 Days (Up to 3 UI/UX Changes)",
        growth: "Up to 30 Days (Up to 5 UI/UX Changes)",
        custom: "45 Days (Custom)",
      },
      {
        feature: "Full Source Code & IP Ownership",
        starter: true,
        business: true,
        growth: true,
        custom: true,
      },
    ],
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
    question: "What do the starting prices (₹7,999 to ₹50,000*) cover?",
    answer:
      "Each tier covers the complete design and engineering deliverables listed in that package — from our 3–5 day Starter Website (₹7,999) and Business Website with CMS/CRM (₹15,000) to full E-Commerce Stores (₹27,999) and project-based Custom SaaS platforms starting at ₹50,000*.",
  },
  {
    question: "Are hosting and domain included in every tier?",
    answer:
      "Tier 1 (Simple / Starter) and Tier 2 (Business / Premium) include hosting, while domain registration is billed directly by your domain registrar (no domain provided). Tier 3 (E-Commerce Store) and Tier 4 (Custom Web Application / SaaS) exclude hosting and domain so you retain direct ownership of your production cloud accounts and billing.",
  },
  {
    question: "What is SEO + AEO + GEO in Tier 2, Tier 3, and Tier 4?",
    answer:
      "Alongside traditional Search Engine Optimization (SEO), we structure clean metadata, Schema.org graphs, and semantic content for Answer Engine Optimization (AEO) and Generative Engine Optimization (GEO) so AI assistants and modern search surfaces understand and cite your business accurately.",
  },
  {
    question: "How long does support continue after launch?",
    answer:
      "Tier 1 includes up to 15 days of free support (up to 3 changes), Tier 2 includes up to 30 days (up to 3 UI/UX changes), Tier 3 includes up to 30 days (up to 5 UI/UX changes), and Tier 4 includes 45 days of custom post-launch support.",
  },
  {
    question: "Do I own the website code and database after completion?",
    answer:
      "Yes. Upon completion of final project milestones, 100% source code and intellectual property transfer directly to your business without proprietary lock-in.",
  },
  {
    question: "Why does Tier 4 (Custom Web Application / SaaS) have an asterisk (*)?",
    answer:
      "Custom SaaS and web application timelines and final investment scale with database complexity, multi-role permissions, third-party APIs, and custom workflows — starting at ₹50,000* and a minimum 3-month project roadmap tailored in a written technical specification.",
  },
];
