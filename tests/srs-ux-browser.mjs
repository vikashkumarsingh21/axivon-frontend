import assert from "node:assert/strict";
import AxeBuilder from "@axe-core/playwright";

async function checkAccessibility(page, selector) {
  const { violations } = await new AxeBuilder({ page }).include(selector).analyze();
  const blocking = violations.filter(rule => ["serious", "critical"].includes(rule.impact));
  assert.deepEqual(blocking.map(rule => [rule.id, rule.nodes.map(node => node.target)]), []);
}

export async function checkSrsInteractions(browser, baseURL) {
  const context = await browser.newContext({ baseURL, permissions: ["clipboard-read", "clipboard-write"] });
  try {
    let stage = "S1_PROFILE_PENDING";
    let jobsAvailable = false;
    const profile = { userId: "fixture-intern", user: { name: "Fixture Intern", status: "ACTIVE" },
      track: "Engineering", startsAt: "2026-01-01", endsAt: "2027-01-01" };
    await context.route("**/api/v1/**", async route => {
      const path = new URL(route.request().url()).pathname;
      const json = (body, status = 200) => route.fulfill({ status, json: body });
      if (path.endsWith("/intern/dashboard")) {
        if (stage.startsWith("S3")) return json({ profile: { ...profile, onboardingState: stage, paid: true, paidAt: "2026-04-10T09:00:00Z", onboardingFeePaymentId: "pay_fixture" }, tasks: [] });
        return json({ code: stage.startsWith("S1") ? "PROFILE_INCOMPLETE" : "FEE_PAYMENT_REQUIRED", onboardingState: stage }, 403);
      }
      if (path.endsWith("/admin/careers/posts")) return json({ posts: [{
        id: "legacy-general-intake-post", title: "Legacy intake", status: "DRAFT", department: "General",
        slug: "legacy-general-intake", skills: [], _count: { applications: 3 },
      }] });
      if (path.endsWith("/intern/profile")) return json(profile);
      if (path.endsWith("/onboarding-fee/status")) return json({ onboardingState: stage, paid: stage.startsWith("S3"),
        paidAt: stage.startsWith("S3") ? "2026-04-10T09:00:00Z" : null, paymentId: stage.startsWith("S3") ? "pay_fixture" : null });
      if (path.endsWith("/onboarding-fee/order")) return json({ message: "Checkout temporarily unavailable" }, 503);
      if (path.endsWith("/intern/offer-letter")) return route.fulfill({ contentType: "application/pdf",
        headers: { "content-disposition": "attachment; filename=offer.pdf" }, body: "%PDF-1.4" });
      if (path.endsWith("/public/careers/jobs")) return jobsAvailable ? json({ jobs: [{ id: "job-1", title: "Engineer" }] }) : json({}, 503);
      if (path.endsWith("/auth/session") || path.endsWith("/auth/me")) {
        const cookie = (await context.cookies()).find(item => item.name === "axivon_session");
        const role = cookie?.value.replace("pw-role-", "");
        return json(role ? { authenticated: true, user: { id: "fixture", role, name: "Fixture", status: "ACTIVE" } } : { authenticated: false });
      }
      return json({});
    });
    const page = await context.newPage();
    page.on("pageerror", error => console.error("[ux] Browser error", error.message));
    page.setDefaultTimeout(30000);
    const enterRole = role => context.addCookies([{ name: "axivon_session", value: "pw-role-" + role, url: baseURL }]);
    await enterRole("INTERN");
    await page.goto("/intern/profile");
    const nav = page.getByRole("navigation", { name: "Intern navigation" });
    const pending = nav.getByRole("link", { name: "Tasks Profile required" });
    await pending.waitFor();
    assert.equal(await pending.getAttribute("href"), "/intern/profile");
    stage = "S2_FEE_LOCKED";
    await page.goto("/intern/dashboard");
    const opener = nav.getByRole("link", { name: "Tasks Locked", exact: true });
    await opener.click();
    const modal = page.getByRole("dialog");
    const pay = modal.getByRole("button", { name: /Pay ₹499/ });
    const close = modal.getByRole("button", { name: "Close modal" });
    await close.focus();
    await page.keyboard.press("Shift+Tab");
    assert(await pay.evaluate(node => node === document.activeElement));
    await page.keyboard.press("Tab");
    assert(await close.evaluate(node => node === document.activeElement));
    await pay.click();
    await modal.getByRole("alert").getByText("Checkout temporarily unavailable").waitFor();
    assert(await pay.isEnabled());
    await checkAccessibility(page, '[role="dialog"]');
    await page.keyboard.press("Escape");
    assert(await opener.evaluate(node => node === document.activeElement));
    await opener.click();
    stage = "S3_ACTIVE_UNLOCKED"; // A webhook settled outside this tab. No reload or focus event.
    const card = page.getByRole("region", { name: "Onboarding confirmation" });
    await card.getByText("Paid · Payment Confirmed").waitFor();
    assert.equal(await modal.count(), 0);
    await checkAccessibility(page, '[aria-label="Onboarding confirmation"]');
    await card.getByRole("button", { name: "Copy reference" }).click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "pay_fixture");
    const [download] = await Promise.all([page.waitForEvent("download"), card.getByRole("link", { name: /Download Offer Letter/ }).click()]);
    assert.equal(download.suggestedFilename(), "offer.pdf");
    console.log("[ux] Passed S1 navigation, S2 focus and payment errors, open-tab settlement, S3 copy and PDF download");
    await context.clearCookies();
    await page.goto("/careers");
    const retry = page.getByRole("button", { name: "Retry loading positions" });
    await retry.waitFor();
    const applicant = page.getByPlaceholder("e.g. Rahul Sharma");
    await applicant.fill("Fixture Applicant");
    jobsAvailable = true;
    await retry.click();
    await page.waitForFunction(() => document.querySelector("#position-select")?.value === "job-1");
    assert.equal(await applicant.inputValue(), "Fixture Applicant");
    console.log("[ux] Passed careers retry with retained form data");
    await enterRole("ADMIN");
    await page.goto("/admin/careers");
    await page.getByRole("heading", { name: "Quarantined Backfill Rows" }).waitFor();
    const intake = page.getByRole("link", { name: "Review legacy intake applications (3)" });
    await intake.waitFor();
    assert.equal(await intake.getAttribute("href"), "/admin/careers/posts/legacy-general-intake-post");
    console.log("[ux] Passed admin quarantine notice and linked intake count");
  } finally {
    await context.close();
  }
}
