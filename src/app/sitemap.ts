import { MetadataRoute } from "next";
import { portfolioProjects } from "@/data/portfolio";
import { DEMO_PROJECTS, getDemoProjectSlug } from "@/data/demo-projects";
import { isCareersPageEnabled, getPublishedJobs } from "@/lib/careers/careers-db";
import { getPublishedArticles, getPublishedServices, getSeoSettings } from "@/lib/content/content-db";
import { getBackendBaseUrl } from "@/lib/api-url";
import { buildCanonicalUrl } from "@/lib/seo/canonical";
import { FOCUSED_FUNNEL_LIST, getCampaignStatus, NEW_YEAR_2027_CAMPAIGN } from "@/config/campaigns";

const STATIC_REVIEWED_LASTMOD = "2026-12-21";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const seo = await getSeoSettings();
  if (!seo.allowIndexing) {
    return [];
  }

  const staticPages: MetadataRoute.Sitemap = [
    { url: buildCanonicalUrl("/"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 1.0 },
    { url: buildCanonicalUrl("/about"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "monthly", priority: 0.9 },
    { url: buildCanonicalUrl("/services"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.9 },
    { url: buildCanonicalUrl("/solutions"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.9 },
    ...FOCUSED_FUNNEL_LIST.map((funnel) => ({
      url: buildCanonicalUrl(`/solutions/${funnel.slug}`),
      lastModified: STATIC_REVIEWED_LASTMOD,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...(getCampaignStatus(NEW_YEAR_2027_CAMPAIGN) === "ACTIVE"
      ? [
          {
            url: buildCanonicalUrl(`/${NEW_YEAR_2027_CAMPAIGN.slug}`),
            lastModified: STATIC_REVIEWED_LASTMOD,
            changeFrequency: "weekly" as const,
            priority: 0.85,
          },
        ]
      : []),
    { url: buildCanonicalUrl("/portfolio"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.8 },
    { url: buildCanonicalUrl("/industries"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.8 },
    { url: buildCanonicalUrl("/business-partner"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "monthly", priority: 0.7 },
    { url: buildCanonicalUrl("/reviews"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.8 },
    { url: buildCanonicalUrl("/download"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "monthly", priority: 0.6 },
    { url: buildCanonicalUrl("/demo-projects"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.8 },
    { url: buildCanonicalUrl("/demo-projects/business/corporatepro"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.7 },
    { url: buildCanonicalUrl("/demo-projects/healthcare/medicare"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.7 },
    { url: buildCanonicalUrl("/demo-projects/food/foodiehub"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.7 },
    { url: buildCanonicalUrl("/demo-projects/education/edusmart"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.7 },
    { url: buildCanonicalUrl("/demo-projects/ecommerce/novacart"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.7 },
    { url: buildCanonicalUrl("/demo-projects/fitness/fitzone"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.7 },
    { url: buildCanonicalUrl("/demo-projects/real-estate/estatevista"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.7 },
    { url: buildCanonicalUrl("/demo-projects/saas/leadpilot"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.7 },
    { url: buildCanonicalUrl("/blog"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.8 },
    { url: buildCanonicalUrl("/resources"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.8 },
    { url: buildCanonicalUrl("/pricing"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "weekly", priority: 0.8 },
    { url: buildCanonicalUrl("/contact"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "monthly", priority: 0.8 },
    // Canonical Legal & Compliance Pages (aliases intentionally excluded)
    { url: buildCanonicalUrl("/legal"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "monthly", priority: 0.6 },
    { url: buildCanonicalUrl("/privacy-policy"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/terms"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/cookie-policy"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/disclaimer"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/legal/company-information"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/refund-cancellation-policy"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/service-delivery-policy"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/payment-terms"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/intellectual-property"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/acceptable-use-policy"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/security-policy"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/privacy-requests"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "monthly", priority: 0.5 },
    { url: buildCanonicalUrl("/ai-usage"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/careers-privacy"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/business-partner-terms"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
    { url: buildCanonicalUrl("/accessibility"), lastModified: STATIC_REVIEWED_LASTMOD, changeFrequency: "yearly", priority: 0.4 },
  ];

  // Dynamic Service Pages
  const services = await getPublishedServices();
  const servicePages: MetadataRoute.Sitemap = services.map((s) => ({
    url: buildCanonicalUrl(`/services/${s.slug}`),
    lastModified: STATIC_REVIEWED_LASTMOD,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const portfolioPages: MetadataRoute.Sitemap = portfolioProjects.map((project) => ({
    url: buildCanonicalUrl(`/portfolio/${project.slug}`),
    lastModified: project.completionDate || STATIC_REVIEWED_LASTMOD,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // Dynamic Blog Pages from Database API with safe fallback
  let blogPages: MetadataRoute.Sitemap = [];
  try {
    const backendUrl = getBackendBaseUrl();
    const res = await fetch(`${backendUrl}/api/v1/public/blog/sitemap-slugs`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(2500),
    }).catch(() => null);

    if (res && res.ok) {
      const data = await res.json();
      if (Array.isArray(data.slugs) && data.slugs.length > 0) {
        blogPages = data.slugs.map((item: { slug: string; updatedAt?: string }) => ({
          url: buildCanonicalUrl(`/blog/${item.slug}`),
          lastModified: item.updatedAt
            ? new Date(item.updatedAt).toISOString().split("T")[0]
            : STATIC_REVIEWED_LASTMOD,
          changeFrequency: "weekly",
          priority: 0.8,
        }));
      }
    }
  } catch {
    // Continue with fallback
  }

  if (blogPages.length === 0) {
    const articles = await getPublishedArticles();
    blogPages = articles.map((post) => ({
      url: buildCanonicalUrl(`/blog/${post.slug}`),
      lastModified: post.updatedDate || post.publishedDate || STATIC_REVIEWED_LASTMOD,
      changeFrequency: "monthly",
      priority: 0.8,
    }));
  }

  // Dynamic Careers Sitemap: only included if enabled
  const careersEnabled = await isCareersPageEnabled();
  const careerPages: MetadataRoute.Sitemap = [];

  if (careersEnabled) {
    careerPages.push({
      url: buildCanonicalUrl("/careers"),
      lastModified: STATIC_REVIEWED_LASTMOD,
      changeFrequency: "weekly",
      priority: 0.7,
    });

    const publishedJobs = await getPublishedJobs();
    for (const job of publishedJobs) {
      let jobLastMod = STATIC_REVIEWED_LASTMOD;
      if (job.publishedAt) {
        try {
          jobLastMod = new Date(job.publishedAt).toISOString().split("T")[0];
        } catch {
          jobLastMod = STATIC_REVIEWED_LASTMOD;
        }
      }
      careerPages.push({
        url: buildCanonicalUrl(`/careers/${job.slug}`),
        lastModified: jobLastMod,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  // Include only indexable Live Demo entries (non-live Coming Soon pages emit noindex)
  const demoProjectDetailPages: MetadataRoute.Sitemap = DEMO_PROJECTS.filter(
    (project) => project.status === "Live Demo"
  ).map((project) => ({
    url: buildCanonicalUrl(`/demo-projects/${getDemoProjectSlug(project)}`),
    lastModified: STATIC_REVIEWED_LASTMOD,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // Deduplicate final URL list cleanly
  const deduped = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const entry of [
    ...staticPages,
    ...servicePages,
    ...portfolioPages,
    ...blogPages,
    ...careerPages,
    ...demoProjectDetailPages,
  ]) {
    if (!deduped.has(entry.url)) {
      deduped.set(entry.url, entry);
    }
  }

  return Array.from(deduped.values());
}
