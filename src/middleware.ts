import { NextResponse, type NextRequest } from "next/server";
import {
  verifySessionTokenDetailed,
  clearSessionCookie,
} from "./lib/auth/session-edge";
import {
  normalizeRole,
  canAccessPartnerPortal,
  resolveRoleDashboardUrl,
} from "./lib/auth/roles";
import {
  canRoleAccessHostScope,
  resolvePortalOriginForRole,
  getPortalHostScope,
  isS1ProfilePending,
  resolveOnboardingLandingPath,
  resolvePortalTargetUrl,
} from "./lib/portal-routing";
import { CANONICAL_ORIGIN, shouldRedirectToCanonicalHost } from "./lib/seo/canonical";
import { isFilteredPortfolioQuery } from "./lib/portfolio/classification";
import { isAllowedAppRoute } from "./features/app-mode/routing";

const INTERN_SHORT_SECTIONS = new Set([
  "/dashboard",
  "/portfolio",
  "/tasks",
  "/online-presence",
  "/project-documents",
  "/badges",
  "/launchpad",
  "/gold",
  "/certificate",
  "/offer-letter",
  "/attendance",
  "/work-reports",
  "/profile",
]);

const EMPLOYEE_SHORT_SECTIONS = new Set([
  "/dashboard",
  "/onboarding",
  "/profile",
  "/attendance",
  "/leave",
  "/tasks",
  "/work-reports",
  "/projects",
  "/project-library",
  "/calendar",
  "/announcements",
  "/certificates",
  "/chat",
  "/documents",
  "/notifications",
  "/settings",
  "/support",
]);

function isSharedAuthPath(pathname: string): boolean {
  return (
    pathname === "/login" || pathname === "/app/login" ||
    pathname === "/logout" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/verify-email-change" ||
    pathname === "/auth/change-password"
  );
}

