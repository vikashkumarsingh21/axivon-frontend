import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import {
  captureFirstTouchAttribution,
  formatAttributionSummary,
  mergeLeadAttribution,
  readFirstTouchAttribution,
  sanitizeAttributionPath,
  sanitizeReferrerUrl,
  type StorageLike,
} from "../src/lib/attribution/utm";
import { validateLeadPayload, LEAD_MAX_BODY_BYTES } from "../src/lib/validation/lead";
import { checkLeadRateLimit, createLeadPostHandler } from "../src/app/api/leads/route";
import {
  emitConsentGatedEvent,
  resolveTagConsentFlags,
  sanitizeAnalyticsParams,
  SRS_TRACKED_EVENTS,
} from "../src/lib/analytics";

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

test("SRS SEO/GEO Step 3: first-touch attribution strips PII params and remains immutable", () => {
  const storage = createMemoryStorage();

  const first = captureFirstTouchAttribution({
    url: "https://axivontech.in/new-year-2027?utm_source=google&utm_medium=cpc&utm_campaign=ny_2027&email=secret@example.com&token=abc123",
    referrer: "https://www.google.com/search?q=axivon&user=private",
    storage,
    nowIso: "2026-12-21T10:00:00.000Z",
  });

  assert.ok(first);
  assert.equal(first.utm_source, "google");
  assert.equal(first.utm_medium, "cpc");
  assert.equal(first.utm_campaign, "ny_2027");
  assert.equal(first.landingPage, "/new-year-2027?utm_source=google&utm_medium=cpc&utm_campaign=ny_2027");
  assert.equal(first.referrer, "https://www.google.com/search");

  // Second visit with different UTMs must NOT overwrite immutable first-touch record
  const second = captureFirstTouchAttribution({
    url: "https://axivontech.in/services/web-development?utm_source=instagram&utm_campaign=retarget",
    referrer: "https://instagram.com/ad",
    storage,
  });

  assert.equal(second?.utm_source, "google");
  assert.equal(second?.utm_campaign, "ny_2027");
  assert.equal(readFirstTouchAttribution(storage)?.utm_source, "google");

  const merged = mergeLeadAttribution(second, {
    utm_source: "direct_override_attempt",
    utm_content: "hero_cta",
  });
  assert.equal(merged.utm_source, "google");
  assert.equal(merged.utm_content, "hero_cta");

  assert.equal(
    sanitizeAttributionPath("https://axivontech.in/contact?session=secret&utm_source=linkedin"),
    "/contact?utm_source=linkedin"
  );
  assert.equal(sanitizeReferrerUrl("https://axivontech.in/about"), undefined);

  const summary = formatAttributionSummary(merged, {
    privacyAcknowledged: true,
    marketingOptIn: false,
    formId: "ny2027_lead_form",
  });
  assert.match(summary, /privacy_ack=true/);
  assert.match(summary, /marketing_opt_in=false/);
});

test("SRS SEO/GEO Step 3: Zod lead schema validates required consent, email, phone, and optional opt-in", () => {
  const valid = validateLeadPayload({
    name: "Aarav Verma",
    email: "AARAV@Company.IN",
    phone: "+91 9876543210",
    serviceInterest: "Business Website Development",
    privacyAcknowledged: true,
  });
  assert.equal(valid.success, true);
  assert.equal(valid.data?.email, "aarav@company.in");
  assert.equal(valid.data?.marketingOptIn, false);

  const missingConsent = validateLeadPayload({
    name: "Aarav Verma",
    email: "aarav@company.in",
    privacyAcknowledged: false,
  });
  assert.equal(missingConsent.success, false);
  assert.ok(missingConsent.fieldErrors.privacyAcknowledged);

  const badEmail = validateLeadPayload({
    name: "A",
    email: "not-an-email",
    phone: "123",
    privacyAcknowledged: true,
  });
  assert.equal(badEmail.success, false);
  assert.ok(badEmail.fieldErrors.name);
  assert.ok(badEmail.fieldErrors.email);
  assert.ok(badEmail.fieldErrors.phone);
});

