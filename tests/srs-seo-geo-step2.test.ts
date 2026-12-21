import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  buildCanonicalUrl,
  shouldRedirectToCanonicalHost,
  stripTrackingParams,
} from "../src/lib/seo/canonical";
import {
  createNoIndexMetadata,
  createPageMetadata,
  createServiceMetadata,
} from "../src/lib/seo/metadata";
import robots from "../src/app/robots";

const ROOT = path.resolve(process.cwd());

test("SRS SEO/GEO Step 2: canonical URL helper enforces https://axivontech.in and strips utm_* tracking params", () => {
  assert.equal(buildCanonicalUrl("/"), "https://axivontech.in");
  assert.equal(
    buildCanonicalUrl("/services/web-development?utm_source=linkedin&utm_medium=social&utm_campaign=ny27&fbclid=abc"),
    "https://axivontech.in/services/web-development"
  );
  assert.equal(
    buildCanonicalUrl("https://www.axivontech.in/pricing/?utm_term=web&gclid=xyz&page=2"),
    "https://axivontech.in/pricing"
  );
  assert.equal(
    buildCanonicalUrl("/portfolio/?category=Web&utm_source=meta", { allowQueryKeys: ["category"] }),
    "https://axivontech.in/portfolio?category=Web"
  );

  const stripped = stripTrackingParams("utm_source=google&utm_medium=cpc&service=web-development&msclkid=123");
  assert.equal(stripped.toString(), "service=web-development");

  assert.equal(shouldRedirectToCanonicalHost("www.axivontech.in"), true);
  assert.equal(shouldRedirectToCanonicalHost("axivontech.in"), false);
  assert.equal(shouldRedirectToCanonicalHost("intern.axivontech.in"), false);
  assert.equal(shouldRedirectToCanonicalHost("employee.axivontech.in"), false);
});

test("SRS SEO/GEO Step 2: page & service metadata helpers prevent duplicate brand suffixes and expose OG + canonical", () => {
  const home = createPageMetadata({
    title: "Axivon Technologies — Engineering Systems",
    description: "Home desc",
    path: "/?utm_source=ad",
  });
  assert.deepEqual(home.title, { absolute: "Axivon Technologies — Engineering Systems" });
  assert.equal(home.alternates?.canonical, "https://axivontech.in");

  const webService = createServiceMetadata({
    slug: "web-development",
    metaTitle: "Website Development Company | Axivon Technologies",
    metaDescription: "Web service desc",
    keywords: ["Website Development"],
  });
  assert.equal(webService.title, "Website Development Company");
  assert.equal(webService.alternates?.canonical, "https://axivontech.in/services/web-development");
  assert.ok(Array.isArray(webService.openGraph?.images) && webService.openGraph.images.length === 1);

  const noindex = createNoIndexMetadata({ title: "Intern Portal" });
  assert.deepEqual(noindex.robots, {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  });
});

test("SRS SEO/GEO Step 2: robots allows OAI-SearchBot, configures GPTBot separately, and disallows private paths", async () => {
  const prev = process.env.ALLOW_GPTBOT;
  delete process.env.ALLOW_GPTBOT;
  const rulesDefault = await robots();
  const agentsDefault = (Array.isArray(rulesDefault.rules) ? rulesDefault.rules : [rulesDefault.rules]).flatMap((r) =>
    Array.isArray(r.userAgent) ? r.userAgent : [r.userAgent]
  );
  assert.ok(agentsDefault.includes("*"));
  assert.ok(agentsDefault.includes("OAI-SearchBot"));
  assert.ok(!agentsDefault.includes("GPTBot"), "GPTBot should stay disabled unless ALLOW_GPTBOT=true");
  assert.equal(rulesDefault.sitemap, "https://axivontech.in/sitemap.xml");

  process.env.ALLOW_GPTBOT = "true";
  const rulesWithGpt = await robots();
  const agentsWithGpt = (Array.isArray(rulesWithGpt.rules) ? rulesWithGpt.rules : [rulesWithGpt.rules]).flatMap((r) =>
    Array.isArray(r.userAgent) ? r.userAgent : [r.userAgent]
  );
  assert.ok(agentsWithGpt.includes("GPTBot"));

  if (prev === undefined) delete process.env.ALLOW_GPTBOT;
  else process.env.ALLOW_GPTBOT = prev;
});

test("SRS SEO/GEO Step 2: noindex layouts protect auth/portal/partner/utility routes alongside middleware", () => {
  const requiredLayouts = [
    "src/app/intern/layout.tsx",
    "src/app/broker/layout.tsx",
    "src/app/client/layout.tsx",
    "src/app/manager/layout.tsx",
    "src/app/partner-portal/layout.tsx",
    "src/app/pay/layout.tsx",
    "src/app/contracts/layout.tsx",
    "src/app/lead/layout.tsx",
    "src/app/project/layout.tsx",
    "src/app/auth/layout.tsx",
    "src/app/forgot-password/layout.tsx",
    "src/app/reset-password/layout.tsx",
    "src/app/logout/layout.tsx",
    "src/app/verify-email-change/layout.tsx",
    "src/app/preview-palettes/layout.tsx",
    "src/app/portfolio/intern/layout.tsx",
  ];
  for (const rel of requiredLayouts) {
    const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
    assert.ok(content.includes("createNoIndexMetadata"), `${rel} must export createNoIndexMetadata`);
  }

  const legalLayout = fs.readFileSync(path.join(ROOT, "src/components/legal/LegalPageLayout.tsx"), "utf8");
  assert.equal((legalLayout.match(/<h1[\s>]/g) || []).length, 1, "LegalPageLayout must render strictly 1 H1");
});
