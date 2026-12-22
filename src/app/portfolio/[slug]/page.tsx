import { serializeJsonLd } from "@/lib/seo/serialize-json-ld";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Code2,
  Calendar,
  Clock,
  User,
  Layers,
  CheckCircle2,
  Target,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  Cpu,
  MapPin,
} from "lucide-react";
import {
  getPublishedPortfolioProjectBySlug,
  getPublishedPortfolioProjects,
} from "@/lib/content/content-db";
import { normalizeExternalUrl } from "@/lib/utils/url";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createPageMetadata, createNoIndexMetadata } from "@/lib/seo/metadata";
import { buildCanonicalUrl } from "@/lib/seo/canonical";
import { COMPANY } from "@/lib/company";
import {
  getClassificationLabel,
  normalizePortfolioOriginKey,
} from "@/lib/portfolio/classification";
import { ReadingProgressHairline } from "@/components/marketing/EditorialMotion";
import { SafeEditorialImage } from "@/components/marketing/SafeEditorialImage";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const CURATED_HERO_IMAGES: Record<string, string> = {
  "axivon-technologies": "/assets/images/portfolio/axivon-studio.jpg",
  "purvarang-family-restaurant": "/assets/images/portfolio/purvarang-family-restaurant.jpg",
  "udaan-furniture": "/assets/images/portfolio/udaan-furniture.jpg",
  "krishi-drishti": "/assets/images/portfolio/krishi-drishti.jpg",
  jalmitra: "/assets/images/portfolio/jalmitra.jpg",
  "nani-tathagat": "/assets/images/portfolio/nani-tathagat.jpg",
};

export async function generateStaticParams() {
  const projects = await getPublishedPortfolioProjects();
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedPortfolioProjectBySlug(slug);

  if (!project) {
    return createNoIndexMetadata({
      title: "Case Study Not Found",
      description: "The requested portfolio case study could not be found.",
    });
  }

  return createPageMetadata({
    title: project.seoTitle || `${project.title} — Case Study`,
    description: project.seoDescription || project.shortDescription,
    path: `/portfolio/${project.slug}`,
    type: "article",
    image: CURATED_HERO_IMAGES[project.slug] || project.heroImage || project.thumbnail,
    imageAlt: `${project.title} — ${project.category}`,
  });
}

function getOriginBadgeClasses(rawClassification: string): string {
  const origin = normalizePortfolioOriginKey(rawClassification);
  if (origin === "client") return "border-[#DEC7B7] bg-[#F6ECE5] text-[#7D4A2F]";
  if (origin === "internal") return "border-[#C3D3CD] bg-[#EBF1EE] text-[#2F4F46]";
  return "border-[#D7CFC1] bg-[#EFECE4] text-[#5C5346]";
}

