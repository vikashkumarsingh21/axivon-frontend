import { NextRequest, NextResponse } from "next/server";
import { getBackendBaseUrl } from "@/lib/api-url";
import { formatAttributionSummary, mergeLeadAttribution } from "@/lib/attribution/utm";
import {
  isHoneypotTriggered,
  LEAD_MAX_BODY_BYTES,
  validateLeadPayload,
  type ValidatedLeadPayload,
} from "@/lib/validation/lead";

export const LEAD_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
export const LEAD_RATE_LIMIT_MAX_REQUESTS = 10;

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitBucket>();

export function checkLeadRateLimit(
  clientKey: string,
  options?: { now?: number; maxRequests?: number; windowMs?: number; store?: Map<string, RateLimitBucket> }
): { limited: boolean; remaining: number; retryAfterSeconds: number } {
  const now = options?.now ?? Date.now();
  const maxRequests = options?.maxRequests ?? LEAD_RATE_LIMIT_MAX_REQUESTS;
  const windowMs = options?.windowMs ?? LEAD_RATE_LIMIT_WINDOW_MS;
  const store = options?.store ?? rateLimitStore;

  const existing = store.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    store.set(clientKey, { count: 1, resetAt: now + windowMs });
    return {
      limited: false,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  existing.count += 1;
  store.set(clientKey, existing);

  if (existing.count > maxRequests) {
    return {
      limited: true,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  return {
    limited: false,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export interface LeadPersistenceInput {
  payload: ValidatedLeadPayload;
  clientIp: string;
}

export interface LeadPersistenceResult {
  ok: boolean;
  status: number;
  reference?: string;
  message?: string;
}

export interface LeadRouteDeps {
  persistLead?: (input: LeadPersistenceInput) => Promise<LeadPersistenceResult>;
  rateLimiter?: (clientKey: string) => {
    limited: boolean;
    remaining: number;
    retryAfterSeconds: number;
  };
}

function resolveClientIp(headers: Headers): string {
  const cfIp = headers.get("cf-connecting-ip");
  if (cfIp && cfIp.trim()) return cfIp.trim().slice(0, 64);

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded && forwarded.trim()) {
    return forwarded.split(",")[0].trim().slice(0, 64);
  }
  return "127.0.0.1";
}

async function persistLeadToBackend({
  payload,
  clientIp,
}: LeadPersistenceInput): Promise<LeadPersistenceResult> {
  const mergedAttribution = mergeLeadAttribution(payload.attribution || null, null);
  const attributionNote = formatAttributionSummary(mergedAttribution, {
    privacyAcknowledged: payload.privacyAcknowledged,
    marketingOptIn: payload.marketingOptIn,
    formId: payload.formId || "website_lead_form",
  });

  const combinedNotes = [payload.message, `[Attribution & Consent] ${attributionNote}`]
    .filter(Boolean)
    .join("\n\n");

  const campaignLabel =
    payload.campaign ||
    mergedAttribution.campaign_key ||
    mergedAttribution.utm_campaign ||
    undefined;

  const backendUrl = `${getBackendBaseUrl()}/api/v1/public/leads`;

  try {
    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": clientIp,
      },
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        phone: payload.phone || undefined,
        companyName: payload.companyName || undefined,
        website: payload.website || undefined,
        serviceInterest: payload.serviceInterest || "Custom Software Development",
        industry: payload.industry || undefined,
        budget: payload.budgetRange || undefined,
        timeline: payload.timeline || undefined,
        demoProject: payload.demoProject || undefined,
        referralCode: payload.referralCode || undefined,
        message: payload.message || undefined,
        notes: combinedNotes,
        source: payload.source || "WEBSITE_FORM",
        campaign: campaignLabel,
        landingPage: mergedAttribution.landingPage || undefined,
        privacyPolicyAcknowledged: true,
        marketingOptIn: payload.marketingOptIn,
      }),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });

    let body: Record<string, unknown> | null = null;
    try {
      body = (await response.json()) as Record<string, unknown>;
    } catch {
      body = null;
    }

    if (response.ok && body && (body.leadCode || body.reference)) {
      const reference = String(body.leadCode || body.reference);
      return {
        ok: true,
        status: 201,
        reference,
        message:
          typeof body.message === "string" && body.message.trim()
            ? body.message
            : "Your inquiry has been received. Our team will reach out within 24 hours.",
      };
    }

    if (response.status === 429) {
      return {
        ok: false,
        status: 429,
        message: "Too many inquiry attempts. Please wait a few minutes and try again.",
      };
    }

    if (response.status >= 400 && response.status < 500) {
      const errObj = body?.error as Record<string, unknown> | undefined;
      const errMsg =
        (typeof errObj?.message === "string" && errObj.message) ||
        (typeof body?.message === "string" && body.message) ||
        "Please check your details and try again.";
      return {
        ok: false,
        status: 400,
        message: errMsg,
      };
    }

    return {
      ok: false,
      status: 500,
      message: "We could not save your request right now. Please try again or contact us on WhatsApp.",
    };
  } catch {
    return {
      ok: false,
      status: 500,
      message: "Unable to reach the inquiry service right now. Please retry shortly.",
    };
  }
}

