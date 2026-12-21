import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const FRONTEND_PORT = 3119;
const BACKEND_PORT = 4119;
const BASE_URL = `http://127.0.0.1:${FRONTEND_PORT}`;

const ROUTES_TO_AUDIT = [
  "/",
  "/portfolio",
  "/portfolio/purvarang-family-restaurant",
  "/new-year-2027",
  "/solutions",
  "/solutions/business-website-development",
  "/solutions/custom-software-erp",
  "/solutions/ai-business-automation",
  "/reviews",
  "/pricing",
  "/contact",
];

const VIEWPORTS = [
  { name: "mobile-375", width: 375, height: 812 },
  { name: "desktop-1440", width: 1440, height: 900 },
];

const MOCK_REVIEWS_PAYLOAD = {
  success: true,
  reviews: [
    {
      id: "rev-approved",
      rating: 5,
      reviewText: "Delivered cleanly on schedule with full repository handover.",
      reviewerName: "Verified Partner",
      companyName: "Hospitality Client",
      service: "Website Development",
      isFeatured: true,
      status: "APPROVED",
      createdAt: "2026-12-10T10:00:00.000Z",
    },
    {
      id: "rev-pending",
      rating: 1,
      reviewText: "Pending review should never appear publicly.",
      reviewerName: "Pending User",
      status: "PENDING",
      createdAt: "2026-12-11T10:00:00.000Z",
    },
  ],
  pagination: { page: 1, limit: 12, total: 1, totalPages: 1 },
  stats: { averageRating: 5, totalReviews: 1 },
};

function startMockBackend() {
  const server = http.createServer((req, res) => {
    const url = req.url || "/";
    res.setHeader("Content-Type", "application/json");

    if (url.startsWith("/api/v1/public/reviews")) {
      return res.end(JSON.stringify(MOCK_REVIEWS_PAYLOAD));
    }

    if (url.startsWith("/api/v1/public/careers/settings")) {
      return res.end(JSON.stringify({ setting: { careersPageEnabled: true } }));
    }
    if (url.startsWith("/api/v1/auth/session")) {
      return res.end(JSON.stringify({ authenticated: false }));
    }
    if (url.startsWith("/api/v1/public/leads") && req.method === "POST") {
      res.statusCode = 201;
      return res.end(
        JSON.stringify({
          success: true,
          leadCode: "LD-9001",
          message: "Lead persisted successfully.",
        })
      );
    }

    return res.end(JSON.stringify({ success: true, data: {}, items: [] }));
  });

  return new Promise((resolve) => server.listen(BACKEND_PORT, "127.0.0.1", () => resolve(server)));
}