test("SRS SEO/GEO Step 3: POST /api/leads validates size/JSON/honeypot/rate-limit and requires DB persistence before 201", async () => {
  let persistedCalls = 0;
  const store = new Map<string, { count: number; resetAt: number }>();

  const handler = createLeadPostHandler({
    rateLimiter: (key) => checkLeadRateLimit(key, { maxRequests: 3, store, now: 1_000_000 }),
    persistLead: async ({ payload }) => {
      persistedCalls += 1;
      if (payload.email === "db-down@example.com") {
        return { ok: false, status: 500, message: "Safe unavailable message" };
      }
      return { ok: true, status: 201, reference: "LD-0042" };
    },
  });

  // 1. Oversized body -> 400 without calling persistence
  const hugeBody = JSON.stringify({ message: "x".repeat(LEAD_MAX_BODY_BYTES + 100) });
  const hugeRes = await handler(
    new NextRequest("https://axivontech.in/api/leads", {
      method: "POST",
      body: hugeBody,
      headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.1" },
    })
  );
  assert.equal(hugeRes.status, 400);
  assert.equal(persistedCalls, 0);

  // 2. Honeypot trap -> 200 filtered without calling persistence
  const botRes = await handler(
    new NextRequest("https://axivontech.in/api/leads", {
      method: "POST",
      body: JSON.stringify({
        name: "Bot",
        email: "bot@spam.example",
        privacyAcknowledged: true,
        website_trap: "http://spam.link",
      }),
      headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.2" },
    })
  );
  assert.equal(botRes.status, 200);
  assert.equal(persistedCalls, 0);

  // 3. Backend DB failure -> NEVER returns 201
  const dbFailRes = await handler(
    new NextRequest("https://axivontech.in/api/leads", {
      method: "POST",
      body: JSON.stringify({
        name: "Neha Singh",
        email: "db-down@example.com",
        privacyAcknowledged: true,
      }),
      headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.3" },
    })
  );
  assert.equal(dbFailRes.status, 500);
  assert.equal(persistedCalls, 1);

  // 4. Valid submission -> 201 with reference ID after persistence
  const okRes = await handler(
    new NextRequest("https://axivontech.in/api/leads", {
      method: "POST",
      body: JSON.stringify({
        name: "Rohan Mehta",
        email: "rohan@business.in",
        serviceInterest: "Custom Software & ERP",
        privacyAcknowledged: true,
        marketingOptIn: true,
      }),
      headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.4" },
    })
  );
  assert.equal(okRes.status, 201);
  const okJson = await okRes.json();
  assert.equal(okJson.reference, "LD-0042");
  assert.equal(persistedCalls, 2);

  // 5. Rate limit exceeded -> 429 + Retry-After
  for (let i = 0; i < 3; i += 1) {
    await handler(
      new NextRequest("https://axivontech.in/api/leads", {
        method: "POST",
        body: "{bad",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.9" },
      })
    );
  }
  const limitedRes = await handler(
    new NextRequest("https://axivontech.in/api/leads", {
      method: "POST",
      body: JSON.stringify({
        name: "Rate Test",
        email: "rate@example.com",
        privacyAcknowledged: true,
      }),
      headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.9" },
    })
  );
  assert.equal(limitedRes.status, 429);
  assert.ok(limitedRes.headers.get("Retry-After"));
});

