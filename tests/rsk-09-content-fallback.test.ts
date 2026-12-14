import test from "node:test";
import assert from "node:assert/strict";
import { getPublishedFaqs } from "../src/lib/content/content-db";
import { getPublishedJobs, getPublishedJobBySlug, getCareersPageSettings } from "../src/lib/careers/careers-db";
import {
  clearRecordedContentFallbacks,
  getRecordedContentFallbacks,
  handleContentFetchFallback,
} from "../src/lib/content/fetch-guard";

test("RSK-09: content-fetch fallback fails loudly during production build unless explicitly allowed", () => {
  clearRecordedContentFallbacks();
  const prevPhase = process.env.NEXT_PHASE;
  const prevAllow = process.env.ALLOW_CONTENT_FALLBACK_ON_BUILD;

  try {
    // 1. During next build without ALLOW_CONTENT_FALLBACK_ON_BUILD, throws ContentBuildError
    process.env.NEXT_PHASE = "phase-production-build";
    delete process.env.ALLOW_CONTENT_FALLBACK_ON_BUILD;

    assert.throws(
      () => handleContentFetchFallback("content-db:getPublishedFaqs", new Error("ECONNREFUSED")),
      /ContentBuildError/,
    );
    assert.equal(getRecordedContentFallbacks().length, 1);

    // 2. When ALLOW_CONTENT_FALLBACK_ON_BUILD=true, does not throw, but records the fallback event loudly
    clearRecordedContentFallbacks();
    process.env.ALLOW_CONTENT_FALLBACK_ON_BUILD = "true";
    handleContentFetchFallback("careers-db:isCareersPageEnabled", "HTTP 503");
    const recorded = getRecordedContentFallbacks();
    assert.equal(recorded.length, 1);
    assert.equal(recorded[0].source, "careers-db:isCareersPageEnabled");
    assert.equal(recorded[0].reason, "HTTP 503");

    // 3. At runtime, logs and records without crashing
    clearRecordedContentFallbacks();
    delete process.env.NEXT_PHASE;
    delete process.env.ALLOW_CONTENT_FALLBACK_ON_BUILD;
    handleContentFetchFallback("content-db:getPublishedFaqs", "timeout");
    assert.equal(getRecordedContentFallbacks().length, 1);
    assert.equal(getRecordedContentFallbacks()[0].phase, "runtime");
  } finally {
    if (prevPhase === undefined) delete process.env.NEXT_PHASE;
    else process.env.NEXT_PHASE = prevPhase;
    if (prevAllow === undefined) delete process.env.ALLOW_CONTENT_FALLBACK_ON_BUILD;
    else process.env.ALLOW_CONTENT_FALLBACK_ON_BUILD = prevAllow;
  }
});

test("the build distinguishes an empty publication or missing job from an unavailable CMS", async () => {
  const original = globalThis.fetch;
  const phase = process.env.NEXT_PHASE;
  process.env.NEXT_PHASE = "phase-production-build";
  try {
    globalThis.fetch = async () => Response.json({ faqs: [] });
    assert.deepEqual(await getPublishedFaqs(), []);
    globalThis.fetch = async () => new Response(null, { status: 404 });
    assert.equal(await getPublishedJobBySlug("no-such-fixture"), null);
    globalThis.fetch = async () => new Response(null, { status: 503 });
    for (const load of [() => getPublishedFaqs(), () => getPublishedJobs(), () => getCareersPageSettings(),
      () => getPublishedJobBySlug("fixture")]) {
      await assert.rejects(load, /ContentBuildError/);
    }
  } finally {
    globalThis.fetch = original;
    if (phase === undefined) delete process.env.NEXT_PHASE; else process.env.NEXT_PHASE = phase;
  }
});
