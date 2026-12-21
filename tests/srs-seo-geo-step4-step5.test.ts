import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  FOCUSED_FUNNEL_LIST,
  FOCUSED_FUNNELS,
  getCampaignStatus,
  getVisibleCampaignOffers,
  isCampaignOfferActive,
  NEW_YEAR_2027_CAMPAIGN,
  resolveCampaignOfferFromParam,
} from "../src/config/campaigns";
import { portfolioCategories, portfolioProjects } from "../src/data/portfolio";
import {
  CLASSIFICATION_BADGE_MAP,
  filterPortfolioProjects,
  getClassificationLabel,
  isFilteredPortfolioQuery,
  parsePortfolioFilterState,
} from "../src/lib/portfolio/classification";
import sitemap from "../src/app/sitemap";
import { middleware } from "../src/middleware";
import { filterApprovedReviews } from "../src/lib/reviews/moderation";
import { generateMetadata as generatePortfolioMetadata } from "../src/app/portfolio/page";
import { NextRequest } from "next/server";

test("SRS SEO/GEO Step 4: New Year 2027 campaign respects explicit validity bounds and auto-hides expired offers", () => {
  const beforeStart = new Date("2026-12-10T10:00:00+05:30");
  const duringWindow = new Date("2026-12-25T12:00:00+05:30");
  const afterEnd = new Date("2027-02-01T00:01:00+05:30");

  assert.equal(getCampaignStatus(NEW_YEAR_2027_CAMPAIGN, beforeStart), "UPCOMING");
  assert.equal(getCampaignStatus(NEW_YEAR_2027_CAMPAIGN, duringWindow), "ACTIVE");
  assert.equal(getCampaignStatus(NEW_YEAR_2027_CAMPAIGN, afterEnd), "EXPIRED");

  assert.equal(isCampaignOfferActive(NEW_YEAR_2027_CAMPAIGN, duringWindow), true);
  assert.equal(isCampaignOfferActive(NEW_YEAR_2027_CAMPAIGN, afterEnd), false);

  const activeOffers = getVisibleCampaignOffers(NEW_YEAR_2027_CAMPAIGN, duringWindow);
  const expiredOffers = getVisibleCampaignOffers(NEW_YEAR_2027_CAMPAIGN, afterEnd);

  assert.equal(activeOffers.length, 3);
  assert.equal(expiredOffers.length, 0);
  assert.ok(NEW_YEAR_2027_CAMPAIGN.upcomingTitle.length > 0);
  assert.ok(NEW_YEAR_2027_CAMPAIGN.expiredTitle.length > 0);

  assert.equal(
    resolveCampaignOfferFromParam("custom-software-erp", activeOffers),
    "ny27-custom-software-erp"
  );
  assert.equal(
    resolveCampaignOfferFromParam("Business Website Development", activeOffers),
    "ny27-business-website"
  );
  assert.equal(
    resolveCampaignOfferFromParam("ai-business-automation", activeOffers),
    "ny27-ai-business-automation"
  );
  assert.equal(resolveCampaignOfferFromParam("unknown-track", activeOffers), undefined);

  const campaignClientSource = fs.readFileSync(
    path.join(process.cwd(), "src/components/campaign/NewYearCampaignClient.tsx"),
    "utf8"
  );
  assert.equal(
    /setInterval|countdown|time\s*remaining/i.test(campaignClientSource),
    false,
    "NewYearCampaignClient must not contain fake countdown timers"
  );
});

test("SRS SEO/GEO Step 4: three focused funnels have unique scopes, exclusions, FAQs, and valid proof slugs", () => {
  assert.equal(FOCUSED_FUNNEL_LIST.length, 3);

  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const validSlugs = new Set(portfolioProjects.map((p) => p.slug));

  for (const funnel of FOCUSED_FUNNEL_LIST) {
    assert.ok(!titles.has(funnel.metaTitle), `Duplicate funnel title: ${funnel.metaTitle}`);
    assert.ok(
      !descriptions.has(funnel.metaDescription),
      `Duplicate funnel description: ${funnel.metaDescription}`
    );
    titles.add(funnel.metaTitle);
    descriptions.add(funnel.metaDescription);

    assert.ok(funnel.includedScope.length >= 3);
    assert.ok(funnel.excludedScope.length >= 3);
    assert.ok(funnel.faqs.length >= 3);
    assert.ok(funnel.evergreenLinks.length >= 2);
    assert.ok(funnel.proofSlugs.length >= 2);

    for (const slug of funnel.proofSlugs) {
      assert.ok(validSlugs.has(slug), `Unknown proof slug ${slug} in ${funnel.slug}`);
    }
  }

  assert.ok(FOCUSED_FUNNELS["business-website-development"]);
  assert.ok(FOCUSED_FUNNELS["custom-software-erp"]);
  assert.ok(FOCUSED_FUNNELS["ai-business-automation"]);
});