test("SRS SEO/GEO Step 3: analytics gates all tracking behind consent and strips PII parameters", () => {
  const fired: Array<{ event: string; params: Record<string, unknown> }> = [];
  let consented = false;

  for (const evt of SRS_TRACKED_EVENTS) {
    const allowed = emitConsentGatedEvent(
      evt,
      { campaign_id: "new-year-2027", email: "user@example.com" },
      {
        hasConsent: () => consented,
        dispatchGtag: (event, params) => fired.push({ event, params }),
        pushDataLayer: () => undefined,
      }
    );
    assert.equal(allowed, false);
  }
  assert.equal(fired.length, 0);

  consented = true;
  for (const evt of SRS_TRACKED_EVENTS) {
    const allowed = emitConsentGatedEvent(
      evt,
      {
        campaign_id: "build_digital_future_2027",
        service_id: "business-website-development",
        email: "private@example.com",
        phone: "+91 9876543210",
        name: "Secret Name",
        message: "Sensitive message",
        custom_note: "reach me at secret@test.com",
      },
      {
        hasConsent: () => consented,
        dispatchGtag: (event, params) => fired.push({ event, params }),
        pushDataLayer: () => undefined,
      }
    );
    assert.equal(allowed, true);
  }

  assert.equal(fired.length, SRS_TRACKED_EVENTS.length);
  for (const item of fired) {
    assert.equal(item.params.email, undefined);
    assert.equal(item.params.phone, undefined);
    assert.equal(item.params.name, undefined);
    assert.equal(item.params.message, undefined);
    assert.equal(item.params.custom_note, undefined);
    assert.equal(item.params.campaign_id, "build_digital_future_2027");
  }

  const sanitized = sanitizeAnalyticsParams({
    lead_reference_nonpersonal: "LD-0099",
    raw_phone: "+91 9473263768",
    raw_email: "ops@axivon.in",
  });
  assert.deepEqual(sanitized, { lead_reference_nonpersonal: "LD-0099" });
});

test("SRS SEO/GEO Step 3: GA4, GTM, and ad tags stay blocked until consent and obey Consent Mode v2", () => {
  const unconsented = resolveTagConsentFlags({
    isAppMode: false,
    consent: null,
    gaId: "G-QCHH8ELS1K",
    gtmId: "GTM-TEST123",
    adsId: "AW-123456789",
  });
  assert.equal(unconsented.allowGa4, false);
  assert.equal(unconsented.allowGtm, false);
  assert.equal(unconsented.allowAds, false);
  assert.equal(unconsented.consentMode.analytics_storage, "denied");
  assert.equal(unconsented.consentMode.ad_storage, "denied");

  const rejected = resolveTagConsentFlags({
    isAppMode: false,
    consent: { analytics: false, marketing: false },
    gaId: "G-QCHH8ELS1K",
    gtmId: "GTM-TEST123",
    adsId: "AW-123456789",
  });
  assert.equal(rejected.allowGa4, false);
  assert.equal(rejected.allowGtm, false);
  assert.equal(rejected.allowAds, false);

  const analyticsOnly = resolveTagConsentFlags({
    isAppMode: false,
    consent: { analytics: true, marketing: false },
    gaId: "G-QCHH8ELS1K",
    gtmId: "GTM-TEST123",
    adsId: "AW-123456789",
  });
  assert.equal(analyticsOnly.allowGa4, true);
  assert.equal(analyticsOnly.allowGtm, true);
  assert.equal(analyticsOnly.allowAds, false);
  assert.equal(analyticsOnly.consentMode.analytics_storage, "granted");
  assert.equal(analyticsOnly.consentMode.ad_storage, "denied");

  const fullOptIn = resolveTagConsentFlags({
    isAppMode: false,
    consent: { analytics: true, marketing: true },
    gaId: "G-QCHH8ELS1K",
    gtmId: "GTM-TEST123",
    adsId: "AW-123456789",
  });
  assert.equal(fullOptIn.allowGa4, true);
  assert.equal(fullOptIn.allowGtm, true);
  assert.equal(fullOptIn.allowAds, true);
  assert.equal(fullOptIn.consentMode.ad_user_data, "granted");
  assert.equal(fullOptIn.consentMode.ad_personalization, "granted");

  const appSuppressed = resolveTagConsentFlags({
    isAppMode: true,
    consent: { analytics: true, marketing: true },
    gaId: "G-QCHH8ELS1K",
    gtmId: "GTM-TEST123",
    adsId: "AW-123456789",
  });
  assert.equal(appSuppressed.allowGa4, false);
  assert.equal(appSuppressed.allowGtm, false);
  assert.equal(appSuppressed.allowAds, false);
});