function isForeignPortalPath(pathname: string, ownPrefix: "/intern" | "/employee"): boolean {
  const prefixes = [
    "/intern",
    "/employee",
    "/admin",
    "/executive",
    "/manager",
    "/broker",
    "/partner-portal",
    "/business-partner",
    "/client",
    "/crm",
    "/app",
  ];
  return prefixes.some(
    (p) => p !== ownPrefix && (pathname === p || pathname.startsWith(`${p}/`))
  );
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

function sessionUnavailable() {
  return new NextResponse("Session service is temporarily unavailable. Please retry.", {
    status: 503, headers: { "Cache-Control": "private, no-store", "Retry-After": "5" },
  });
}

async function verifyRequestSession(req: NextRequest) {
  // Raw cookies preserve both the old host-only cookie and the shared domain cookie.
  const values = (req.headers.get("cookie") || "").split(";")
    .map((cookie) => cookie.trim()).filter((cookie) => cookie.startsWith("axivon_session="))
    .map((cookie) => cookie.slice("axivon_session=".length)).filter(Boolean);
  for (const value of new Set(values)) {
    const result = await verifySessionTokenDetailed(value);
    if (result.status !== "invalid") return result;
  }
  return { status: "invalid" } as const;
}

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  const reqHost = (req.headers.get("host") || req.nextUrl.hostname || "")
    .split(":")[0]
    .trim()
    .toLowerCase();

  // Consolidate alternate www host directly onto https://axivontech.in (preserving UTM params)
  if (shouldRedirectToCanonicalHost(reqHost)) {
    return NextResponse.redirect(
      new URL(`${pathname}${req.nextUrl.search}`, CANONICAL_ORIGIN),
      { status: 301 }
    );
  }

  const portalScope = getPortalHostScope(reqHost);

  // Fast-reject vulnerability scanners before host routing
  let decoded = pathname;
  try { decoded = decodeURIComponent(pathname); } catch { return new NextResponse(null, { status: 400 }); }
  if (/^\/uploads\/(?:test-)?contracts(?:\/|$)/i.test(decoded)) {
    return new NextResponse(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
  }
  if (isScannerOrBlockedPath(pathname)) {
    return new NextResponse(null, {
      status: 404,
      headers: {
        "Cache-Control": "public, max-age=86400",
        "X-Robots-Tag": "noindex",
      },
    });
  }

  // Host-level portal scoping for dedicated subdomains (intern.axivontech.in / employee.axivontech.in)
  if (portalScope === "INTERN_PORTAL" && !pathname.startsWith("/api/")) {
    if (pathname === "/" || pathname === "/intern") {
      return NextResponse.redirect(new URL("/intern/dashboard", req.url));
    }
    if (pathname === "/onboarding") {
      return NextResponse.redirect(new URL("/intern/profile", req.url));
    }
    if (INTERN_SHORT_SECTIONS.has(pathname) || pathname.startsWith("/tasks/")) {
      return NextResponse.redirect(new URL(`/intern${pathname}`, req.url));
    }
    const isInternScoped =
      pathname.startsWith("/intern/") ||
      isSharedAuthPath(pathname) ||
      isForeignPortalPath(pathname, "/intern");
    if (!isInternScoped) {
      return NextResponse.redirect(
        `https://axivontech.in${pathname}${req.nextUrl.search}`
      );
    }
  }

  if (portalScope === "EMPLOYEE_PORTAL" && !pathname.startsWith("/api/")) {
    if (pathname === "/" || pathname === "/employee") {
      return NextResponse.redirect(new URL("/employee/dashboard", req.url));
    }
    if (EMPLOYEE_SHORT_SECTIONS.has(pathname)) {
      return NextResponse.redirect(new URL(`/employee${pathname}`, req.url));
    }
    const isEmployeeScoped =
      pathname.startsWith("/employee/") ||
      isSharedAuthPath(pathname) ||
      isForeignPortalPath(pathname, "/employee");
    if (!isEmployeeScoped) {
      return NextResponse.redirect(
        `https://axivontech.in${pathname}${req.nextUrl.search}`
      );
    }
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
  const isBrokerRoute = pathname === "/broker" || pathname.startsWith("/broker/");
  const isBrokerApiRoute = pathname.startsWith("/api/v1/broker");

  // Protect /partner-portal and /business-partner/dashboard routes (keep public landing/apply/policy/activate open)
  const isPartnerPortalRoute = pathname.startsWith("/partner-portal") && !pathname.startsWith("/partner-portal/apply");
  const isBusinessPartnerRoute = pathname.startsWith("/business-partner/dashboard");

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

  // Protect generic /dashboard redirect route
  const isGenericDashboardRoute = pathname === "/dashboard";

  const isProtectedApiRoute =
    isJobsApiRoute ||
    isEmployeeApiRoute ||
    isAdminApiRoute ||
    isExecutiveApiRoute ||
    isManagerApiRoute ||
    isBrokerApiRoute ||
    isClientApiRoute ||
    isCrmApiRoute ||
    isAnalyticsApiRoute ||
    isGeneralAuthApiRoute;

  const isInternRoute = pathname === '/intern' || pathname.startsWith('/intern/');
  const isProtectedRoute =
    isInternRoute ||
    isEmployeeRoute ||
    isAdminRoute ||
    isExecutiveRoute ||
    isManagerRoute ||
    isBrokerRoute ||
    isPartnerPortalRoute ||
    isBusinessPartnerRoute ||
    isClientRoute ||
    isCrmRoute ||
    isProjectLibraryRoute ||
    isGenericDashboardRoute ||
    isChangePasswordRoute;

  // IMPORTANT: Prevent header spoofing on public routes
  // Next.js passes client headers through. We must strictly control x-user-id.
  const requestHeaders = new Headers(req.headers);
  requestHeaders.delete("x-user-id");
  requestHeaders.delete("x-user-role");
  requestHeaders.delete("x-user-name");
  requestHeaders.delete("x-user-email");
  requestHeaders.delete("x-app-mode");
  requestHeaders.delete("x-axivon-app");
  requestHeaders.delete("x-axivon-app-version");
  requestHeaders.delete("x-is-app-or-portal");
  requestHeaders.delete("x-axivon-pathname");

  // Track canonical pathname for downstream layout rendering
  requestHeaders.set("x-axivon-pathname", pathname);
  const isNoIndexRoute =
    isProtectedRoute ||
    portalScope === "INTERN_PORTAL" ||
    portalScope === "EMPLOYEE_PORTAL" ||
    pathname === "/login" ||
    pathname === "/logout" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/verify-email-change" ||
    pathname === "/account-inactive" ||
    pathname === "/preview-palettes" ||
    pathname === "/preferences" ||
    pathname.startsWith("/preferences/") ||
    pathname === "/reminders" ||
    pathname.startsWith("/reminders/") ||
    pathname === "/app" ||
    pathname.startsWith("/app/") ||
    pathname === "/auth" ||
    pathname.startsWith("/auth/") ||
    pathname === "/partner-portal" ||
    pathname.startsWith("/partner-portal/") ||
    pathname === "/business-partner/apply" ||
    pathname.startsWith("/business-partner/apply/") ||
    pathname === "/business-partner/activate" ||
    pathname.startsWith("/business-partner/activate/") ||
    pathname === "/client/activate" ||
    pathname.startsWith("/client/activate/") ||
    pathname.startsWith("/pay/") ||
    pathname.startsWith("/contracts/") ||
    pathname.startsWith("/lead/") ||
    pathname.startsWith("/project/start/") ||
    pathname.startsWith("/portfolio/intern/");

  if (isNoIndexRoute) {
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

      const result = await verifyRequestSession(req);
      if (result.status === "transient_error") return sessionUnavailable();
      if (result.status === "invalid") {
        const res = NextResponse.redirect(new URL("/app/login", req.url));
        clearSessionCookie(res, req);
        return res;
      }
      const payload = result.payload;
      const role = normalizeRole(payload.role);
      return NextResponse.redirect(resolvePortalTargetUrl(role, req.url, payload));
    }
  }

  // Auto-restore session on /login or /app/login if already authenticated (unless explicit logout query param)
  if (pathname === "/login" || pathname === "/app/login") {
    const hasLogoutParam =
      req.nextUrl.searchParams.get("logged_out") === "1" ||
      ["true", "1"].includes(req.nextUrl.searchParams.get("logout") || "") ||
      req.nextUrl.searchParams.get("expired") === "1" ||
      ["true", "1"].includes(req.nextUrl.searchParams.get("session_expired") || "") ||
      req.nextUrl.searchParams.get("session_missing") === "1" ||
      req.nextUrl.searchParams.get("error") === "account_suspended";

    if (!hasLogoutParam) {
      const sessionCookie = req.cookies.get("axivon_session")?.value;
      if (sessionCookie) {
        const result = await verifyRequestSession(req);
        if (result.status === "invalid") {
          const res = NextResponse.next({ request: { headers: requestHeaders } });
          clearSessionCookie(res, req);
          return res;
        }
        if (result.status === "transient_error") {
          // Do not wipe cookie on temporary backend timeout/5xx
          return NextResponse.next({ request: { headers: requestHeaders } });
        }
        const payload = result.payload;
        const role = normalizeRole(payload.role);
        return NextResponse.redirect(resolvePortalTargetUrl(role, req.url, payload));
      }
    }
  }

  if (isProtectedRoute || isProtectedApiRoute) {
    const sessionCookie = req.cookies.get("axivon_session")?.value;

    if (!sessionCookie) {
      if (isProtectedApiRoute) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/login?session_missing=1", req.url));
    }

    try {
      const result = await verifyRequestSession(req);
      if (result.status === "transient_error") {
        return sessionUnavailable();
      }
      if (result.status !== "valid") {
        throw new Error("Invalid or expired session");
      }
      const payload = result.payload;

      // Role based checks with canonical role normalization
      const role = normalizeRole(payload.role);
      const mustChangePassword = !!payload.mustChangePassword;

      // Enforce portal-subdomain role isolation (M3/M4)
      const canonicalOrigin = resolvePortalOriginForRole(role, reqHost);
      if (!isProtectedApiRoute && canonicalOrigin && (role === "EMPLOYEE" || role === "INTERN") &&
          portalScope === "MAIN" && canonicalOrigin !== req.nextUrl.origin) {
        return NextResponse.redirect(new URL(req.nextUrl.pathname + req.nextUrl.search, canonicalOrigin));
      }
      if (!canRoleAccessHostScope(role, portalScope)) {
        if (isProtectedApiRoute) {
          return NextResponse.json(
            {
              error: "PORTAL_ISOLATION",
              message: "Your role is not authorized on this portal domain.",
            },
            { status: 403 }
          );
        }
        return NextResponse.redirect(resolvePortalTargetUrl(role, req.url, payload));
      }

      // ── Forced First-Login Password Change Gate (S0_PROVISIONED) ──
      if (mustChangePassword) {
        const isPartnerGate =
          role === "BUSINESS_PARTNER" &&
          (pathname.startsWith("/broker/onboarding") ||
            pathname.startsWith("/api/v1/broker/onboarding") ||
            pathname.startsWith("/api/v1/broker/profile"));
        const isAllowedPasswordChangeApi = pathname === "/api/v1/auth/change-password";
        const isLogout = pathname === "/api/v1/auth/logout" || pathname === "/logout";

        if (!isChangePasswordRoute && !isAllowedPasswordChangeApi && !isLogout && !isPartnerGate) {
          if (isProtectedApiRoute) {
            return NextResponse.json(
              {
                error: "PASSWORD_CHANGE_REQUIRED",
                onboardingState: "S0_PROVISIONED",
                message: "Password change required before accessing onboarding or workspace features.",
                mustChangePassword: true,
              },
              { status: 403 }
            );
          }
          const target =
            role === "BUSINESS_PARTNER"
              ? "/broker/onboarding"
              : "/auth/change-password";
          return NextResponse.redirect(new URL(target, req.url));
        }
      } else if (isChangePasswordRoute) {
        // Password change complete -> route to S1 onboarding profile if still pending, else dashboard
        return NextResponse.redirect(resolvePortalTargetUrl(role, req.url, payload));
      }

      // ── Mandatory Onboarding Profile Gate (S1_PROFILE_PENDING) ──
      if (!mustChangePassword && isS1ProfilePending(payload)) {
        if (role === "INTERN") {
          const allowedInternS1Page = pathname === "/intern/profile";
          const allowedInternS1Api =
            pathname === "/api/v1/me/profile/email-change/request" ||
            pathname === "/api/v1/intern/profile" ||
            pathname === "/api/v1/intern/me";
          if (!allowedInternS1Page && !allowedInternS1Api && !pathname.startsWith("/api/v1/auth/")) {
            if (isProtectedApiRoute) {
              return NextResponse.json(
                {
                  error: "PROFILE_INCOMPLETE",
                  onboardingState: "S1_PROFILE_PENDING",
                  message: "Complete your mandatory onboarding profile before accessing workspace features.",
                },
                { status: 403 }
              );
            }
            return NextResponse.redirect(new URL("/intern/profile", req.url));
          }
        } else if (role === "EMPLOYEE") {
          const allowedEmployeeS1Page =
            pathname === "/employee/onboarding" || pathname === "/employee/profile";
          const allowedEmployeeS1Api =
            pathname === "/api/v1/me/profile/email-change/request" ||
            pathname === "/api/v1/employee/onboarding" ||
            pathname === "/api/v1/employee/onboarding/profile" ||
            pathname === "/api/v1/employee/profile" ||
            pathname === "/api/v1/employee/me" ||
            pathname === "/api/v1/employee/notifications";
          if (!allowedEmployeeS1Page && !allowedEmployeeS1Api && !pathname.startsWith("/api/v1/auth/")) {
            if (isProtectedApiRoute) {
              return NextResponse.json(
                {
                  error: "PROFILE_INCOMPLETE",
                  onboardingState: "S1_PROFILE_PENDING",
                  message: "Complete your mandatory onboarding profile before accessing workspace features.",
                },
                { status: 403 }
              );
            }
            return NextResponse.redirect(new URL("/employee/onboarding", req.url));
          }
        }
      }

      if (isInternRoute && role !== "INTERN") {
        return NextResponse.redirect(resolvePortalTargetUrl(role, req.url, payload));
      }
      const getRoleRedirectUrl = (userRole: string) => {
        const target = resolveRoleDashboardUrl(userRole);
        if (target === pathname || pathname.startsWith(target)) {
          return new URL("/login?expired=1", req.url);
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
      if ((isEmployeeRoute || isEmployeeApiRoute || isCrmRoute || isCrmApiRoute) && !allowedEmployeeRoles.includes(role)) {
        if (isEmployeeApiRoute || isCrmApiRoute) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        return NextResponse.redirect(getRoleRedirectUrl(role));
      }

      if ((isBrokerRoute || isBrokerApiRoute || isPartnerPortalRoute || isBusinessPartnerRoute) && !canAccessPartnerPortal(role)) {
        if (isBrokerApiRoute) {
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

      if (isAdminRoute || isExecutiveRoute) {
        requestHeaders.set("x-user-name", encodeURIComponent(payload.userName || ""));
        requestHeaders.set("x-user-email", encodeURIComponent(payload.userEmail || ""));
      }
      const res = NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      return res;
    } catch (error) {
      // Invalid token
      const response = isProtectedApiRoute
        ? NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        : NextResponse.redirect(new URL("/login?expired=1", req.url));

      clearSessionCookie(response, req);
      return response;
    }
  }

  // Allow public routes, but with the spoofed headers stripped
  const publicRes = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  if (isNoIndexRoute) {
    publicRes.headers.set("X-Robots-Tag", "noindex, nofollow");
  } else if (pathname === "/portfolio" && isFilteredPortfolioQuery(req.nextUrl.searchParams)) {
    publicRes.headers.set("X-Robots-Tag", "noindex, follow");
  }
  return publicRes;
}

export const config = {
  matcher: [
    /*
     * 1. Match all API routes unconditionally so they can NEVER be bypassed
     *    by appending static file extensions (e.g. .js, .png, .css)
     */
    "/api/:path*",
    "/uploads/contracts/:path*",
    "/uploads/test-contracts/:path*",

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
