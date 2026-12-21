import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { COMPANY, resolvePublicAuthorProfile } from "../src/lib/company";
import { CONTACT_CONFIG } from "../src/config/contact";
import { SITE_FACTS } from "../src/config/siteFacts";
import { portfolioProjects } from "../src/data/portfolio";
import { servicesData } from "../src/data/services";
import {
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_COMPANY_INFO,
  DEFAULT_HOMEPAGE_CONTENT,
  DEFAULT_INDUSTRIES,
} from "../src/lib/content/content-db";

const ROOT = path.resolve(process.cwd());

test("SRS SEO/GEO Step 1: COMPANY central facts and contact config alignment", () => {
  assert.equal(COMPANY.brandName, "Axivon Technologies");
  assert.equal(COMPANY.canonicalUrl, "https://axivontech.in");
  assert.equal(COMPANY.contact.email, "info@axivontech.in");
  assert.equal(COMPANY.contact.phoneDisplay, "+91 9473263768");
  assert.equal(COMPANY.contact.phone, "+919473263768");

  assert.equal(CONTACT_CONFIG.email, COMPANY.contact.email);
  assert.equal(CONTACT_CONFIG.phoneDisplay, COMPANY.contact.phoneDisplay);
  assert.equal(CONTACT_CONFIG.officeAddress, undefined);
  assert.equal(CONTACT_CONFIG.officeCity, undefined);

  assert.equal(DEFAULT_ABOUT_CONTENT.contactInfo.phone, COMPANY.contact.phoneDisplay);
  assert.equal(DEFAULT_COMPANY_INFO.phone, COMPANY.contact.phoneDisplay);
  assert.equal(DEFAULT_COMPANY_INFO.socialLinks.linkedin, COMPANY.social.linkedin);
});

test("SRS SEO/GEO Step 1: portfolio classification and counts stay synchronized", () => {
  const allowed = new Set(["Client Project", "Internal Platform", "Academic / IoT Prototype"]);
  for (const project of portfolioProjects) {
    assert.ok(allowed.has(project.classification), `Missing valid classification for ${project.slug}`);
  }

  assert.equal(SITE_FACTS.projects.count, portfolioProjects.length);
  assert.equal(SITE_FACTS.services.count, servicesData.length);
  assert.equal(SITE_FACTS.industries.count, DEFAULT_INDUSTRIES.length);

  const clientCount = portfolioProjects.filter((p) => p.classification === "Client Project").length;
  assert.equal(SITE_FACTS.projects.clientCount, clientCount);
  assert.equal(clientCount, 3);
  assert.equal(DEFAULT_HOMEPAGE_CONTENT.stats.projectsCompleted, `${portfolioProjects.length}`);
  assert.equal(DEFAULT_HOMEPAGE_CONTENT.stats.supportedSectors, `${DEFAULT_INDUSTRIES.length} Sectors`);

  const krishi = portfolioProjects.find((p) => p.id === "krishi-drishti");
  const jalmitra = portfolioProjects.find((p) => p.id === "jalmitra");
  assert.equal(krishi?.status, "Completed");
  assert.equal(jalmitra?.status, "Completed");
});

test("SRS SEO/GEO Step 1: resolvePublicAuthorProfile eliminates generic Admin placeholders", () => {
  for (const badName of ["Admin Profile", "admin", "Administrator", "", null, undefined]) {
    const profile = resolvePublicAuthorProfile(badName, "Web & Custom Software");
    assert.notEqual(profile.name.toLowerCase(), "admin profile");
    assert.notEqual(profile.name.toLowerCase(), "admin");
    assert.equal(profile.name, "Vikash Kumar");
  }

  const robotics = resolvePublicAuthorProfile("Admin Profile", "Robotics & Embedded Systems");
  assert.equal(robotics.name, "Axivon Robotics & Embedded Lab");
  assert.equal(robotics.isPerson, false);
});

test("SRS SEO/GEO Step 1: structured data, timelines, robots, and pricing guardrails", () => {
  const orgSchema = fs.readFileSync(path.join(ROOT, "src/components/seo/OrganizationSchema.tsx"), "utf8");
  assert.ok(!orgSchema.includes('"@type": "PostalAddress"'), "OrganizationSchema must not emit PostalAddress");
  assert.ok(!orgSchema.includes('"@type": "AggregateRating"'), "OrganizationSchema must not emit AggregateRating");
  assert.ok(!orgSchema.includes('"@type": "WebSite"'), "OrganizationSchema must not duplicate WebSite node");

  const pricing = fs.readFileSync(path.join(ROOT, "src/config/pricing.ts"), "utf8");
  assert.ok(!pricing.includes("[draft"), "pricing.ts must contain zero [draft placeholders");

  const serviceProcess = fs.readFileSync(path.join(ROOT, "src/components/service-pages/ServiceProcess.tsx"), "utf8");
  assert.ok(!serviceProcess.includes("function DesktopTimeline"), "ServiceProcess must not define separate DesktopTimeline");
  assert.ok(!serviceProcess.includes("function MobileTimeline("), "ServiceProcess must not define separate MobileTimeline");
  assert.ok(serviceProcess.includes("<ProcessTimeline "), "ServiceProcess must render unified ProcessTimeline");
  assert.equal((serviceProcess.match(/<StepCard\b/g) || []).length, 1, "StepCard must render once in ServiceProcess");

  const robots = fs.readFileSync(path.join(ROOT, "src/app/robots.ts"), "utf8");
  assert.ok(robots.includes('"/intern/"'), "robots.ts must disallow /intern/ portal routes");
  assert.ok(robots.includes('"/preview-palettes"'), "robots.ts must disallow /preview-palettes");
});