test("SRS SEO/GEO Step 5: portfolio filters handle category/origin cleanly and mark filtered query URLs non-indexable", async () => {
  const clientProjects = filterPortfolioProjects(portfolioProjects, "All", "client");
  const internalProjects = filterPortfolioProjects(portfolioProjects, "All", "internal");
  const academicProjects = filterPortfolioProjects(portfolioProjects, "All", "academic");

  assert.ok(clientProjects.length >= 3);
  assert.equal(internalProjects.length, 1);
  assert.equal(academicProjects.length, 2);

  assert.equal(getClassificationLabel("Client Project"), CLASSIFICATION_BADGE_MAP.client);
  assert.equal(getClassificationLabel("Internal Platform"), CLASSIFICATION_BADGE_MAP.internal);
  assert.equal(
    getClassificationLabel("Academic / IoT Prototype"),
    CLASSIFICATION_BADGE_MAP.academic
  );
  assert.equal(getClassificationLabel("Hackathon"), CLASSIFICATION_BADGE_MAP.hackathon);
  assert.equal(getClassificationLabel("Demo"), CLASSIFICATION_BADGE_MAP.demo);

  assert.deepEqual(
    parsePortfolioFilterState("?category=Website+Development&type=client", portfolioCategories),
    { category: "Website Development", originType: "client" }
  );
  assert.deepEqual(
    parsePortfolioFilterState("?category=Invalid&type=unknown", portfolioCategories),
    { category: "All", originType: "all" }
  );

  assert.equal(isFilteredPortfolioQuery(new URLSearchParams("category=Website+Development")), true);
  assert.equal(isFilteredPortfolioQuery(new URLSearchParams("")), false);

  const filteredRes = await middleware(new NextRequest("https://axivontech.in/portfolio?type=client"));
  assert.equal(filteredRes.headers.get("X-Robots-Tag"), "noindex, follow");

  const canonicalRes = await middleware(new NextRequest("https://axivontech.in/portfolio"));
  assert.equal(canonicalRes.headers.get("X-Robots-Tag"), null);

  const canonicalMeta = await generatePortfolioMetadata({ searchParams: Promise.resolve({}) });
  assert.equal(canonicalMeta.alternates?.canonical, "https://axivontech.in/portfolio");
  assert.equal((canonicalMeta.robots as { index?: boolean })?.index, true);

  const filteredMeta = await generatePortfolioMetadata({
    searchParams: Promise.resolve({ type: "client" }),
  });
  assert.equal(filteredMeta.alternates?.canonical, "https://axivontech.in/portfolio");
  assert.equal((filteredMeta.robots as { index?: boolean; follow?: boolean })?.index, false);
  assert.equal((filteredMeta.robots as { index?: boolean; follow?: boolean })?.follow, true);
});

test("SRS SEO/GEO Step 4/5: sitemap includes solutions funnels and moderation hides pending reviews", async () => {
  process.env.ALLOW_CONTENT_FALLBACK_DURING_BUILD = "true";
  const entries = await sitemap();
  const urls = entries.map((e) => e.url);

  assert.ok(urls.includes("https://axivontech.in/solutions"));
  assert.ok(urls.includes("https://axivontech.in/solutions/business-website-development"));
  assert.ok(urls.includes("https://axivontech.in/solutions/custom-software-erp"));
  assert.ok(urls.includes("https://axivontech.in/solutions/ai-business-automation"));

  const visibleReviews = filterApprovedReviews([
    { id: "r1", status: "APPROVED" },
    { id: "r2", status: "PENDING" },
    { id: "r3", status: "REJECTED" },
    { id: "r4" },
  ]);
  assert.deepEqual(
    visibleReviews.map((r) => r.id),
    ["r1", "r4"]
  );

  // No pending review individual routes appear in sitemap
  assert.equal(
    urls.some((u) => /\/reviews\/.+/.test(u)),
    false
  );
});
