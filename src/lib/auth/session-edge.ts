import { NextResponse, type NextRequest } from "next/server";
import { getBackendBaseUrl } from "../api-url";
import { SESSION_CONFIG } from "../../config/app";

export interface VerifiedSessionPayload {
  userId: string;
  role: string;
  mustChangePassword?: boolean;
  profileComplete?: boolean;
  onboardingState?: string | null;
  userName?: string;
  userEmail?: string;
  userStatus?: string;
}

export type SessionVerifyResult =
  | { status: "valid"; payload: VerifiedSessionPayload }
  | { status: "invalid" }
  | { status: "transient_error" };

export async function verifySessionTokenDetailed(sessionCookie: string): Promise<SessionVerifyResult> {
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
      profileComplete?: boolean;
      onboardingState?: string | null;
      user?: {
        id?: string;
        name?: string;
        email?: string;
        role?: string;
        status?: string;
        mustChangePassword?: boolean;
        profileComplete?: boolean;
        onboardingState?: string | null;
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
        profileComplete:
          typeof data.profileComplete === "boolean"
            ? data.profileComplete
            : data.user.profileComplete,
        onboardingState:
          data.onboardingState ?? data.user.onboardingState ?? null,
        userName: data.user.name,
        userEmail: data.user.email,
        userStatus: data.user.status,
      },
    };
  } catch {
    return { status: "transient_error" };
  }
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