export function createLeadPostHandler(deps?: LeadRouteDeps) {
  const persistLead = deps?.persistLead || persistLeadToBackend;
  const checkLimit = deps?.rateLimiter || ((key: string) => checkLeadRateLimit(key));

  return async function handleLeadPost(request: Request | NextRequest): Promise<NextResponse> {
    const clientIp = resolveClientIp(request.headers);
    const rateCheck = checkLimit(`lead_post:${clientIp}`);
    if (rateCheck.limited) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "RATE_LIMIT_EXCEEDED",
            message: "Too many inquiry attempts. Please try again later.",
          },
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateCheck.retryAfterSeconds),
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const declaredBytes = parseInt(contentLengthHeader, 10);
      if (!Number.isNaN(declaredBytes) && declaredBytes > LEAD_MAX_BODY_BYTES) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              code: "PAYLOAD_TOO_LARGE",
              message: "Request payload exceeds the 16 KB limit.",
            },
          },
          { status: 400, headers: { "Cache-Control": "no-store" } }
        );
      }
    }

    let rawText = "";
    try {
      rawText = await request.text();
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "INVALID_REQUEST",
            message: "Unable to read request body.",
          },
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (new TextEncoder().encode(rawText).byteLength > LEAD_MAX_BODY_BYTES) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "PAYLOAD_TOO_LARGE",
            message: "Request payload exceeds the 16 KB limit.",
          },
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    let rawBody: Record<string, unknown>;
    try {
      const parsed = rawText ? JSON.parse(rawText) : null;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Expected JSON object");
      }
      rawBody = parsed as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "INVALID_JSON",
            message: "Please submit a valid JSON inquiry.",
          },
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (isHoneypotTriggered(rawBody)) {
      return NextResponse.json(
        {
          success: true,
          filtered: true,
          reference: "LD-FILTERED",
          message: "Request processed.",
        },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    const validated = validateLeadPayload(rawBody);
    if (!validated.success || !validated.data) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: validated.message || "Please check the highlighted fields.",
            fields: validated.fieldErrors,
          },
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const persisted = await persistLead({
      payload: validated.data,
      clientIp,
    });

    if (!persisted.ok || !persisted.reference) {
      if (persisted.status === 429) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              code: "RATE_LIMIT_EXCEEDED",
              message: persisted.message || "Too many inquiry attempts. Please try again shortly.",
            },
          },
          { status: 429, headers: { "Cache-Control": "no-store" } }
        );
      }

      if (persisted.status >= 400 && persisted.status < 500) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              code: "VALIDATION_ERROR",
              message: persisted.message || "Invalid inquiry details.",
            },
          },
          { status: 400, headers: { "Cache-Control": "no-store" } }
        );
      }

      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "PERSISTENCE_FAILED",
            message:
              persisted.message ||
              "We could not record your inquiry right now. Please retry shortly.",
          },
        },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      {
        success: true,
        reference: persisted.reference,
        leadCode: persisted.reference,
        message:
          persisted.message ||
          "Your inquiry has been received. Our team will contact you within 24 hours.",
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  };
}

export const POST = createLeadPostHandler();
