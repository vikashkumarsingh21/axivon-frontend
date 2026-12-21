/**
 * CENTRAL COMPANY FACTS REGISTRY (SINGLE SOURCE OF TRUTH)
 *
 * Per Axivon Technologies Website Growth, SEO & GEO SRS v1.0 (Section 5.1, FR-001):
 * - All brand names, canonical domains, verified contact details, operating model,
 *   leadership profiles, social profiles, and public author identities live here.
 * - Do NOT fabricate street office addresses, unverified numeric claims, or
 *   self-serving AggregateRating / Review schema.
 */

export interface LeadershipProfile {
  id: string;
  name: string;
  alternateNames: readonly string[];
  role: string;
  schemaJobTitle: string;
  bio: string;
  image: string;
  profilePath: string;
}

export interface EditorialAuthorProfile {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatar: string;
  profileUrl: string;
  isPerson: boolean;
}

export const COMPANY = {
  brandName: "Axivon Technologies",
  shortName: "Axivon",
  alternateNames: ["Axivon", "Axivon Technology"] as const,
  canonicalUrl: "https://axivontech.in",
  tagline: "Engineering Tomorrow's Digital Infrastructure",
  /** Approved 40–60 word company description for About, metadata, and structured data */
  description:
    "Axivon Technologies is a remote-first technology consultancy in India engineering production websites, custom web applications, mobile apps, business automation, and AI systems for startups and growing enterprises. Founded by Vikash Kumar and Rokhiya Khanam, we deliver direct engineer collaboration, clear project scopes, and full source ownership across India and global markets.",
  shortMetaDescription:
    "Axivon Technologies designs websites, custom software, mobile apps, and AI automation for startups and growing businesses. Serving clients across India and globally.",
  contact: {
    email: "info@axivontech.in",
    phone: "+919473263768",
    phoneDisplay: "+91 9473263768",
    whatsappNumber: "919473263768",
    whatsappMessage: "Hi Axivon, I'd like to discuss a project",
    businessHours: "Monday – Saturday: 9:30 AM – 6:30 PM IST",
    responseSla: "Within 1 business day (24 business hours)",
  },
  operatingModel: {
    type: "Remote-first software engineering consultancy",
    serviceAreaHeadline: "Remote-First · Pan-India & Global Delivery",
    serviceAreaDescription:
      "Operating remotely across India and supporting international client engagements where operationally supportable. Consultations, engineering sprints, and ongoing support are conducted online with no public walk-in storefront.",
    areaServed: ["IN", "US"] as const,
    availableLanguages: ["English", "Hindi"] as const,
  },
  media: {
    logoFullUrl: "https://axivontech.in/assets/logo/logo-full.png",
    logoIconUrl: "https://axivontech.in/assets/logo/logo-icon.png",
    logoIconPath: "/assets/logo/logo-icon.png",
  },
  /** Confirmed official profiles owned by Axivon Technologies only */
  social: {
    linkedin: "https://www.linkedin.com/company/axivon-technology/",
    instagram: "https://www.instagram.com/axivontechnology/",
  },
  founders: [
    {
      id: "vikash-kumar",
      name: "Vikash Kumar",
      alternateNames: ["Vikas Kumar"],
      role: "Founder & Lead Architect",
      schemaJobTitle: "Founder & CEO",
      bio: "Full-stack software architect specializing in Next.js, TypeScript, cloud systems, and AI workflow engineering. Leads technical delivery across Axivon client engagements.",
      image: "/assets/images/team/vikas-kumar-founder.jpg",
      profilePath: "/about#leadership",
    },
    {
      id: "rokhiya-khanam",
      name: "P. Rokhiya Khanam",
      alternateNames: ["Rokhiya Khanam"],
      role: "Co-Founder",
      schemaJobTitle: "Co-Founder",
      bio: "Oversees operational delivery, client communication standards, and business growth partnerships across engagements.",
      image: "/assets/images/team/rokhiya-khanam-cofounder.jpg",
      profilePath: "/about#leadership",
    },
  ] as readonly LeadershipProfile[],
  editorialAuthors: {
    leadArchitect: {
      id: "vikash-kumar",
      name: "Vikash Kumar",
      role: "Founder & Lead Architect, Axivon Technologies",
      bio: "Designs and reviews production web applications, cloud deployments, and AI integration workflows at Axivon Technologies.",
      avatar: "/assets/images/team/vikas-kumar-founder.jpg",
      profileUrl: "https://axivontech.in/about#leadership",
      isPerson: true,
    },
    engineeringTeam: {
      id: "axivon-engineering",
      name: "Axivon Engineering Advisory",
      role: "Software & Cloud Engineering Team",
      bio: "Peer-reviewed technical guides authored and maintained by Axivon Technologies engineers.",
      avatar: "/assets/logo/logo-icon.png",
      profileUrl: "https://axivontech.in/about",
      isPerson: false,
    },
    roboticsLab: {
      id: "axivon-robotics-lab",
      name: "Axivon Robotics & Embedded Lab",
      role: "Hardware, IoT & Automation Research",
      bio: "Educational and industrial embedded systems guides reviewed by Axivon's IoT engineering team.",
      avatar: "/assets/logo/logo-icon.png",
      profileUrl: "https://axivontech.in/services/robotics-iot",
      isPerson: false,
    },
  } as const satisfies Record<string, EditorialAuthorProfile>,
  frameworkStack: {
    frontend: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS"] as const,
  },
} as const;

const DISALLOWED_AUTHOR_LABELS = new Set([
  "admin",
  "admin profile",
  "administrator",
  "superadmin",
  "system",
  "unknown",
  "root",
  "staff",
]);

/**
 * Replaces generic CMS account placeholders (such as "Admin Profile") with a
 * real reviewed public author identity for articles, feeds, and structured data.
 */
export function resolvePublicAuthorProfile(
  rawAuthorName?: string | null,
  category?: string | null
): EditorialAuthorProfile {
  const cleaned = rawAuthorName?.trim() || "";
  const lower = cleaned.toLowerCase();

  if (!cleaned || DISALLOWED_AUTHOR_LABELS.has(lower)) {
    if (category && /robotics|embedded|iot/i.test(category)) {
      return COMPANY.editorialAuthors.roboticsLab;
    }
    return COMPANY.editorialAuthors.leadArchitect;
  }

  if (lower.includes("vikash") || lower.includes("vikas")) {
    return COMPANY.editorialAuthors.leadArchitect;
  }

  if (lower.includes("robotics") || lower.includes("embedded")) {
    return COMPANY.editorialAuthors.roboticsLab;
  }

  if (lower.includes("axivon")) {
    return {
      ...COMPANY.editorialAuthors.engineeringTeam,
      name: cleaned,
    };
  }

  return {
    id: lower.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "contributor",
    name: cleaned,
    role: "Author & Technical Contributor, Axivon Technologies",
    bio: "Reviewed by the Axivon Technologies editorial engineering team prior to publication.",
    avatar: COMPANY.media.logoIconPath,
    profileUrl: `${COMPANY.canonicalUrl}/about`,
    isPerson: true,
  };
}
