import { CONTACT_CONFIG } from "@/config/contact";
import { COMPANY_STATS } from "@/data/company-stats";
import { servicesData, getServiceBySlug as getStaticServiceBySlug, ServiceData } from "@/data/services";
export type { ServiceData };
import { BLOG_POSTS, BlogPost } from "@/data/blog-posts";
import { portfolioProjects, getProjectBySlug as getStaticPortfolioProjectBySlug } from "@/data/portfolio";
import { PortfolioProject } from "@/data/portfolio/types";
import {
  DEMO_PROJECTS,
  getDemoProjectImage,
  getDemoProjectSlug,
  type DemoProject,
} from "@/data/demo-projects";
import { normalizeExternalUrl } from "@/lib/utils/url";
import { getBackendBaseUrl } from "@/lib/api-url";
import { handleContentFetchFallback } from "@/lib/content/fetch-guard";
import { Building2 } from "lucide-react";

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface HomepageContent {
  hero: {
    eyebrow: string;
    headline: string;
    highlight: string;
    subcopy: string;
    primaryCtaText: string;
    primaryCtaLink: string;
    secondaryCtaText: string;
    secondaryCtaLink: string;
    capabilityBadges: string[];
  };
  sectionsVisibility: {
    hero: boolean;
    services: boolean;
    whyChooseUs: boolean;
    industries: boolean;
    portfolio: boolean;
    process: boolean;
    reviews: boolean;
    faq: boolean;
    cta: boolean;
  };
  stats: {
    projectsCompleted: string;
    livePrototypes: string;
    supportedSectors: string;
    productionQuality: string;
  };
  closingCta: {
    heading: string;
    subheading: string;
    primaryButtonText: string;
    primaryButtonLink: string;
    secondaryButtonText: string;
    secondaryButtonLink: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
}

export interface AboutPageContent {
  hero: {
    eyebrow: string;
    headline: string;
    subcopy: string;
  };
  mission: string;
  vision: string;
  values: {
    title: string;
    description: string;
    icon: string;
  }[];
  founder: {
    name: string;
    role: string;
    bio: string;
    quote: string;
    image: string;
  };
  milestones: {
    year: string;
    title: string;
    description: string;
  }[];
  contactInfo: {
    companyName: string;
    registeredAddress: string;
    city: string;
    state: string;
    country: string;
    email: string;
    phone: string;
    businessHours: string;
    socialLinks: {
      linkedin: string;
      github: string;
      twitter: string;
    };
  };
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  websiteUrl: string;
  socialLinks: {
    linkedin: string;
    github: string;
    twitter: string;
  };
}

export interface SeoSettings {
  defaultTitle: string;
  titleTemplate: string;
  defaultDescription: string;
  canonicalBase: string;
  defaultOgImage: string;
  keywords: string[];
  allowIndexing: boolean;
  googleSiteVerification?: string;
  bingSiteVerification?: string;
  gaMeasurementId?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  page: string;
  displayOrder: number;
  status: string;
}

export interface IndustryItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  icon: string;
  displayOrder: number;
  status: string;
  relatedService?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

// ─────────────────────────────────────────────────────────────
// Default Fallbacks
// ─────────────────────────────────────────────────────────────

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContent = {
  hero: {
    eyebrow: "Technology & Digital Agency — India",
    headline: "We build digital products that",
    highlight: "move businesses forward.",
    subcopy:
      "Axivon Technologies designs and engineers high-performance websites, mobile apps, AI systems, and custom software for startups, healthcare teams, educational platforms, and ambitious businesses.",
    primaryCtaText: "Start a Project",
    primaryCtaLink: "/contact#contact-form",
    secondaryCtaText: "View Selected Work",
    secondaryCtaLink: "/portfolio",
    capabilityBadges: [
      "Web Architecture",
      "Mobile Systems",
      "AI Automation",
      "UI/UX Design",
      "Technical SEO",
    ],
  },
  sectionsVisibility: {
    hero: true,
    services: true,
    whyChooseUs: true,
    industries: true,
    portfolio: true,
    process: true,
    reviews: true,
    faq: true,
    cta: true,
  },
  stats: {
    projectsCompleted: COMPANY_STATS.projectsDelivered.value,
    livePrototypes: "8 Live Demos",
    supportedSectors: "22 Sectors",
    productionQuality: "100% Production",
  },
  closingCta: {
    heading: "Ready to Build Something Remarkable?",
    subheading:
      "Schedule a consultation with our core engineering team. We translate business objectives into reliable digital software.",
    primaryButtonText: "Schedule Consultation",
    primaryButtonLink: "/contact",
    secondaryButtonText: "Explore Demos",
    secondaryButtonLink: "/demo-projects",
  },
  seo: {
    title: "Axivon Technologies — We Build Digital Products That Move Businesses Forward",
    description:
      "Axivon Technologies designs and engineers websites, mobile apps, AI systems, and custom software for startups, schools, healthcare teams, and growing businesses.",
    keywords: [
      "Software Development Agency",
      "Web Development India",
      "App Developers India",
      "Custom AI Integration",
      "Full-Stack Development",
    ],
  },
};

export const DEFAULT_ABOUT_CONTENT: AboutPageContent = {
  hero: {
    eyebrow: "Who We Are & What We Believe",
    headline: "Engineering Digital Infrastructure for Tomorrow's Leaders",
    subcopy:
      "Axivon Technologies is an engineering-first technology agency founded in Bihar, India. We partner with founders, executives, and organizations to design, engineer, and scale modern web, mobile, and AI solutions.",
  },
  mission:
    "To deliver high-impact, uncompromising software solutions that empower organizations to automate complex processes, engage users, and outcompete in a digital-first economy.",
  vision:
    "To be a trusted digital product engineering partner across India and globally, recognized for engineering integrity, thoughtful craft, and sustainable software architecture.",
  values: [
    {
      title: "Engineering Excellence",
      description: "We write clean, typed, modular code built for maintainability, security, and sustained scalability.",
      icon: "Code",
    },
    {
      title: "Radical Transparency",
      description: "No hidden costs, no fabricated results. Clear sprints, direct engineer access, and authentic deliverables.",
      icon: "Shield",
    },
    {
      title: "Business-Centric Impact",
      description: "We measure success not by lines of code, but by real operational efficiencies and customer acquisition.",
      icon: "Target",
    },
    {
      title: "Long-Term Partnership",
      description: "From MVP to enterprise scale, we support our clients with proactive maintenance and iterative feature velocity.",
      icon: "Cpu",
    },
  ],
  founder: {
    name: "Vikash Kumar",
    role: "Founder & Lead Architect",
    bio: "Full-stack software architect specializing in Next.js, distributed TypeScript architectures, and AI systems. Leads design and technical delivery across all Axivon client engagements.",
    quote: "We don't build digital brochures. We build software that drives real commerce and operational velocity.",
    image: "/assets/images/team/vikas-kumar-founder.jpg",
  },
  milestones: [
    {
      year: "2024",
      title: "Founding & Incorporation",
      description: "Axivon Technologies founded in Vaishali, Bihar, focusing on high-performance web development and automation.",
    },
    {
      year: "2025",
      title: "Product Ecosystem Expansion",
      description: "Launched AXIVON ONE enterprise portal and delivered custom platforms across education, retail, and real estate.",
    },
    {
      year: "2026",
      title: "Demo Ecosystem & Platform Expansion",
      description: "Built 8 live full-stack demo platforms and expanded business partner network across tier-1 and tier-2 Indian cities.",
    },
  ],
  contactInfo: {
    companyName: "Axivon Technologies",
    registeredAddress: "0258, Repura Main Highway, Repura, Lalganj, District Vaishali, Bihar – 844121, India",
    city: "Lalganj",
    state: "Bihar",
    country: "India",
    email: CONTACT_CONFIG.email,
    phone: "+91 91572 26367",
    businessHours: "Monday – Saturday: 09:00 AM – 06:00 PM IST",
    socialLinks: {
      linkedin: "https://linkedin.com/company/axivon-technologies",
      github: "https://github.com/axivon-technologies",
      twitter: "https://twitter.com/axivontech",
    },
  },
};

export const DEFAULT_COMPANY_INFO: CompanyInfo = {
  name: "Axivon Technologies",
  tagline: "Engineering Tomorrow's Infrastructure",
  email: CONTACT_CONFIG.email,
  phone: "+91 91572 26367",
  address: "0258, Repura Main Highway, Repura, Lalganj, District Vaishali, Bihar – 844121, India",
  websiteUrl: "https://axivontech.in",
  socialLinks: {
    linkedin: "https://linkedin.com/company/axivon-technologies",
    github: "https://github.com/axivon-technologies",
    twitter: "https://twitter.com/axivontech",
  },
};

export const DEFAULT_SEO_SETTINGS: SeoSettings = {
  defaultTitle: "Axivon Technologies — We Build Digital Products That Move Businesses Forward",
  titleTemplate: "%s | Axivon Technologies",
  defaultDescription:
    "Axivon Technologies designs and engineers high-performance websites, mobile apps, AI systems, and custom software for startups, healthcare teams, educational platforms, and ambitious businesses.",
  canonicalBase: "https://axivontech.in",
  defaultOgImage: "/assets/logo/logo-full.png",
  keywords: [
    "Software Development Agency",
    "Web Development India",
    "App Developers India",
    "Custom AI Integration",
    "Full-Stack Development",
    "Bihar Software Company",
    "Custom Software India",
  ],
  allowIndexing: true,
  googleSiteVerification: "",
  bingSiteVerification: "",
  gaMeasurementId: "G-QCHH8ELS1K",
};

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question: "How long does it take to build a website?",
    answer: "Most business websites take between 1–4 weeks depending on complexity, specifications, and client feedback cycles.",
    category: "GENERAL",
    page: "HOME",
    displayOrder: 1,
    status: "PUBLISHED",
  },
  {
    id: "faq-2",
    question: "Do you provide SEO services?",
    answer: "Yes, we provide search engine optimization, keyword research, technical SEO audits, and ongoing digital marketing campaigns.",
    category: "SERVICES",
    page: "HOME",
    displayOrder: 2,
    status: "PUBLISHED",
  },
  {
    id: "faq-3",
    question: "Can you build mobile applications?",
    answer: "Yes, we develop native iOS and Android apps, as well as cross-platform React Native and Flutter solutions.",
    category: "SERVICES",
    page: "HOME",
    displayOrder: 3,
    status: "PUBLISHED",
  },
  {
    id: "faq-4",
    question: "Do you provide website maintenance?",
    answer: "Yes, we offer monthly maintenance plans including hosting management, security updates, regular backups, and technical support.",
    category: "SUPPORT",
    page: "HOME",
    displayOrder: 4,
    status: "PUBLISHED",
  },
  {
    id: "faq-5",
    question: "Can you redesign an existing website?",
    answer: "Absolutely. We specialize in modernizing outdated sites, improving user experience, site speeds, and conversion rates without losing search engine credibility.",
    category: "SERVICES",
    page: "HOME",
    displayOrder: 5,
    status: "PUBLISHED",
  },
  {
    id: "faq-6",
    question: "What technologies do you use?",
    answer: "Our main stack includes Next.js, React, Node.js, TypeScript, Tailwind CSS, PostgreSQL, and modern cloud hosting environments like Vercel and AWS.",
    category: "GENERAL",
    page: "HOME",
    displayOrder: 6,
    status: "PUBLISHED",
  },
  {
    id: "faq-7",
    question: "Do you provide AI solutions?",
    answer: "Yes, we build custom AI-powered integrations, data-processing automation tools, and smart chatbots based on large language models.",
    category: "SERVICES",
    page: "HOME",
    displayOrder: 7,
    status: "PUBLISHED",
  },
  {
    id: "faq-8",
    question: "How can I get a quotation?",
    answer: "Simply contact us through our project form, email, or WhatsApp, and we will schedule a brief consultation to provide a tailored quote.",
    category: "DELIVERY",
    page: "HOME",
    displayOrder: 8,
    status: "PUBLISHED",
  },
];

