import type { Metadata } from "next";
import ResourcesClientView, { AffiliateToolItem } from "@/components/resources/ResourcesClientView";

export const metadata: Metadata = {
  title: "Tools & Infrastructure We Use | Axivon Technologies",
  description:
    "Explore the verified cloud hosting providers, developer platforms, VPS infrastructure, and SaaS tools powering Axivon Technologies' production applications.",
  keywords: [
    "Axivon Tech Stack",
    "Cloud Hosting Recommendations",
    "Best Developer Tools",
    "VPS Infrastructure Gujarat",
    "Production SaaS Tools",
  ],
  alternates: {
    canonical: "https://axivontech.in/resources",
  },
  openGraph: {
    title: "Tools & Infrastructure We Use | Axivon Technologies",
    description:
      "The verified cloud hosting providers, developer platforms, and VPS infrastructure powering Axivon production systems.",
    url: "https://axivontech.in/resources",
    siteName: "Axivon Technologies",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tools & Infrastructure We Use | Axivon Technologies",
    description:
      "Explore the cloud hosting, VPS infrastructure, and SaaS platforms powering Axivon Technologies.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

// Fallback curated stack if database is fresh
const FALLBACK_STACK: AffiliateToolItem[] = [
  {
    id: "fb-1",
    name: "Hostinger VPS & Cloud",
    slug: "hostinger-vps",
    category: "Hosting & VPS",
    tagline: "High-performance NVMe cloud VPS with dedicated IP and automated backups.",
    description:
      "Our go-to affordable VPS hosting for microservices, staging environments, and client websites needing 99.9% uptime with reliable European and Asian datacenters.",
    badgeText: "Recommended VPS",
    displayOrder: 1,
  },
  {
    id: "fb-2",
    name: "DigitalOcean Droplets",
    slug: "digitalocean",
    category: "Hosting & VPS",
    tagline: "Reliable developer cloud compute with managed Kubernetes and block storage.",
    description:
      "Scalable infrastructure with predictable pricing, automated snapshots, and VPC networking for deploying production backend APIs and worker clusters.",
    badgeText: "We Use This",
    displayOrder: 2,
  },
  {
    id: "fb-3",
    name: "Cloudflare Edge & DNS",
    slug: "cloudflare",
    category: "Domains & DNS",
    tagline: "Enterprise DDoS protection, CDN edge caching, and zero-trust security.",
    description:
      "Powers DNS routing, SSL certificates, R2 object storage, and edge caching across every single Axivon client deployment.",
    badgeText: "Production Default",
    displayOrder: 3,
  },
  {
    id: "fb-4",
    name: "Resend Email Platform",
    slug: "resend",
    category: "Developer Tools",
    tagline: "Modern transactional email API for React and Next.js applications.",
    description:
      "Fast, reliable email delivery with first-class React Email component rendering, domain verification, and 99.9% inbox placement rates.",
    badgeText: "Top Choice",
    displayOrder: 4,
  },
  {
    id: "fb-5",
    name: "Render Cloud Application Hosting",
    slug: "render",
    category: "Cloud & DevOps",
    tagline: "Zero-DevOps deployment platform for Node.js, Express, Docker, and PostgreSQL.",
    description:
      "Hosts our standalone Express microservices with automated GitHub CI/CD, managed SSL certificates, and zero-downtime rolling deploys.",
    badgeText: "Backend Infrastructure",
    displayOrder: 5,
  },
  {
    id: "fb-6",
    name: "Vercel Frontend Cloud",
    slug: "vercel",
    category: "Cloud & DevOps",
    tagline: "High-speed global edge network optimized for Next.js and frontend applications.",
    description:
      "Delivers sub-100ms global latency for our client portals, static pages, and server components with automated preview deployments.",
    badgeText: "Frontend Host",
    displayOrder: 6,
  },
];

export default async function ResourcesPage() {
  let affiliates: AffiliateToolItem[] = [];

  try {
    const backendUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "https://api.axivontech.in";
    const res = await fetch(`${backendUrl}/api/v1/public/affiliates`, {
      next: { revalidate: 60 },
    }).catch(() => null);

    if (res && res.ok) {
      const data = await res.json();
      if (Array.isArray(data.affiliates) && data.affiliates.length > 0) {
        affiliates = data.affiliates.map((a: any) => ({
          id: a.id,
          name: a.name,
          slug: a.slug,
          category: a.category,
          tagline: a.tagline || a.description || "",
          description: a.description || "",
          badgeText: a.badgeText || "We Use This",
          logoUrl: a.logoUrl || null,
          displayOrder: a.displayOrder || 0,
        }));
      }
    }
  } catch {
    // Continue with fallback
  }

  // Use fallback if database has zero active resources
  if (affiliates.length === 0) {
    affiliates = FALLBACK_STACK;
  }

  return (
    <main className="min-h-screen bg-[#09090B] text-white">
      <ResourcesClientView initialAffiliates={affiliates} />
    </main>
  );
}
