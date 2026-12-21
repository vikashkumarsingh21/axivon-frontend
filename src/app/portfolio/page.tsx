import type { Metadata } from "next";
import dynamic from "next/dynamic";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import PortfolioHero from "@/components/portfolio/PortfolioHero";
import { createPageMetadata } from "@/lib/seo/metadata";
import { isFilteredPortfolioQuery } from "@/lib/portfolio/classification";
import { getPublishedPortfolioProjects } from "@/lib/content/content-db";

const FeaturedWork = dynamic(() => import("@/components/portfolio/FeaturedWork"));
const ProjectGrid = dynamic(() => import("@/components/portfolio/ProjectGrid"));
const HowWeBuild = dynamic(() => import("@/components/portfolio/HowWeBuild"));
const TechCapabilities = dynamic(() => import("@/components/portfolio/TechCapabilities"));
const RelatedInsights = dynamic(() => import("@/components/portfolio/RelatedInsights"));
const PortfolioCTA = dynamic(() => import("@/components/portfolio/PortfolioCTA"));

interface PortfolioPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ searchParams }: PortfolioPageProps): Promise<Metadata> {
  const resolvedParams = searchParams ? await searchParams : {};
  const isFiltered = isFilteredPortfolioQuery(resolvedParams);

  return createPageMetadata({
    title: "Portfolio & Case Studies",
    description:
      "Explore the portfolio of Axivon Technologies across client websites, business automation, internal platforms, and IoT prototypes.",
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

export default async function PortfolioPage() {
  const projects = await getPublishedPortfolioProjects();

  return (
    <div className="bg-[#0f0f0f]">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Portfolio", url: "/portfolio" },
        ]}
      />
      {/* Clean editorial hero */}
      <PortfolioHero />

      {/* Asymmetric featured project showcase */}
      <FeaturedWork projects={projects} />

      {/* Filterable project grid with all projects */}
      <ProjectGrid projects={projects} />

      {/* Process / approach timeline */}
      <HowWeBuild />

      {/* Technology capabilities grouped by domain */}
      <TechCapabilities />

      {/* Related blog posts */}
      <RelatedInsights />

      {/* Final call to action */}
      <PortfolioCTA />
    </div>
  );
}