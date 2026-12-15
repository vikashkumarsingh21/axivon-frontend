export function reportFrontendError(error: unknown, context?: Record<string, unknown>): void {
  const err = error instanceof Error ? error : new Error(String(error || "Unknown frontend error"));
  const payload = {
    timestamp: new Date().toISOString(),
    service: "axivon-frontend",
    name: err.name,
    message: err.message.slice(0, 500),
    ...context,
  };
  console.error("[FrontendError]", JSON.stringify(payload));

  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim();
  if (!dsn || typeof fetch !== "function") return;
  try {
    const parsed = new URL(dsn);
    const projectId = parsed.pathname.replace(/^\/+/, "");
    const publicKey = parsed.username;
    if (!projectId || !publicKey) return;
    const envelopeUrl = `${parsed.protocol}//${parsed.host}/api/${projectId}/envelope/`;
    const eventId = crypto.randomUUID().replace(/-/g, "");
    const header = JSON.stringify({ event_id: eventId, sent_at: new Date().toISOString(), dsn });
    const itemHeader = JSON.stringify({ type: "event" });
    const eventBody = JSON.stringify({
      event_id: eventId,
      platform: "javascript",
      level: "error",
      tags: { service: "axivon-frontend" },
      exception: { values: [{ type: err.name, value: err.message.slice(0, 500) }] },
      extra: context,
    });
    void fetch(envelopeUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-sentry-envelope",
        "X-Sentry-Auth": `Sentry sentry_version=7, sentry_key=${publicKey}, sentry_client=axivon-next/1.0`,
      },
      body: `${header}\n${itemHeader}\n${eventBody}`,
    }).catch(() => {});
  } catch {
    // Never throw from error reporter
  }
}
