import type { Metadata } from "next";
import HomeEditorialHero from "@/components/marketing/HomeEditorialHero";
import {
  EditorialClosingCta,
  EditorialIndustriesAndFaqSection,
  EditorialProcessSection,
  EditorialServicesSection,
  EditorialWorkSection,
} from "@/components/marketing/HomeEditorialIndex";
import HomeFAQSchema from "@/components/seo/HomeFAQSchema";
import { createPageMetadata } from "@/lib/seo/metadata";
import {
  getHomepageContent,
  getPublishedFaqs,
  getPublishedIndustries,
  getPublishedPortfolioProjects,
  getPublishedServices,
  getSeoSettings,
} from "@/lib/content/content-db";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getHomepageContent();
  const seo = await getSeoSettings();

  const title = content.seo?.title || seo.defaultTitle;
  const description = content.seo?.description || seo.defaultDescription;
  const keywords = content.seo?.keywords?.length ? content.seo.keywords : seo.keywords;

  return createPageMetadata({
    title,
    description,
    path: "/",
    keywords,
    noindex: !seo.allowIndexing,
  });
}

export default async function Home() {
  const [content, faqs, services, industries, projects] = await Promise.all([
    getHomepageContent(),
    getPublishedFaqs("ALL", "HOME"),
    getPublishedServices(),
    getPublishedIndustries(),
    getPublishedPortfolioProjects(),
  ]);

  const portfolioSummaries = projects.slice(0, 6).map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    classification: p.classification,
    industry: p.industry,
    shortDescription: p.shortDescription,
    status: p.status,
    technologies: p.technologies.slice(0, 3),
    liveUrl: p.liveUrl,
    githubUrl: p.githubUrl,
    thumbnail: p.thumbnail,
  }));

  return (
    <div className="home-paper">
      <HomeFAQSchema faqs={faqs} />
      {content.sectionsVisibility.hero && <HomeEditorialHero content={content.hero} />}
      {content.sectionsVisibility.services && <EditorialServicesSection services={services} />}
      {content.sectionsVisibility.portfolio && <EditorialWorkSection projects={portfolioSummaries} />}
      {content.sectionsVisibility.process && <EditorialProcessSection />}
      {(content.sectionsVisibility.industries || content.sectionsVisibility.faq) && (
        <EditorialIndustriesAndFaqSection industries={industries} faqs={faqs} />
      )}
      {content.sectionsVisibility.cta && <EditorialClosingCta content={content.closingCta} />}
    </div>
  );
}