export const DEFAULT_INDUSTRIES: IndustryItem[] = [
  {
    id: "ind-1",
    slug: "education",
    title: "K-12 Education",
    description: "Digital learning platforms, parent portals, and school management systems.",
    tags: ["LMS", "Portals", "ERP"],
    icon: "School",
    displayOrder: 1,
    status: "PUBLISHED",
    relatedService: "web-development",
  },
  {
    id: "ind-2",
    slug: "higher-education",
    title: "Higher Education",
    description: "Enterprise university infrastructure, course management, and campus automation.",
    tags: ["Campus Tech", "Scale", "Security"],
    icon: "Landmark",
    displayOrder: 2,
    status: "PUBLISHED",
    relatedService: "custom-software-development",
  },
  {
    id: "ind-3",
    slug: "healthcare",
    title: "Healthcare",
    description: "Secure patient portals, telemedicine tools, and clinic management systems.",
    tags: ["Telemed", "Security", "EMR"],
    icon: "Hospital",
    displayOrder: 3,
    status: "PUBLISHED",
    relatedService: "web-development",
  },
  {
    id: "ind-4",
    slug: "retail",
    title: "Retail & E-Commerce",
    description: "High-conversion online stores, inventory systems, and omnichannel platforms.",
    tags: ["Shopify", "Custom E-Com", "Inventory"],
    icon: "Store",
    displayOrder: 4,
    status: "PUBLISHED",
    relatedService: "web-development",
  },
  {
    id: "ind-5",
    slug: "real-estate",
    title: "Real Estate",
    description: "Property listing platforms, virtual tours, and broker CRM systems.",
    tags: ["Listings", "CRM", "Portals"],
    icon: "Building2",
    displayOrder: 5,
    status: "PUBLISHED",
    relatedService: "web-development",
  },
  {
    id: "ind-6",
    slug: "hospitality",
    title: "Hospitality & Dining",
    description: "Direct booking engines, digital menus, and restaurant reservation systems.",
    tags: ["Direct Booking", "Menus", "Reservations"],
    icon: "Hotel",
    displayOrder: 6,
    status: "PUBLISHED",
    relatedService: "web-development",
  },
  {
    id: "ind-7",
    slug: "fitness-wellness",
    title: "Fitness & Wellness",
    description: "Gym booking platforms, trainer scheduling calendars, and membership subscriptions.",
    tags: ["Memberships", "Classes", "Passes"],
    icon: "HeartPulse",
    displayOrder: 7,
    status: "PUBLISHED",
    relatedService: "web-development",
  },
  {
    id: "ind-8",
    slug: "saas-startups",
    title: "B2B SaaS & Tech",
    description: "Product marketing landing pages, pipeline analytics dashboards, and onboarding funnels.",
    tags: ["Analytics", "Funnel", "Pipelines"],
    icon: "Lightbulb",
    displayOrder: 8,
    status: "PUBLISHED",
    relatedService: "custom-software-development",
  },
];

