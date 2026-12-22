import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createPageMetadata } from "@/lib/seo/metadata";
import { getIndustryBySlug, INDUSTRIES_CATALOG } from "@/data/industries-catalog";
import { IndustryIsometricEmblem } from "@/components/industries/IndustryIsometricEmblem";
import { ReadingProgressHairline } from "@/components/marketing/EditorialMotion";

export function generateStaticParams() {
  return INDUSTRIES_CATALOG.map((sector) => ({ slug: sector.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sector = getIndustryBySlug(slug);
  if (!sector) {
    return createPageMetadata({
      title: "Industry Not Found",
      description: "Requested industry page could not be found.",
      path: "/industries",
      noindex: true,
    });
  }
  return createPageMetadata({
    title: `${sector.title} Software Solutions`,
    description: sector.summary,
    path: `/industries/${sector.slug}`,
    keywords: [sector.title, ...sector.tags, "Axivon Technologies"],
  });
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sector = getIndustryBySlug(slug);
  if (!sector) notFound();

  const others = INDUSTRIES_CATALOG.filter((s) => s.slug !== sector.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#181715]">
      <ReadingProgressHairline />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Industries", url: "/industries" },
          { name: sector.title, url: `/industries/${sector.slug}` },
        ]}
      />

      <section className="border-b border-[#DDD6C8] bg-[#F6F3EC]">
        <div className="mx-auto max-w-[90rem] px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-20 lg:px-10">
          <Link
            href="/industries"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#525754] transition-colors hover:text-[#2F4F46]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to all industries</span>
          </Link>

          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                {sector.index} // {sector.eyebrow}
              </p>
              <div className="mt-4 flex items-center gap-5">
                <IndustryIsometricEmblem kind={sector.emblem} />
                <h1
                  className="text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.025em] text-[#181715] sm:text-5xl"
                  style={{
                    fontFamily:
                      'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif',
                  }}
                >
                  {sector.title}
                </h1>
              </div>
              <p className="mt-5 max-w-[62ch] text-base leading-[1.7] text-[#33302B] sm:text-lg">
                {sector.summary}
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {sector.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-md border border-[#DFDDD6] bg-[#EFECE4] px-3 py-1 font-mono text-xs font-medium text-[#525754]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6 lg:col-span-4">
              <dl className="space-y-4">
                <div>
                  <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
                    Typical Delivery
                  </dt>
                  <dd className="mt-1 font-heading text-lg font-semibold text-[#181715]">
                    {sector.timelineRange}
                  </dd>
                </div>
                <div className="border-t border-[#EAE5DA] pt-3">
                  <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D4A2F]">
                    Recommended Stack
                  </dt>
                  <dd className="mt-1 font-mono text-xs text-[#33302B]">{sector.stack}</dd>
                </div>
              </dl>
              <Link
                href={`/contact?industry=${encodeURIComponent(sector.title)}#contact-form`}
                className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#2F4F46] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#233C35]"
              >
                <span>Request Scoped Proposal</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Bottlenecks vs Deliverables */}
      <section className="border-b border-[#DDD6C8] bg-[#EFECE4] py-16 sm:py-20">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-7">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
                Common Bottlenecks
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold text-[#181715]">
                Operational problems we replace
              </h2>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#33302B]">
                {sector.challenges.map((c) => (
                  <li key={c} className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9A5B3A]" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-7">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2F4F46]">
                Deliverables
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold text-[#181715]">
                What we engineer &amp; hand over
              </h2>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#33302B]">
                {sector.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2F4F46]" strokeWidth={2.2} aria-hidden="true" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contextual Verified Proof Link */}
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#DDD6C8] bg-[#F6F3EC] p-6 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C5346]">
                Related Reference · {sector.relatedLink.kind}
              </p>
              <p className="mt-1 font-heading text-lg font-semibold text-[#181715]">
                {sector.relatedLink.label}
              </p>
            </div>
            <Link
              href={sector.relatedLink.href}
              className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-lg border border-[#CFC8BB] bg-[#FFFFFF] px-5 py-2 text-xs font-semibold text-[#181715] transition-colors hover:border-[#2F4F46] hover:text-[#2F4F46]"
            >
              <span>Inspect Reference</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Explore Other Sectors */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-8 lg:px-10">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4A2F]">
            Explore Other Verticals
          </p>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {others.map((o) => (
              <Link
                key={o.slug}
                href={`/industries/${o.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-6 transition-colors hover:border-[#2F4F46]"
              >
                <div className="flex items-center gap-3.5">
                  <IndustryIsometricEmblem kind={o.emblem} />
                  <div>
                    <p className="font-mono text-[10px] font-semibold text-[#7D4A2F]">
                      {o.index} // {o.eyebrow}
                    </p>
                    <h3 className="mt-0.5 font-heading text-base font-semibold text-[#181715] group-hover:text-[#2F4F46]">
                      {o.title}
                    </h3>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#525754]">{o.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