export default async function PortfolioCaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await getPublishedPortfolioProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const allProjects = await getPublishedPortfolioProjects();
  const otherProjects = allProjects.filter((p) => p.slug !== project.slug);

  const statusColor =
    project.status === "Live"
      ? "border-[#C3D3CD] bg-[#EBF1EE] text-[#2F4F46]"
      : project.status === "Completed"
      ? "border-[#DFDDD6] bg-[#FFFFFF] text-[#33302B]"
      : "border-[#DEC7B7] bg-[#F6ECE5] text-[#7D4A2F]";

  const heroImageSrc =
    CURATED_HERO_IMAGES[project.slug] ||
    project.heroImage ||
    project.thumbnail ||
    "/assets/images/placeholder.jpg";

  const canonicalUrl = buildCanonicalUrl(`/portfolio/${project.slug}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    applicationCategory: project.category,
    operatingSystem: "Web, Cloud, Cross-Platform",
    description: project.shortDescription,
    url: canonicalUrl,
    creator: {
      "@type": "Organization",
      "@id": `${COMPANY.canonicalUrl}/#organization`,
      name: COMPANY.brandName,
      url: COMPANY.canonicalUrl,
    },
  };

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#181715]">
      <ReadingProgressHairline />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Portfolio", url: "/portfolio" },
          { name: project.title, url: `/portfolio/${project.slug}` },
        ]}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      {/* Sub-navigation Bar */}
      <div className="border-b border-[#DFDDD6] bg-[#F6F3EC]">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between px-5 py-3.5 text-xs sm:px-8 sm:text-sm lg:px-10">
          <Link
            href="/portfolio"
            className="group inline-flex items-center gap-2 font-medium text-[#525754] transition-colors hover:text-[#181715] focus-visible:outline-none focus-visible:underline"
          >
            <ArrowLeft
              className="h-4 w-4 text-[#7D4A2F] transition-transform motion-safe:group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            <span>Back to Portfolio</span>
          </Link>
          <div className="hidden items-center gap-2 font-mono text-[11px] text-[#525754] sm:flex">
            <Link href="/portfolio" className="hover:text-[#181715]">
              Portfolio
            </Link>
            <span aria-hidden="true">/</span>
            <span className="max-w-[240px] truncate text-[#7D4A2F]">{project.title}</span>
          </div>
        </div>
      </div>

      {/* Editorial Hero */}
      <section className="border-b border-[#DFDDD6] bg-[#F6F3EC]">
        <div className="mx-auto max-w-[90rem] px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-16 lg:px-10">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* Left Copy Column */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#DFDDD6] bg-[#FFFFFF] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#33302B]">
                  <Layers className="h-3 w-3 text-[#7D4A2F]" aria-hidden="true" />
                  <span>{project.category}</span>
                </span>
                <span
                  className={`inline-flex items-center rounded-md border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] ${getOriginBadgeClasses(
                    project.classification
                  )}`}
                >
                  {getClassificationLabel(project.classification)}
                </span>
                <span
                  className={`inline-flex items-center rounded-md border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] ${statusColor}`}
                >
                  {project.status}
                </span>
              </div>

              <h1
                className="mt-5 text-[2.4rem] font-semibold leading-[1.06] tracking-[-0.025em] text-[#181715] sm:text-5xl lg:text-[3.4rem]"
                style={{
                  fontFamily:
                    'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                }}
              >
                {project.title}
              </h1>

              <p className="mt-4 max-w-[60ch] text-base leading-[1.7] text-[#33302B] sm:text-lg">
                {project.shortDescription}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#525754]">
                <span>{project.industry}</span>
                {project.location && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#DFDDD6] bg-[#EFECE4] px-2.5 py-0.5 text-[#33302B]">
                    <MapPin className="h-3 w-3 text-[#7D4A2F]" aria-hidden="true" />
                    <span>{project.location}</span>
                  </span>
                )}
              </div>

              {/* Primary CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                {project.liveUrl && normalizeExternalUrl(project.liveUrl) && (
                  <a
                    href={normalizeExternalUrl(project.liveUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-5 py-2.5 text-sm font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F3EC]"
                  >
                    <span>View Live Website</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                {project.githubUrl && normalizeExternalUrl(project.githubUrl) && (
                  <a
                    href={normalizeExternalUrl(project.githubUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#181715] transition-colors hover:border-[#B8AF9F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F3EC]"
                  >
                    <Code2 className="h-4 w-4 text-[#525754]" aria-hidden="true" />
                    <span>View Repository</span>
                  </a>
                )}
                <Link
                  href="/contact"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#DDD6C8] bg-[#EFECE4] px-4 py-2.5 text-sm font-semibold text-[#181715] transition-colors hover:border-[#B8AF9F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F3EC]"
                >
                  <span>Request Similar Build</span>
                  <ArrowUpRight className="h-4 w-4 text-[#2F4F46]" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right Framed Visual */}
            <div className="lg:col-span-5">
              <figure className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-3">
                <div className="overflow-hidden rounded-lg border border-[#E6E0D5] bg-[#EFECE4] p-2">
                  <div className="relative aspect-[3/2] w-full overflow-hidden rounded-md bg-[#E8E2D7]">
                    <SafeEditorialImage
                      src={heroImageSrc}
                      alt={`${project.title} preview`}
                      width={960}
                      height={640}
                      priority
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
                <figcaption className="mt-2.5 flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#525754]">
                  <span>{getClassificationLabel(project.classification)}</span>
                  <span>{project.status}</span>
                </figcaption>
              </figure>
            </div>
          </div>

          {/* 4-Column Metadata Ledger */}
          <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-[#DFDDD6] pt-8 md:grid-cols-4">
            <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-4">
              <dt className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#525754]">
                <User className="h-3.5 w-3.5 text-[#7D4A2F]" aria-hidden="true" />
                <span>Client / Partner</span>
              </dt>
              <dd className="mt-1.5 text-sm font-semibold leading-snug text-[#181715]">
                {project.client}
              </dd>
            </div>

            <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-4">
              <dt className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#525754]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#7D4A2F]" aria-hidden="true" />
                <span>Our Role</span>
              </dt>
              <dd className="mt-1.5 text-sm font-semibold leading-snug text-[#181715]">
                {project.role}
              </dd>
            </div>

            <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-4">
              <dt className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#525754]">
                <Clock className="h-3.5 w-3.5 text-[#7D4A2F]" aria-hidden="true" />
                <span>Duration</span>
              </dt>
              <dd className="mt-1.5 text-sm font-semibold leading-snug text-[#181715]">
                {project.duration}
              </dd>
            </div>

            <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-4">
              <dt className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#525754]">
                <Calendar className="h-3.5 w-3.5 text-[#7D4A2F]" aria-hidden="true" />
                <span>Completion</span>
              </dt>
              <dd className="mt-1.5 text-sm font-semibold leading-snug text-[#181715]">
                {project.completionDate}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Case Study Content */}
      <section className="mx-auto max-w-[90rem] space-y-14 px-5 py-14 sm:px-8 sm:py-18 lg:px-10">
        {/* Problem & Solution */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DEC7B7] bg-[#F6ECE5] text-[#7D4A2F]">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
                  01 // Context
                </p>
                <h2 className="font-heading text-xl font-semibold text-[#181715]">
                  The Problem &amp; Challenge
                </h2>
              </div>
            </div>
            <p className="mt-4 text-sm leading-[1.7] text-[#33302B] sm:text-base">
              {project.problem}
            </p>
            {project.challenge && (
              <p className="mt-4 border-t border-[#EAE5DA] pt-4 text-xs leading-relaxed text-[#525754]">
                <strong className="font-semibold text-[#181715]">Core Constraint: </strong>
                {project.challenge}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#C3D3CD] bg-[#EBF1EE] text-[#2F4F46]">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#2F4F46]">
                  02 // Approach
                </p>
                <h2 className="font-heading text-xl font-semibold text-[#181715]">
                  The Engineered Solution
                </h2>
              </div>
            </div>
            <p className="mt-4 text-sm leading-[1.7] text-[#33302B] sm:text-base">
              {project.solution}
            </p>
            {project.outcome && (
              <p className="mt-4 border-t border-[#EAE5DA] pt-4 text-xs leading-relaxed text-[#525754]">
                <strong className="font-semibold text-[#2F4F46]">Outcome: </strong>
                {project.outcome}
              </p>
            )}
          </div>
        </div>

        {/* Full Narrative Overview */}
        <div className="rounded-xl border border-[#DDD6C8] bg-[#EFECE4] p-6 sm:p-10">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
            03 // System Architecture &amp; Scope
          </p>
          <h2
            className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#181715] sm:text-3xl"
            style={{
              fontFamily:
                'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
            }}
          >
            Detailed implementation overview
          </h2>
          <p className="mt-4 max-w-[70ch] whitespace-pre-line text-sm leading-[1.75] text-[#33302B] sm:text-base">
            {project.fullDescription}
          </p>
        </div>

        {/* Delivered Capabilities */}
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
            04 // Deliverables
          </p>
          <h2
            className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#181715] sm:text-3xl"
            style={{
              fontFamily:
                'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
            }}
          >
            Delivered capabilities
          </h2>
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {project.features.map((feature, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] p-4"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#2F4F46]"
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-[#181715]">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Technology Stack */}
        <div className="border-t border-[#DFDDD6] pt-10">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DFDDD6] bg-[#FFFFFF] text-[#7D4A2F]">
              <Cpu className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#181715]">
                Technologies &amp; tools deployed
              </h2>
              <p className="text-xs text-[#525754]">
                Frameworks, cloud infrastructure, and libraries used on this build
              </p>
            </div>
          </div>

          <ul className="mt-5 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <li
                key={tech}
                className="rounded-md border border-[#DFDDD6] bg-[#FFFFFF] px-3 py-1.5 font-mono text-xs font-medium text-[#33302B]"
              >
                {tech}
              </li>
            ))}
          </ul>
        </div>

        {/* Related Case Studies */}
        {otherProjects.length > 0 && (
          <div className="border-t border-[#DFDDD6] pt-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                  05 // Portfolio
                </p>
                <h2
                  className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#181715]"
                  style={{
                    fontFamily:
                      'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                  }}
                >
                  More case studies
                </h2>
              </div>
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F4F46] transition-colors hover:text-[#181715]"
              >
                <span>View All</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {otherProjects.slice(0, 3).map((p) => (
                <Link
                  key={p.slug}
                  href={`/portfolio/${p.slug}`}
                  className="group flex h-full flex-col justify-between rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-5 transition-colors hover:border-[#B8AF9F] motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
                >
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D4A2F]">
                      {getClassificationLabel(p.classification)}
                    </span>
                    <h3 className="mt-2 font-heading text-lg font-semibold text-[#181715] transition-colors group-hover:text-[#2F4F46]">
                      {p.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#525754]">
                      {p.shortDescription}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 border-t border-[#EAE5DA] pt-3 text-xs font-semibold text-[#2F4F46]">
                    <span>Read Case Study</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Quiet Matte CTA */}
        <div className="rounded-xl border border-[#DDD6C8] bg-[#EFECE4] p-8 text-center sm:p-12">
          <div className="mx-auto max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
              Partner With Us
            </p>
            <h2
              className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#181715] sm:text-4xl"
              style={{
                fontFamily:
                  'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
              }}
            >
              Ready to build something dependable?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#33302B] sm:text-base">
              Whether you need a web platform, custom software, automation workflow, or
              IoT dashboard, our engineering team works directly with you from scope to
              handover.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/contact"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#2F4F46] bg-[#2F4F46] px-6 py-2.5 text-sm font-semibold text-[#F7F6F2] transition-colors hover:bg-[#243E37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EFECE4]"
              >
                <span>Start a Project</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/services"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] px-6 py-2.5 text-sm font-semibold text-[#181715] transition-colors hover:border-[#B8AF9F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EFECE4]"
              >
                <span>Explore All Services</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
