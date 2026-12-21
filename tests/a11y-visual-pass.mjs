import http from "node:http";
import { checkSrsInteractions } from "./srs-ux-browser.mjs";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const FRONTEND_PORT = 3099;
const BACKEND_PORT = 4099;
const BASE_URL = `http://localhost:${FRONTEND_PORT}`;

const PUBLIC_ROUTES = ["/", "/about", "/services", "/blog", "/careers", "/login"];
const ROLE_ROUTES = [
  { route: "/admin/analytics", role: "ADMIN" },
  { route: "/broker/dashboard", role: "BROKER" },
  { route: "/intern/dashboard", role: "INTERN" },
  { route: "/employee/dashboard", role: "EMPLOYEE" },
  { route: "/client/dashboard", role: "CLIENT" },
  { route: "/executive/dashboard", role: "EXECUTIVE" },
];

const VIEWPORTS = [
  { name: "mobile-375", width: 375, height: 812 },
  { name: "desktop-1440", width: 1440, height: 900 },
];

const THEMES = ["light", "dark"];

function startMockBackend() {
  const server = http.createServer((req, res) => {
    const url = req.url || "/";
    res.setHeader("Content-Type", "application/json");
    if (url.startsWith("/api/v1/public/careers/settings")) return res.end(JSON.stringify({ setting: { careersPageEnabled: true } }));
    if (url.startsWith("/api/v1/public/careers/jobs")) return res.end(JSON.stringify({ jobs: [] }));
    if (url.startsWith("/api/v1/auth/session") || url.startsWith("/api/v1/auth/me")) {
      const auth = String(req.headers.authorization || "");
      const cookie = String(req.headers.cookie || "");
      const roleMatch = (auth + ";" + cookie).match(/pw-role-([A-Z_]+)/);
      if (!roleMatch) return res.end(JSON.stringify({ authenticated: false }));
      const role = roleMatch[1];
      return res.end(
        JSON.stringify({
          authenticated: true,
          user: {
            id: `pw-${role.toLowerCase()}`,
            userId: `pw-${role.toLowerCase()}`,
            role,
            name: `PW ${role}`,
            userName: `PW ${role}`,
            email: `${role.toLowerCase()}@axivontech.in`,
            userEmail: `${role.toLowerCase()}@axivontech.in`,
            status: "ACTIVE",
            userStatus: "ACTIVE",
            mustChangePassword: false,
          },
        }),
      );
    }
    if (url.includes("/analytics/reconciliation")) {
      return res.end(
        JSON.stringify({
          success: true,
          data: {
            staleHours: 24,
            summary: { totalPaymentRequests: 0, totalBrokerFees: 0, matchedCount: 0, mismatchCount: 0, stalePendingCount: 0, byFlag: {} },
            paymentRequests: [],
            brokerOnboardingFees: [],
          },
        }),
      );
    }
    return res.end(JSON.stringify({ success: true, data: {}, summary: {}, items: [] }));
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
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function run() {
  console.log("[a11y] Starting mock backend on port", BACKEND_PORT);
  const mockBackend = await startMockBackend();
  console.log("[a11y] Starting Next.js dev server on port", FRONTEND_PORT);
  const nextProc = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "dev", "-p", String(FRONTEND_PORT)],
    {
      env: {
        ...process.env,
        BACKEND_URL: `http://127.0.0.1:${BACKEND_PORT}`,
        NEXT_PUBLIC_API_BASE_URL: `http://127.0.0.1:${BACKEND_PORT}`,
        NEXT_PUBLIC_API_URL: `http://127.0.0.1:${BACKEND_PORT}`,
        ALLOW_CONTENT_FALLBACK_ON_BUILD: "true",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  let browser;
  const results = [];

  nextProc.stdout.on("data", (d) => process.stderr.write(`[next] ${d}`));
  nextProc.stderr.on("data", (d) => process.stderr.write(`[next-err] ${d}`));

  try {
    await waitForServer(`${BASE_URL}/login`, 180_000);
    browser = await chromium.launch({
      headless: true,
      executablePath:
        process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
        "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    });

    if (process.argv.includes("--interactions")) {
      await checkSrsInteractions(browser, BASE_URL);
      if (!process.env.AXE_ROUTE) return;
    }

    for (const theme of THEMES) {
      for (const vp of VIEWPORTS) {
        for (const target of [
          ...PUBLIC_ROUTES.map((r) => ({ route: r, role: "PUBLIC" })),
          ...ROLE_ROUTES,
        ].filter(target => !process.env.AXE_ROUTE || target.route === process.env.AXE_ROUTE)) {
          const context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            colorScheme: theme,
          });

          if (target.role !== "PUBLIC") {
            await context.addCookies([
              {
                name: "axivon_session",
                value: `pw-role-${target.role}`,
                url: BASE_URL,
              },
            ]);
          }

          await context.route("**/api/v1/**", async (route) => {
            const url = route.request().url();
            if (url.includes("/auth/me") || url.includes("/auth/session")) {
              if (target.role === "PUBLIC") return route.fulfill({ json: { authenticated: false } });
              return route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({
                  authenticated: true,
                  user: {
                    id: `pw-${target.role.toLowerCase()}`,
                    role: target.role,
                    name: `PW ${target.role}`,
                    email: `${target.role.toLowerCase()}@axivontech.in`,
                    status: "ACTIVE",
                  },
                }),
              });
            }
            if (url.includes("/analytics/reconciliation")) {
              return route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({
                  success: true,
                  data: {
                    staleHours: 24,
                    summary: { totalPaymentRequests: 0, totalBrokerFees: 0, matchedCount: 0, mismatchCount: 0, stalePendingCount: 0, byFlag: {} },
                    paymentRequests: [],
                    brokerOnboardingFees: [],
                  },
                }),
              });
            }
            return route.fulfill({
              status: 200,
              contentType: "application/json",
              body: JSON.stringify({ success: true, data: {}, summary: {}, items: [] }),
            });
          });

          const page = await context.newPage();
          console.error(`[a11y] ${theme} ${vp.name} ${target.route}`);
          await Promise.all([
            target.route === "/login" && page.waitForResponse(response => new URL(response.url()).pathname === "/api/v1/auth/session"),
            page.goto(`${BASE_URL}${target.route}`, { waitUntil: "domcontentloaded", timeout: 45_000 }),
          ]);
          await page.waitForTimeout(400);

          if (target.route === "/login") {
            const toggle = page.getByRole("button", { name: "Show password" });
            await toggle.click();
            await page.getByRole("button", { name: "Hide password" }).click();
          }
          const axe = await new AxeBuilder({ page }).analyze();
          const metrics = await page.evaluate(() => {
            const overflowX = document.documentElement.scrollWidth > window.innerWidth;
            const modalBackdropsWithBlur = Array.from(document.querySelectorAll("div.fixed.inset-0"))
              .filter((el) => {
                const bf = getComputedStyle(el).backdropFilter;
                return bf && bf !== "none";
              }).length;
            return { overflowX, modalBackdropsWithBlur, finalPath: window.location.pathname };
          });

          if (metrics.finalPath !== target.route) throw new Error(`Expected ${target.route}, reached ${metrics.finalPath}`);
          results.push({
            route: target.route,
            finalPath: metrics.finalPath,
            role: target.role,
            viewport: vp.name,
            theme,
            violations: axe.violations.map((v) => ({
              id: v.id,
              impact: v.impact,
              help: v.help,
              nodes: v.nodes.length,
              sampleTargets: v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
            })),
            overflowX: metrics.overflowX,
            modalBackdropsWithBlur: metrics.modalBackdropsWithBlur,
          });

          await context.close();
        }
      }
    }
  } finally {
    if (browser) await browser.close();
    nextProc.kill("SIGTERM");
    mockBackend.closeAllConnections();
    await new Promise((resolve) => mockBackend.close(() => resolve()));
  }

  console.log(JSON.stringify(results, null, 2));
  if (!results.length) throw new Error("No accessibility routes matched");
  const failures = results.flatMap(result => result.violations
    .filter(rule => rule.impact === "serious" || rule.impact === "critical")
    .map(rule => [result.route, result.theme, result.viewport, rule.id, rule.sampleTargets.join(", ")].join(" ")));
  if (failures.length) throw new Error("Serious or critical axe violations:\n" + failures.join("\n"));

}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
