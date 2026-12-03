import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { env } from "./lib/env";
import { getBackendBaseUrl } from "./lib/api-url";
import {
  normalizeRole,
  canAccessPartnerPortal,
  resolveRoleDashboardUrl,
} from "./lib/auth/roles";
import { isAllowedAppRoute } from "./features/app-mode/routing";

interface VerifiedSessionPayload {
  userId: string;
  role: string;
  mustChangePassword?: boolean;
}

function getSessionSecretKey(): Uint8Array | null {
  const configured = process.env.SESSION_SECRET?.trim() || "";
  if (configured.length >= 32) {
    return new TextEncoder().encode(configured);
  }
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  const devSecret =
    env.SESSION_SECRET && env.SESSION_SECRET.length >= 32
      ? env.SESSION_SECRET
      : "development_session_secret_at_least_32_chars_long_placeholder";
  return new TextEncoder().encode(devSecret);
}

async function verifySessionToken(
  sessionCookie: string
): Promise<VerifiedSessionPayload | null> {
  const key = getSessionSecretKey();
  if (key) {
    try {
      const { payload } = await jwtVerify(sessionCookie, key, {
        algorithms: ["HS256"],
      });
      if (payload?.userId) {
        return {
          userId: String(payload.userId),
          role: String(payload.role || "EMPLOYEE"),
          mustChangePassword: Boolean(payload.mustChangePassword),
        };
      }
    } catch {
      // Fall through to backend verification in case frontend/backend SESSION_SECRET drifted
    }
  }

  try {
    const backendUrl = getBackendBaseUrl();
    const res = await fetch(`${backendUrl}/api/v1/auth/session`, {
      method: "GET",
      headers: {
        Cookie: `axivon_session=${sessionCookie}`,
        Authorization: `Bearer ${sessionCookie}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return null;
    }

    const data = (await res.json()) as {
      authenticated?: boolean;
      mustChangePassword?: boolean;
      user?: {
        id?: string;
        role?: string;
        mustChangePassword?: boolean;
      };
    };

    if (!data?.authenticated || !data?.user?.id) {
      return null;
    }

    return {
      userId: String(data.user.id),
      role: String(data.user.role || "EMPLOYEE"),
      mustChangePassword: Boolean(
        data.mustChangePassword || data.user.mustChangePassword
      ),
    };
  } catch {
    return null;
  }
}

const SCANNER_DOTFILE_RE =
  /(?:^|\/)\.(?!well-known(?:\/|$))(?:env|git|hg|svn|htaccess|htpasswd|ds_store|aws|ssh|docker|vscode|idea)(?:$|\/|\.)/i;
const SCANNER_PATH_RE =
  /^\/(?:wp-admin|wp-login|wp-content|wp-includes|xmlrpc\.php|phpmyadmin|pma|adminer|cgi-bin|vendor)(?:$|\/)/i;
const SCANNER_EXT_RE =
  /\.(?:php|asp|aspx|jsp|cgi|sql|bak|old|orig|swp|ini|log|yml|yaml|toml)$/i;

function isScannerOrBlockedPath(pathname: string): boolean {
  return (
    SCANNER_DOTFILE_RE.test(pathname) ||
    SCANNER_PATH_RE.test(pathname) ||
    SCANNER_EXT_RE.test(pathname)
  );
}

function clearSessionCookie(res: NextResponse, req: NextRequest) {
  res.cookies.delete("axivon_session");
  if (process.env.NODE_ENV === "production") {
    const host = (req.nextUrl?.hostname || "").toLowerCase();
    if (host.endsWith("axivontech.in")) {
      res.cookies.set("axivon_session", "", {
        path: "/",
        domain: ".axivontech.in",
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        maxAge: 0,
      });
    }
  }
}

export async function middleware(req: any) {
  const pathname = req.nextUrl.pathname;

  // Fast-reject vulnerability scanners (/.env, /www/.env, /wp-admin, *.php, etc.)
  // before running any headers/auth/SSR logic so Cloudflare Worker CPU stays near 0ms.
  if (isScannerOrBlockedPath(pathname)) {
    return new NextResponse(null, {
      status: 404,
      headers: {
        "Cache-Control": "public, max-age=86400",
        "X-Robots-Tag": "noindex",
      },
    });
  }

  // Fast-path public/auth/app API routes without allocating header clones or running JWT checks.
  if (
    pathname.startsWith("/api/v1/public/") ||
    pathname.startsWith("/api/v1/auth/") ||
    pathname.startsWith("/api/v1/app/") ||
    pathname.startsWith("/api/chat/")
  ) {
    return NextResponse.next();
  }

  // ─── Legacy Founder & Co-Founder Portal Route Redirects ───────────────────
  if (
    pathname === "/founder" ||
    pathname.startsWith("/founder/") ||
    pathname === "/cofounder" ||
    pathname.startsWith("/cofounder/") ||
    pathname === "/co-founder" ||
    pathname.startsWith("/co-founder/")
  ) {
    const cleanRemainder = pathname
      .replace(/^\/(founder|cofounder|co-founder)/, "")
      .replace(/^\/+/, "");
    const targetUrl = cleanRemainder ? `/executive/${cleanRemainder}` : "/executive/dashboard";
    return NextResponse.redirect(new URL(targetUrl, req.url));
  }

  // Protect /employee and /api/v1/employee routes
  const isEmployeeRoute = pathname.startsWith("/employee");
  const isEmployeeApiRoute = pathname.startsWith("/api/v1/employee");
  
  // Protect /admin routes
  const isAdminRoute = pathname.startsWith("/admin");
  const isAdminApiRoute = pathname.startsWith("/api/v1/admin") || pathname.startsWith("/api/admin");

  // Protect /executive routes (Phase 4)
  const isExecutiveRoute = pathname.startsWith("/executive");
  const isExecutiveApiRoute = pathname.startsWith("/api/v1/executive");

  // Protect /manager routes (Department Manager Portal)
  const isManagerRoute = pathname.startsWith("/manager");
  const isManagerApiRoute = pathname.startsWith("/api/v1/manager");

  // Protect /broker routes
  const isBrokerRoute = pathname.startsWith("/broker");
  const isBrokerApiRoute = pathname.startsWith("/api/v1/broker");

  // Protect /partner-portal routes (Phase 4 Business Partner Portal, except public apply)
  const isPartnerPortalRoute = pathname.startsWith("/partner-portal") && !pathname.startsWith("/partner-portal/apply");
  const isPartnerPortalApiRoute = pathname.startsWith("/api/partner-portal") && !pathname.startsWith("/api/partner-portal/apply");

  // Protect /client routes (except unauthenticated activation flow)
  const isClientRoute = pathname.startsWith("/client") && !pathname.startsWith("/client/activate");
  const isClientApiRoute = pathname.startsWith("/api/v1/client") && !pathname.startsWith("/api/v1/client/auth/activate");

  // Protect /crm routes
  const isCrmRoute = pathname.startsWith("/crm");
  const isCrmApiRoute = pathname.startsWith("/api/v1/crm");

  // Protect /analytics API routes
  const isAnalyticsApiRoute = pathname.startsWith("/api/v1/analytics");

  // Protect /api/v1/jobs route
  const isJobsApiRoute = pathname.startsWith("/api/v1/jobs");

  // Change password route
  const isChangePasswordRoute = pathname === "/auth/change-password";

  // General authenticated APIs (applicable to all authenticated roles)
  const isGeneralAuthApiRoute =
    pathname.startsWith("/api/v1/me") ||
    pathname.startsWith("/api/v1/notifications") ||
    pathname.startsWith("/api/v1/reminders") ||
    pathname.startsWith("/api/v1/documents") ||
    pathname.startsWith("/api/v1/activity") ||
    pathname.startsWith("/api/v1/preferences") ||
    pathname.startsWith("/api/v1/automations") ||
    pathname.startsWith("/api/v1/announcements") ||
    pathname.startsWith("/api/v1/portal-ai") ||
    pathname.startsWith("/api/v1/project-library") ||
    pathname.startsWith("/api/v1/search");

  // Protect unified /project-library route
  const isProjectLibraryRoute =
    pathname === "/project-library" || pathname.startsWith("/project-library/");

  const isProtectedApiRoute =
    isJobsApiRoute ||
    isEmployeeApiRoute ||
    isAdminApiRoute ||
    isExecutiveApiRoute ||
    isManagerApiRoute ||
    isBrokerApiRoute ||
    isPartnerPortalApiRoute ||
    isClientApiRoute ||
    isCrmApiRoute ||
    isAnalyticsApiRoute ||
    isGeneralAuthApiRoute;

  const isProtectedRoute =
    isEmployeeRoute ||
    isAdminRoute ||
    isExecutiveRoute ||
    isManagerRoute ||
    isBrokerRoute ||
    isPartnerPortalRoute ||
    isClientRoute ||
    isCrmRoute ||
    isProjectLibraryRoute ||
    isChangePasswordRoute;

  // IMPORTANT: Prevent header spoofing on public routes
  // Next.js passes client headers through. We must strictly control x-user-id.
  const requestHeaders = new Headers(req.headers);
  requestHeaders.delete("x-user-id");
  requestHeaders.delete("x-user-role");
  requestHeaders.delete("x-app-mode");
  requestHeaders.delete("x-axivon-app");
  requestHeaders.delete("x-axivon-app-version");
  requestHeaders.delete("x-is-app-or-portal");
  requestHeaders.delete("x-axivon-pathname");

  // Track canonical pathname for downstream layout rendering
  requestHeaders.set("x-axivon-pathname", pathname);
  if (isProtectedRoute || pathname === "/app" || pathname.startsWith("/app/")) {
    requestHeaders.set("x-is-app-or-portal", "1");
  }

  // ─── Mobile App Mode Header & Route Handling ───
  const isMasterAppEnabled = process.env.APP_MODE_ENABLED === "true" || process.env.NODE_ENV !== "production";
  let isAppRequest = false;
  let appVersion: string | null = null;

  const userAgent = req.headers.get("user-agent") || "";
  if (userAgent.includes("AxivonApp")) {
    isAppRequest = true;
    const match = userAgent.match(/AxivonApp\/([0-9.]+)/i);
    appVersion = match ? match[1] : null;
  } else if (pathname === "/app" || pathname.startsWith("/app/")) {
    isAppRequest = true;
    appVersion = "1.0.0";
  } else if (process.env.NODE_ENV !== "production") {
    const url = req.nextUrl;
    if (url.searchParams.get("app") === "1" || req.cookies.get("axivon_app_dev")?.value === "1") {
      isAppRequest = true;
      appVersion = "dev";
    }
  }

  if (isAppRequest) {
    requestHeaders.set("x-axivon-app", "1");
    requestHeaders.set("x-app-mode", "true");
    requestHeaders.set("x-is-app-or-portal", "1");
    if (appVersion) {
      requestHeaders.set("x-axivon-app-version", appVersion);
    }

    // Inside mobile app: redirect /login directly to dedicated /app/login
    if (pathname === "/login") {
      const search = req.nextUrl.search;
      return NextResponse.redirect(new URL(`/app/login${search}`, req.url));
    }

    // App-Mode Routing Policy: Public marketing routes redirect out of public view
    if (!isAllowedAppRoute(pathname)) {
      const sessionCookie = req.cookies.get("axivon_session")?.value;
      if (!sessionCookie) {
        return NextResponse.redirect(new URL("/app/login", req.url));
      }

      const payload = await verifySessionToken(sessionCookie);
      if (!payload) {
        const res = NextResponse.redirect(new URL("/app/login", req.url));
        clearSessionCookie(res, req);
        return res;
      }
      const role = normalizeRole(payload.role);
      const targetUrl = payload.mustChangePassword
        ? "/auth/change-password"
        : resolveRoleDashboardUrl(role);
      return NextResponse.redirect(new URL(targetUrl, req.url));
    }
  }

  // Auto-restore session on /login or /app/login if already authenticated (unless explicit logout query param)
  if (pathname === "/login" || pathname === "/app/login") {
    const hasLogoutParam =
      req.nextUrl.searchParams.get("logged_out") === "1" ||
      req.nextUrl.searchParams.get("logout") === "true" ||
      req.nextUrl.searchParams.get("expired") === "1" ||
      req.nextUrl.searchParams.get("session_expired") === "true" ||
      req.nextUrl.searchParams.get("error") === "account_suspended";

    if (!hasLogoutParam) {
      const sessionCookie = req.cookies.get("axivon_session")?.value;
      if (sessionCookie) {
        const payload = await verifySessionToken(sessionCookie);
        if (!payload) {
          const res = NextResponse.next({ request: { headers: requestHeaders } });
          clearSessionCookie(res, req);
          return res;
        }
        const role = normalizeRole(payload.role);
        const targetUrl = payload.mustChangePassword
          ? "/auth/change-password"
          : resolveRoleDashboardUrl(role);
        return NextResponse.redirect(new URL(targetUrl, req.url));
      }
    }
  }

  if (isProtectedRoute || isProtectedApiRoute) {
    const sessionCookie = req.cookies.get("axivon_session")?.value;

    if (!sessionCookie) {
      if (isProtectedApiRoute) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/login", req.url));
    }

    try {
      const payload = await verifySessionToken(sessionCookie);
      if (!payload) {
        throw new Error("Invalid or expired session");
      }

      // Role based checks with canonical role normalization
      const role = normalizeRole(payload.role);
      const mustChangePassword = !!payload.mustChangePassword;

      // ── Forced First-Login Password Change Gate ──
      if (mustChangePassword) {
        const isAllowedPasswordChangeApi = pathname === "/api/v1/auth/change-password";
        const isLogout = pathname === "/api/v1/auth/logout" || pathname === "/logout";

        if (!isChangePasswordRoute && !isAllowedPasswordChangeApi && !isLogout) {
          if (isProtectedApiRoute) {
            return NextResponse.json(
              {
                error: "PASSWORD_CHANGE_REQUIRED",
                message: "Password change required before accessing platform features.",
                mustChangePassword: true,
              },
              { status: 403 }
            );
          }
          return NextResponse.redirect(new URL("/auth/change-password", req.url));
        }
      } else if (isChangePasswordRoute) {
        // If password is already changed, send user to their dashboard
        return NextResponse.redirect(new URL(resolveRoleDashboardUrl(role), req.url));
      }

      const getRoleRedirectUrl = (userRole: string) => {
        const target = resolveRoleDashboardUrl(userRole);
        if (target === pathname || pathname.startsWith(target)) {
          return new URL("/login", req.url);
        }
        return new URL(target, req.url);
      };

      if ((isAdminRoute || isAdminApiRoute || isAnalyticsApiRoute) && role !== "ADMIN" && role !== "FOUNDER" && role !== "CO_FOUNDER") {
        if (isAdminApiRoute || isAnalyticsApiRoute) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        return NextResponse.redirect(getRoleRedirectUrl(role));
      }

      if ((isExecutiveRoute || isExecutiveApiRoute) && role !== "FOUNDER" && role !== "CO_FOUNDER" && role !== "ADMIN") {
        if (isExecutiveApiRoute) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        return NextResponse.redirect(getRoleRedirectUrl(role));
      }

      const allowedManagerRoles = ["DEPARTMENT_MANAGER", "MANAGER", "ADMIN", "FOUNDER", "CO_FOUNDER"];
      if ((isManagerRoute || isManagerApiRoute) && !allowedManagerRoles.includes(role)) {
        if (isManagerApiRoute) {
          return NextResponse.json({ error: "Forbidden: Department manager access required." }, { status: 403 });
        }
        return NextResponse.redirect(getRoleRedirectUrl(role));
      }

      if (isJobsApiRoute && role !== "ADMIN" && role !== "FOUNDER" && role !== "CO_FOUNDER") {
        return NextResponse.json({ error: "Forbidden: Administrative access required." }, { status: 403 });
      }

      const allowedEmployeeRoles = [
        "EMPLOYEE",
        "DEVELOPER",
        "LEAD_DEVELOPER",
        "HR",
        "FINANCE",
        "DEPARTMENT_MANAGER",
        "MANAGER",
        "EXECUTIVE",
        "ADMIN",
        "FOUNDER",
        "CO_FOUNDER",
        "USER",
      ];
      if ((isEmployeeRoute || isEmployeeApiRoute) && !allowedEmployeeRoles.includes(role)) {
        if (isEmployeeApiRoute) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        return NextResponse.redirect(getRoleRedirectUrl(role));
      }

      if ((isBrokerRoute || isBrokerApiRoute || isPartnerPortalRoute || isPartnerPortalApiRoute) && !canAccessPartnerPortal(role)) {
        if (isBrokerApiRoute || isPartnerPortalApiRoute) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        return NextResponse.redirect(getRoleRedirectUrl(role));
      }

      if ((isClientRoute || isClientApiRoute) && role !== "CLIENT" && role !== "ADMIN" && role !== "FOUNDER" && role !== "CO_FOUNDER") {
        if (isClientApiRoute) {
           return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        return NextResponse.redirect(getRoleRedirectUrl(role));
      }

      // Add user info to headers for downstream consumption securely (always canonical role)
      requestHeaders.set("x-user-id", payload.userId as string);
      requestHeaders.set("x-user-role", role);

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    } catch (error) {
      // Invalid token
      const response = isProtectedApiRoute
        ? NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        : NextResponse.redirect(new URL("/login", req.url));

      clearSessionCookie(response, req);
      return response;
    }
  }

  // Allow public routes, but with the spoofed headers stripped
  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    /*
     * 1. Match all API routes unconditionally so they can NEVER be bypassed
     *    by appending static file extensions (e.g. .js, .png, .css)
     */
    "/api/:path*",

    /*
     * 2. Match all other request paths except:
     * - _next/static (static chunks, css, media)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt, manifest.webmanifest
     * - static asset files (svg, png, jpg, jpeg, gif, webp, ico, apk, woff, woff2)
     */
    "/((?!api/|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|assets/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|apk|css|js|woff|woff2)$).*)",
  ],
};
