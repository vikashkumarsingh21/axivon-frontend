import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { ReadingProgressHairline } from "@/components/marketing/EditorialMotion";
import { ScopeEstimatorWorkbench } from "@/components/resources/ScopeEstimatorWorkbench";
import ResourcesClientView, { AffiliateToolItem } from "@/components/resources/ResourcesClientView";
import { getBackendBaseUrl } from "@/lib/api-url";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Tools & Infrastructure Stack",
  description:
    "Explore the cloud hosting providers, developer platforms, DNS/edge infrastructure, and developer tools powering Axivon Technologies engineering.",
  path: "/resources",
  keywords: [
    "Axivon Tech Stack",
    "Cloud Hosting Stack",
    "Developer Tools",
    "Cloudflare Infrastructure",
    "Next.js Engineering Stack",
  ],
});

// Fallback curated stack if database is fresh
const FALLBACK_STACK: AffiliateToolItem[] = [
  {
    id: "fb-1",
    name: "Hostinger VPS & Cloud",
    slug: "hostinger-vps",
    category: "Hosting & VPS",
    tagline: "NVMe cloud VPS infrastructure with dedicated IP and automated backups.",
    description:
      "Affordable VPS hosting option for microservices, staging environments, and client web deployments across European and Asian datacenters.",
    badgeText: "VPS Option",
    displayOrder: 1,
  },
  {
    id: "fb-2",
    name: "DigitalOcean Droplets",
    slug: "digitalocean",
    category: "Hosting & VPS",
    tagline: "Developer cloud compute with managed Kubernetes and block storage.",
    description:
      "Scalable infrastructure with predictable pricing, automated snapshots, and VPC networking for backend APIs and worker clusters.",
    badgeText: "Cloud Compute",
    displayOrder: 2,
  },
  {
    id: "fb-3",
    name: "Cloudflare Edge & DNS",
    slug: "cloudflare",
    category: "Domains & DNS",
    tagline: "DDoS mitigation, CDN edge caching, Workers, and zero-trust DNS routing.",
    description:
      "Powers DNS routing, SSL certificates, R2 object storage, and edge Workers across Axivon platforms and supported client deployments.",
    badgeText: "Edge & DNS",
    displayOrder: 3,
  },
  {
    id: "fb-4",
    name: "Resend Email Platform",
    slug: "resend",
    category: "Developer Tools",
    tagline: "Transactional email API for React and Next.js web applications.",
    description:
      "Modern transactional email delivery with domain verification, webhook telemetry, and clean template rendering.",
    badgeText: "Email Delivery",
    displayOrder: 4,
  },
  {
    id: "fb-5",
    name: "Render Cloud Application Hosting",
    slug: "render",
    category: "Cloud & DevOps",
    tagline: "Managed application hosting for Node.js, Docker, and PostgreSQL.",
    description:
      "Supports standalone Node.js and Docker services with automated GitHub deploys and managed TLS certificates.",
    badgeText: "Service Hosting",
    displayOrder: 5,
  },
  {
    id: "fb-6",
    name: "Vercel Frontend Cloud",
    slug: "vercel",
    category: "Cloud & DevOps",
    tagline: "Edge deployment network tailored for Next.js frontend applications.",
    description:
      "Alternative hosting option for Next.js interfaces, static pages, and preview branch deployments.",
    badgeText: "Frontend Host",
    displayOrder: 6,
  },
];

export default async function ResourcesPage() {
  let affiliates: AffiliateToolItem[] = [];

  try {
    const backendUrl = getBackendBaseUrl();
    const res = await fetch(`${backendUrl}/api/v1/public/affiliates`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(2500),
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
          badgeText: a.badgeText || "Verified Stack",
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
    <div className="min-h-screen bg-[#F6F3EC] text-[#181715]">
      <ReadingProgressHairline />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Resources", url: "/resources" },
        ]}
      />
      <ScopeEstimatorWorkbench />
      <ResourcesClientView initialAffiliates={affiliates} embedded />
    </div>
  );
}