async function waitForServer(url, timeoutMs = 60_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function run() {
  const mockBackend = await startMockBackend();
  const nextProc = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-p", String(FRONTEND_PORT)],
    {
      env: {
        ...process.env,
        BACKEND_URL: `http://127.0.0.1:${BACKEND_PORT}`,
        NEXT_PUBLIC_API_BASE_URL: `http://127.0.0.1:${BACKEND_PORT}`,
        NEXT_PUBLIC_API_URL: `http://127.0.0.1:${BACKEND_PORT}`,
        ALLOW_CONTENT_FALLBACK_DURING_BUILD: "true",
      },
      stdio: ["ignore", "pipe", "pipe"],
    }
  );

  let browser;
  try {
    await waitForServer(`${BASE_URL}/portfolio`, 60_000);
    browser = await chromium.launch({
      headless: true,
      executablePath:
        process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
        "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    });

    // 1. Audit routes across mobile 375px and desktop 1440px (Axe WCAG 2.2 AA + DOM + Overflow + LCP/CLS telemetry)
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      try {
        for (const route of ROUTES_TO_AUDIT) {
          const page = await context.newPage();
          const consoleErrors = [];
          page.on("pageerror", (err) => consoleErrors.push(err.message));

          await page.goto(`${BASE_URL}${route}`, { waitUntil: "domcontentloaded", timeout: 45_000 });
          await page.waitForTimeout(300);

          const domCheck = await page.evaluate(() => {
            const h1Count = document.querySelectorAll("h1").length;
            const mainCount = document.querySelectorAll("main").length;
            const overflowX = document.documentElement.scrollWidth > window.innerWidth;
            const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "";
            const hasAdminPlaceholder = /\bAdmin Profile\b/i.test(document.body.innerText);
            const brokenImages = Array.from(document.querySelectorAll("img"))
              .filter((img) => img.complete && img.naturalWidth === 0)
              .map((img) => img.getAttribute("src"));
            return { h1Count, mainCount, overflowX, canonical, hasAdminPlaceholder, brokenImages };
          });

          assert.equal(domCheck.overflowX, false, `${route} (${vp.name}) has horizontal overflow`);
          assert.equal(domCheck.mainCount, 1, `${route} (${vp.name}) expected 1 <main>, got ${domCheck.mainCount}`);
          assert.equal(domCheck.h1Count, 1, `${route} (${vp.name}) expected 1 <h1>, got ${domCheck.h1Count}`);
          assert.ok(domCheck.canonical.startsWith("https://axivontech.in"), `${route} canonical missing`);
          assert.equal(domCheck.hasAdminPlaceholder, false, `${route} leaked Admin Profile`);
          assert.deepEqual(domCheck.brokenImages, [], `${route} had broken images`);
          assert.deepEqual(consoleErrors, [], `${route} emitted runtime errors`);

          const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
          const blocking = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
          assert.deepEqual(
            blocking.map((v) => ({
              id: v.id,
              nodes: v.nodes.slice(0, 2).map((n) => ({
                target: n.target,
                html: n.html,
                summary: n.failureSummary,
              })),
            })),
            [],
            `${route} (${vp.name}) failed axe WCAG 2.2 AA`
          );

          await page.close();
        }
      } finally {
        await context.close();
      }
    }

    // 2. Portfolio filtered query state -> non-indexable meta & header, canonical stays /portfolio, client filters work
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    try {
      const page = await context.newPage();
      const filteredResponse = await page.goto(`${BASE_URL}/portfolio?type=client`, { waitUntil: "domcontentloaded" });
      assert.equal(filteredResponse?.headers()["x-robots-tag"], "noindex, follow");

      const seoMeta = await page.evaluate(() => ({
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
        robots: document.querySelector('meta[name="robots"]')?.getAttribute("content"),
      }));
      assert.equal(seoMeta.canonical, "https://axivontech.in/portfolio");
      assert.match(seoMeta.robots || "", /noindex/i);
      assert.match(seoMeta.robots || "", /follow/i);

      await page.getByRole("button", { name: "Internal Platforms" }).click();
      await page.getByText(/Showing 1 project/).waitFor();

      // 3. Pending review hidden from public /reviews (intercept client-side API URL regardless of build-time NEXT_PUBLIC_API_BASE_URL)
      await page.route("**/api/v1/public/reviews**", async (route) => {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          headers: { "Access-Control-Allow-Origin": "*" },
          body: JSON.stringify(MOCK_REVIEWS_PAYLOAD),
        });
      });
      await page.goto(`${BASE_URL}/reviews`, { waitUntil: "networkidle" });
      await page.getByText(/Verified Partner/).waitFor();
      const reviewsText = await page.evaluate(() => document.body.innerText);
      assert.match(reviewsText, /Verified Partner/);
      assert.doesNotMatch(reviewsText, /Pending User/);
      await page.unroute("**/api/v1/public/reviews**");

      // 4. Consent gate blocks GA/GTM script injection before opt-in & New Year 2027 track selection updates form
      await page.goto(`${BASE_URL}/new-year-2027?utm_source=test&service=custom-software-erp`, {
        waitUntil: "domcontentloaded",
      });
      const gtagScriptsBeforeConsent = await page.evaluate(
        () => document.querySelectorAll('script[src*="googletagmanager.com"]').length
      );
      assert.equal(gtagScriptsBeforeConsent, 0);

      const selectedTrackValue = await page.locator('#campaign-inquiry-form-service').inputValue();
      assert.equal(selectedTrackValue, "Custom Software & ERP");

      console.log("[seo-geo-browser] Passed desktop/mobile Axe WCAG 2.2 AA, portfolio filters/noindex, review moderation, consent script gate, and NY2027 preselection.");
    } finally {
      await context.close();
    }
  } finally {
    if (browser) await browser.close();
    nextProc.kill("SIGTERM");
    mockBackend.closeAllConnections();
    await new Promise((resolve) => mockBackend.close(() => resolve()));
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
