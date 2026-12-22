import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createPageMetadata } from "@/lib/seo/metadata";
import { isFilteredPortfolioQuery } from "@/lib/portfolio/classification";
import { getPublishedPortfolioProjects } from "@/lib/content/content-db";
import { DEMO_PROJECTS } from "@/data/demo-projects";
import { ReadingProgressHairline } from "@/components/marketing/EditorialMotion";
import {
  PortfolioCatalogClient,
  type DemoCardSummary,
  type PortfolioCardSummary,
  type PortfolioFilterTabKey,
} from "@/components/portfolio/PortfolioCatalogClient";

interface PortfolioPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ searchParams }: PortfolioPageProps): Promise<Metadata> {
  const resolvedParams = searchParams ? await searchParams : {};
  const isFiltered = isFilteredPortfolioQuery(resolvedParams);

  return createPageMetadata({
    title: "Portfolio & Case Studies",
    description:
      "Explore verified client websites, business automation, internal platforms, academic IoT prototypes, and live interactive demos engineered by Axivon Technologies.",
    path: "/portfolio",
    noindex: isFiltered,
    follow: true,
    keywords: [
      "Axivon Portfolio",
      "Web Development Projects",
      "Mobile App Projects",
      "AI Projects",
      "Cloud Solutions Portfolio",
      "UI UX Design Portfolio",
      "Software Development Projects",
      "Technology Portfolio",
      "Axivon Technologies",
    ],
  });
}

function normalizeInitialTab(raw?: string | string[]): PortfolioFilterTabKey {
  const val = (Array.isArray(raw) ? raw[0] : raw || "").trim().toLowerCase();
  if (val === "client" || val === "internal" || val === "demo") return val;
  if (val === "academic" || val === "hackathon") return "academic";
  return "all";
}

export default async function PortfolioPage({ searchParams }: PortfolioPageProps) {
  const resolvedParams = searchParams ? await searchParams : {};
  const initialFilter = normalizeInitialTab(resolvedParams.type);

  const projects = await getPublishedPortfolioProjects();
  const projectSlugs = new Set(projects.map((p) => p.slug));

  const projectSummaries: PortfolioCardSummary[] = projects.map((project) => ({
    id: project.id,
    slug: project.slug,
    title: project.title,
    category: project.category,
    industry: project.industry,
    classification: project.classification,
    status: project.status,
    duration: project.duration,
    shortDescription: project.shortDescription,
    thumbnail: project.thumbnail,
    liveUrl: project.liveUrl || undefined,
    technologies: project.technologies,
  }));

  // Exclude live client websites from the Demo Solutions bucket so labels stay honest
  const demoSummaries: DemoCardSummary[] = DEMO_PROJECTS.filter(
    (demo) =>
      demo.status === "Live Demo" &&
      Boolean(demo.demoUrl) &&
      (!demo.slug || !projectSlugs.has(demo.slug))
  ).map((demo) => ({
    id: demo.id,
    name: demo.name,
    category: demo.category,
    shortDescription: demo.shortDescription,
    image: demo.image || "/assets/images/placeholder.jpg",
    demoUrl: demo.demoUrl!,
    techStack: demo.techStack || [],
    targetAudience: demo.targetAudience,
  }));

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#181715]">
      <ReadingProgressHairline />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Portfolio", url: "/portfolio" },
        ]}
      />

      <PortfolioCatalogClient
        projects={projectSummaries}
        demos={demoSummaries}
        initialFilter={initialFilter}
      />

      {/* Quiet Editorial Closing Band */}
      <section className="border-t border-[#DFDDD6] bg-[#EFECE4]">
        <div className="mx-auto flex max-w-[90rem] flex-col items-start justify-between gap-6 px-5 py-14 sm:px-8 lg:flex-row lg:items-center lg:px-10">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
              Start a Build
            </p>
            <h2
              className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#181715] sm:text-3xl"
              style={{
                fontFamily:
                  'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
              }}
            >
              Have a project with similar scope?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#33302B]">
              Share your requirements directly with our engineering team for a clear
              scope, realistic timeline, and full repository ownership.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-5 py-2.5 text-sm font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EFECE4]"
            >
              <span>Request Consultation</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#181715] transition-colors hover:border-[#B8AF9F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EFECE4]"
            >
              <span>View Pricing</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
