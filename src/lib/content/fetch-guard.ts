export interface ContentFallbackEvent {
  source: string;
  reason: string;
  phase: string;
  timestamp: string;
}

declare global {
  // eslint-disable-next-line no-var
  var __axivonContentFallbacks: ContentFallbackEvent[] | undefined;
}

export function getRecordedContentFallbacks(): ContentFallbackEvent[] {
  return globalThis.__axivonContentFallbacks || [];
}

export function clearRecordedContentFallbacks(): void {
  globalThis.__axivonContentFallbacks = [];
}

/**
 * Ensures content-fetch failures are never silently swallowed.
 * - During `next build` (`NEXT_PHASE === "phase-production-build"` or `STRICT_CONTENT_BUILD === "true"`),
 *   throws an error to fail the build unless `ALLOW_CONTENT_FALLBACK_ON_BUILD === "true"` is explicitly set.
 * - Logs loudly and records the fallback event for build/runtime diagnostics.
 */
export function handleContentFetchFallback(source: string, errorOrReason: unknown): void {
  const reason =
    errorOrReason instanceof Error ? errorOrReason.message : String(errorOrReason || "Unknown error");
  const phase = process.env.NEXT_PHASE || "runtime";
  const isBuildPhase =
    phase === "phase-production-build" || process.env.STRICT_CONTENT_BUILD === "true";

  const event: ContentFallbackEvent = {
    source,
    reason,
    phase,
    timestamp: new Date().toISOString(),
  };

  if (!globalThis.__axivonContentFallbacks) {
    globalThis.__axivonContentFallbacks = [];
  }
  if (globalThis.__axivonContentFallbacks.length >= 100) globalThis.__axivonContentFallbacks.shift();
  globalThis.__axivonContentFallbacks.push(event);

  console.error("[ContentFallback]", JSON.stringify(event));

  if (isBuildPhase && process.env.ALLOW_CONTENT_FALLBACK_ON_BUILD !== "true") {
    throw new Error(
      `[ContentBuildError] ${source} failed during build (${reason}). Set ALLOW_CONTENT_FALLBACK_ON_BUILD=true to explicitly allow static fallback.`,
    );
  }
}
