import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { env } from "../env";
import { getBackendBaseUrl } from "../api-url";
import { SESSION_CONFIG } from "../../config/app";

export interface VerifiedSessionPayload {
  userId: string;
  role: string;
  mustChangePassword?: boolean;
  userName?: string;
  userEmail?: string;
  userStatus?: string;
}

export type SessionVerifyResult =
  | { status: "valid"; payload: VerifiedSessionPayload }
  | { status: "invalid" }
  | { status: "transient_error" };

export function getSessionSecretKey(): Uint8Array | null {
  const configured = process.env.SESSION_SECRET?.trim() || "";
  if (configured.length >= SESSION_CONFIG.MIN_SECRET_LENGTH) {
    return new TextEncoder().encode(configured);
  }
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  const devSecret =
    env.SESSION_SECRET && env.SESSION_SECRET.length >= SESSION_CONFIG.MIN_SECRET_LENGTH
      ? env.SESSION_SECRET
      : "development_session_secret_at_least_32_chars_long_placeholder";
  return new TextEncoder().encode(devSecret);
}

/**
 * Verifies `axivon_session` locally with HMAC-SHA256 when `SESSION_SECRET` is configured,
 * and falls back to the authoritative backend `/api/v1/auth/session` endpoint if missing/mismatched.
 * Distinguishes explicit 401/403 invalidation from transient network/5xx/timeout errors so
 * temporary backend blips never wipe a user's valid session cookie.
 */
export async function verifySessionTokenDetailed(
  sessionCookie: string,
  authoritative = false,
): Promise<SessionVerifyResult> {
  const key = getSessionSecretKey();
  if (key && !authoritative) {
    try {
      const { payload } = await jwtVerify(sessionCookie, key, {
        algorithms: ["HS256"],
      });
      if (payload?.userId) {
        return {
          status: "valid",
          payload: {
            userId: String(payload.userId),
            role: String(payload.role || "EMPLOYEE"),
            mustChangePassword: Boolean(payload.mustChangePassword),
          },
        };
      }
    } catch {
      // Fall through to backend verification in case frontend/backend SESSION_SECRET drifted
    }
  }

  try {
    const backendUrl = getBackendBaseUrl();
    const signal =
      typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
        ? AbortSignal.timeout(8_000)
        : undefined;
    const res = await fetch(`${backendUrl}/api/v1/auth/session`, {
      method: "GET",
      headers: {
        Cookie: `${SESSION_CONFIG.COOKIE_NAME}=${sessionCookie}`,
        Authorization: `Bearer ${sessionCookie}`,
        Accept: "application/json",
      },
      cache: "no-store",
      ...(signal ? { signal } : {}),
    });

    if (res.status === 401 || res.status === 403) {
      return { status: "invalid" };
    }
    if (!res.ok) {
      return { status: "transient_error" };
    }

    const data = (await res.json()) as {
      authenticated?: boolean;
      mustChangePassword?: boolean;
      user?: {
        id?: string;
        name?: string;
        email?: string;
        role?: string;
        status?: string;
        mustChangePassword?: boolean;
      };
    };

    if (!data?.authenticated || !data?.user?.id) {
      return { status: "invalid" };
    }

    return {
      status: "valid",
      payload: {
        userId: String(data.user.id),
        role: String(data.user.role || "EMPLOYEE"),
        mustChangePassword: Boolean(
          data.mustChangePassword || data.user.mustChangePassword,
        ),
        userName: data.user.name,
        userEmail: data.user.email,
        userStatus: data.user.status,
      },
    };
  } catch {
    return { status: "transient_error" };
  }
}

export async function verifySessionToken(
  sessionCookie: string,
  authoritative = false,
): Promise<VerifiedSessionPayload | null> {
  const result = await verifySessionTokenDetailed(sessionCookie, authoritative);
  return result.status === "valid" ? result.payload : null;
}

export function clearSessionCookie(res: NextResponse, req: NextRequest): void {
  res.cookies.delete(SESSION_CONFIG.COOKIE_NAME);
  if (process.env.NODE_ENV === "production") {
    const host = (req.nextUrl?.hostname || "").toLowerCase();
    if (host.endsWith("axivontech.in")) {
      res.cookies.set(SESSION_CONFIG.COOKIE_NAME, "", {
        path: "/",
        domain: SESSION_CONFIG.PROD_COOKIE_DOMAIN,
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        maxAge: 0,
      });
    }
  }
}