// ─────────────────────────────────────────────────────────────
// Data Retrieval Helpers (Single Source of Truth)
// ─────────────────────────────────────────────────────────────

/**
 * Retrieves the published Homepage content, gracefully falling back to defaults.
 */
export async function getHomepageContent(): Promise<HomepageContent> {
  return DEFAULT_HOMEPAGE_CONTENT;
}

/**
 * Retrieves the published About page content, gracefully falling back to defaults.
 */
export async function getAboutPageContent(): Promise<AboutPageContent> {
  return DEFAULT_ABOUT_CONTENT;
}

/**
 * Retrieves central company information.
 */
export async function getCompanyInfo(): Promise<CompanyInfo> {
  return DEFAULT_COMPANY_INFO;
}

/**
 * Retrieves SEO configuration settings.
 */
export async function getSeoSettings(): Promise<SeoSettings> {
  return DEFAULT_SEO_SETTINGS;
}

/**
 * Retrieves published FAQs filtered by category or page.
 */
export async function getPublishedFaqs(category?: string, page?: string): Promise<FaqItem[]> {
  try {
    const backendUrl = getBackendBaseUrl();
    const res = await fetch(`${backendUrl}/api/v1/public/content/faqs${category ? `?category=${encodeURIComponent(category)}` : ""}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data?.faqs)) throw new Error("Unexpected FAQ response");
    return data.faqs;
  } catch (err) {
    handleContentFetchFallback("content-db:getPublishedFaqs", err);
  }

  // Filter default FAQs
  let faqs = [...DEFAULT_FAQS];
  if (category && category !== "ALL") {
    faqs = faqs.filter((f) => f.category.toLowerCase() === category.toLowerCase());
  }
  if (page && page !== "ALL") {
    faqs = faqs.filter((f) => f.page.toLowerCase() === page.toLowerCase() || f.page === "GLOBAL");
  }
  return faqs;
}

/**
 * Retrieves published services, merging database records with static catalogue.
 */
export async function getPublishedServices(): Promise<ServiceData[]> {
  return servicesData;
}

/**
 * Retrieves a single published service by slug.
 */
export async function getPublishedServiceBySlug(slug: string): Promise<ServiceData | null> {
  try {
    return getStaticServiceBySlug(slug as any);
  } catch {
    return null;
  }
}

/**
 * Retrieves published industries, merging database records with default catalog.
 */
export async function getPublishedIndustries(): Promise<IndustryItem[]> {
  return DEFAULT_INDUSTRIES;
}

/**
 * Retrieves published blog articles.
 */
export async function getPublishedArticles(): Promise<BlogPost[]> {
  return BLOG_POSTS;
}

/**
 * Retrieves a single published blog article by slug.
 */
export async function getPublishedArticleBySlug(slug: string): Promise<BlogPost | null> {
  return BLOG_POSTS.find((p) => p.slug === slug) || null;
}

function sanitizePortfolioProject(p: PortfolioProject): PortfolioProject {
  return {
    ...p,
    icon: typeof p.icon === "string" ? p.icon : (p.visual || "business"),
  };
}

/**
 * Retrieves published portfolio projects from DB, merging with static catalogue.
 */
export async function getPublishedPortfolioProjects(): Promise<PortfolioProject[]> {
  return portfolioProjects.map(sanitizePortfolioProject);
}

/**
 * Retrieves a single published portfolio project by slug.
 */
export async function getPublishedPortfolioProjectBySlug(slug: string): Promise<PortfolioProject | null> {
  const staticProject = getStaticPortfolioProjectBySlug(slug);
  return staticProject ? sanitizePortfolioProject(staticProject) : null;
}

/**
 * Retrieves published demo projects from DB, merging with static catalogue.
 */
export async function getPublishedDemoProjects(): Promise<DemoProject[]> {
  return DEMO_PROJECTS;
}


