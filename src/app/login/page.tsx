"use client";

import { CONTACT_CONFIG } from "@/config/contact";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import * as m from "framer-motion/m";
import { useReducedMotion } from "framer-motion";
import {
  Eye,
  EyeOff,
  AlertCircle,
  Lock,
  Mail,
  CheckCircle2,
  X,
  ShieldCheck,
} from "lucide-react";
import { Login3DShowcase } from "@/components/auth/Login3DShowcase";
import { resolvePortalTargetUrl } from "@/lib/portal-routing";
import { parseApiResponse } from "@/lib/errors/client";
import { useAppMode } from "@/features/app-mode";
import { getClientApiUrl, invalidateApiCache } from "@/lib/public-api-cache";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export default function LoginPage() {
  // Form input states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [loading, setLoading] = useState(false);
  const [rateLimitCountdown, setRateLimitCountdown] = useState<number>(0);
  const [loggedOutNotice, setLoggedOutNotice] = useState(false);
  const prefersReduced = useReducedMotion() ?? false;
  const { isAppMode } = useAppMode();

  // DOM input references for Chrome Autofill synchronization and focus management
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const hasCheckedSessionRef = useRef(false);
  const router = useRouter();

  // Check URL parameters and automatically restore valid active session
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const isLoggedOut =
        params.get("logged_out") === "1" || params.get("logout") === "true";
      const isExpired =
        params.get("expired") === "1" ||
        params.get("session_expired") === "true";
      const isSessionMissing = params.get("session_missing") === "1";
      const isSuspended = params.get("error") === "account_suspended";

      if (isLoggedOut) {
        setLoggedOutNotice(true);
      }
      if (isExpired) {
        setError("Session expired, please sign in again.");
      }
      if (isSuspended) {
        setError(
          `Your partner account has been suspended. Please contact AXIVON administration (${CONTACT_CONFIG.email}) for assistance.`
        );
      }

      // If not explicitly logging out, bounced from a missing cookie, or handling an error, verify if session already exists
      if (!isLoggedOut && !isExpired && !isSessionMissing && !isSuspended && !hasCheckedSessionRef.current) {
        hasCheckedSessionRef.current = true;
        let recentlyBounced = false;
        try {
          const lastRedirect = Number(sessionStorage.getItem("axivon_login_redirect_ts") || "0");
          if (lastRedirect && Date.now() - lastRedirect < 5000) {
            recentlyBounced = true;
          }
        } catch {
          // Ignore storage restrictions
        }
        if (!recentlyBounced) {
          fetch(getClientApiUrl("/api/v1/auth/session"), { credentials: "include" })
            .then((res) => {
              if (res.ok) return res.json();
              return null;
            })
            .then((data) => {
              if (data?.authenticated && data?.user?.role) {
                try {
                  sessionStorage.setItem("axivon_login_redirect_ts", String(Date.now()));
                } catch {
                  // Ignore storage restrictions
                }
                const targetUrl = resolvePortalTargetUrl(
                  data.user.role,
                  window.location.href,
                  {
                    mustChangePassword: Boolean(
                      data.mustChangePassword || data.user.mustChangePassword
                    ),
                    onboardingState: data.onboardingState ?? data.user.onboardingState,
                    profileComplete:
                      typeof data.profileComplete === "boolean"
                        ? data.profileComplete
                        : data.user.profileComplete,
                  }
                );
                window.location.replace(targetUrl);
              }
            })
            .catch(() => {
              // Network failure or unauthenticated, stay on login page
            });
        }
      }
    }
  }, [router]);

  // Synchronize Chrome password manager autofill on mount & focus
  useEffect(() => {
    const syncAutofillFromDom = () => {
      if (emailInputRef.current?.value && !email) {
        setEmail(emailInputRef.current.value);
      }
      if (passwordInputRef.current?.value && !password) {
        setPassword(passwordInputRef.current.value);
      }
    };

    const timer = setTimeout(syncAutofillFromDom, 300);
    window.addEventListener("focus", syncAutofillFromDom);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", syncAutofillFromDom);
    };
  }, [email, password]);

  // Rate limit countdown timer effect
  useEffect(() => {
    if (rateLimitCountdown <= 0) return;
    const interval = setInterval(() => {
      setRateLimitCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setError("");
          return 0;
        }
        const next = prev - 1;
        setError(
          `Too many attempts. Please try again in ${next} second${
            next === 1 ? "" : "s"
          }.`
        );
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [rateLimitCountdown]);

  // Helper to clear errors when a field is edited
  const handleEmailChange = (val: string) => {
    setEmail(val);
    if (error && rateLimitCountdown === 0) setError("");
    if (fieldErrors.email) {
      setFieldErrors((prev) => ({ ...prev, email: undefined }));
    }
  };

  const handlePasswordChange = (val: string) => {
    setPassword(val);
    if (error && rateLimitCountdown === 0) setError("");
    if (fieldErrors.password) {
      setFieldErrors((prev) => ({ ...prev, password: undefined }));
    }
  };

  // Auth form submit handler
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Prevent double submission or submit during rate-limit cooldown
    if (loading || rateLimitCountdown > 0) {
      return;
    }

    if (error && rateLimitCountdown === 0) setError("");
    setFieldErrors({});

    // Pull values directly from DOM elements to ensure browser-autofilled credentials are captured
    const form = e.currentTarget;
    const emailEl = form.elements.namedItem("email") as HTMLInputElement | null;
    const passwordEl = form.elements.namedItem("password") as HTMLInputElement | null;

    const activeEmail = (
      emailEl?.value ||
      emailInputRef.current?.value ||
      email
    ).trim();
    const activePassword =
      passwordEl?.value || passwordInputRef.current?.value || password;

    // Validate inputs client-side and set per-field errors under the respective inputs
    const newFieldErrors: { email?: string; password?: string } = {};

    if (!activeEmail) {
      newFieldErrors.email = "Please enter your work email.";
    } else if (!EMAIL_REGEX.test(activeEmail)) {
      newFieldErrors.email = "Please enter a valid work email address.";
    }

    if (!activePassword) {
      newFieldErrors.password = "Please enter your password.";
    }

    if (Object.keys(newFieldErrors).length > 0) {
      setFieldErrors(newFieldErrors);
      // Focus first erroneous field
      if (newFieldErrors.email) {
        emailInputRef.current?.focus();
      } else if (newFieldErrors.password) {
        passwordInputRef.current?.focus();
      }
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(getClientApiUrl("/api/v1/auth/login"), { credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: activeEmail,
          password: activePassword,
        }),
      });

      const parsed = await parseApiResponse<{ user: { role: string } }>(res);

      if (!parsed.ok) {
        // Failed attempt cleanup actions:
        // 1. Keep the email
        setEmail(activeEmail);
        if (emailInputRef.current) {
          emailInputRef.current.value = activeEmail;
        }

        // 2. Clear the password
        setPassword("");
        if (passwordInputRef.current) {
          passwordInputRef.current.value = "";
        }

        // 4. Focus the password field
        setTimeout(() => {
          passwordInputRef.current?.focus();
        }, 50);

        // Case 1: 429 Rate Limited with countdown
        if (parsed.status === 429) {
          const seconds =
            parsed.retryAfter && parsed.retryAfter > 0 ? parsed.retryAfter : 30;
          setRateLimitCountdown(seconds);
          setError(
            `Too many attempts. Please try again in ${seconds} second${
              seconds === 1 ? "" : "s"
            }.`
          );
          return;
        }

        // Case 2: 401 Wrong password / Unknown email (identical message to prevent user enumeration)
        if (parsed.status === 401) {
          setError("Incorrect email or password.");
          return;
        }

        // Case 3: Field-level validation returned by server
        if (parsed.fieldErrors && Object.keys(parsed.fieldErrors).length > 0) {
          setFieldErrors({
            email: parsed.fieldErrors.email,
            password: parsed.fieldErrors.password,
          });
          if (parsed.errorMessage) {
            setError(parsed.errorMessage);
          }
          return;
        }

        // Case 5: 403 Suspended / Inactive account / Must change password
        if (parsed.status === 403) {
          setError(
            parsed.errorMessage ||
              `Your account is inactive or suspended. Please contact AXIVON administration (${CONTACT_CONFIG.email}).`
          );
          return;
        }

        // Case 6: 500+ Internal Server Error (server WAS reached, returned 5xx)
        if (parsed.status >= 500) {
          setError(
            parsed.errorMessage ||
              "A server error occurred while signing in. Please try again shortly."
          );
          return;
        }

        // Case 7: Other failure cases (guaranteed never [object Object])
        setError(parsed.errorMessage || "Something went wrong. Please try again.");
        return;
      }

      // Success: queue app download prompt for portal session & route based on normalized primary role via centralized resolver
      try {
        sessionStorage.setItem("axivon_app_prompt_pending", "true");
        sessionStorage.removeItem("axivon_app_prompt_dismissed");
        sessionStorage.removeItem("axivon_login_redirect_ts");
        localStorage.removeItem("axivon_app_prompt_last_date");
      } catch {
        // Safe fallback in restricted environments
      }

      const responseData = parsed.data as any;
      const resolvedRole = String(responseData?.user?.role || "EMPLOYEE").toUpperCase();
      const targetUrl = resolvePortalTargetUrl(
        resolvedRole,
        window.location.href,
        {
          mustChangePassword: Boolean(
            responseData?.mustChangePassword || responseData?.user?.mustChangePassword
          ),
          onboardingState:
            responseData?.onboardingState ?? responseData?.user?.onboardingState,
          profileComplete:
            typeof responseData?.profileComplete === "boolean"
              ? responseData.profileComplete
              : responseData?.user?.profileComplete,
        }
      );

      invalidateApiCache("/api/v1/auth/session");

      // Use window.location.assign to guarantee the Set-Cookie axivon_session header
      // is fully recognized by browser document cookies and Next.js middleware before navigation
      window.location.assign(targetUrl);
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.error("[Login] Request failed:", err);
      }
      // Network failure / server offline
      setEmail(activeEmail);
      setPassword("");
      if (passwordInputRef.current) {
        passwordInputRef.current.value = "";
      }
      setTimeout(() => {
        passwordInputRef.current?.focus();
      }, 50);

      setError(
        "Could not reach the server. Check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Autofill animation detection handler
  const handleAutofillAnimation = (
    e: React.AnimationEvent<HTMLInputElement>
  ) => {
    if (
      e.animationName.includes("autofill") ||
      e.animationName.includes("AutoFill")
    ) {
      const target = e.target as HTMLInputElement;
      if (target.name === "email" && target.value) {
        handleEmailChange(target.value);
      }
      if (target.name === "password" && target.value) {
        handlePasswordChange(target.value);
      }
    }
  };

  return (
    <div
      className={`min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden w-full bg-[#0E0F12] text-white overflow-x-hidden login-matte-dark ${
        isAppMode
          ? "flex flex-col items-center justify-center"
          : "grid grid-cols-1 lg:grid-cols-12"
      }`}
    >
      {/* Left Panel (lg:col-span-5): Seamless Matte Obsidian Hardware Console */}
      <div
        className={`relative w-full flex flex-col justify-between bg-[#0E0F12] min-h-dvh overflow-y-auto lg:min-h-0 lg:h-full lg:overflow-hidden ${
          isAppMode
            ? "max-w-md mx-auto"
            : "lg:col-span-5 lg:border-r lg:border-white/[0.06]"
        }`}
      >

        {/* Mobile Header Bar (<1024px) */}
        <header className="relative z-10 lg:hidden w-full bg-[#0E0F12]/95 border-b border-white/[0.06] px-5 h-14 flex items-center justify-between shrink-0">
          <Link
            href={isAppMode ? "/login" : "/"}
            className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4"
            aria-label={isAppMode ? "Axivon Technologies sign in" : "Axivon Technologies home"}
          >
            <Image
              src="/assets/logo/logo-full.png"
              alt="Axivon Technologies"
              width={140}
              height={38}
              className="h-7 w-auto object-contain brightness-0 invert"
              priority
            />
          </Link>
          {!isAppMode && (
            <Link
              href="/"
              className="inline-flex items-center min-h-[40px] px-2.5 -mr-2 text-xs font-medium text-neutral-400 hover:text-white rounded-md transition-colors"
            >
              ← Website
            </Link>
          )}
        </header>

        {/* Desktop Top Header (>=1024px) */}
        <div className="relative z-10 hidden lg:flex items-center justify-between px-10 xl:px-14 pt-4 lg:pt-5 shrink-0">
          <Link
            href={isAppMode ? "/login" : "/"}
            className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4"
            aria-label={isAppMode ? "Axivon Technologies sign in" : "Axivon Technologies home"}
          >
            <Image
              src="/assets/logo/logo-full.png"
              alt="Axivon Technologies"
              width={156}
              height={42}
              className="h-7 xl:h-8 w-auto object-contain brightness-0 invert"
              priority
            />
          </Link>
          <span className="inline-flex items-center rounded-full bg-white/[0.04] border border-white/[0.08] px-3 py-1 text-[11px] font-medium tracking-wide text-neutral-300">
            Workspace Access
          </span>
        </div>

        {/* Sign-in form */}
        <div className="relative z-10 flex-1 flex flex-col justify-center px-5 py-4 lg:py-5 lg:px-10 xl:px-14">
          {/* Mobile brand header */}
          {!isAppMode && (
            <m.div
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReduced ? 0 : 0.22,
                ease: EASE_OUT_EXPO,
              }}
              className="lg:hidden w-full max-w-[408px] mx-auto mb-4 rounded-xl bg-[#14161B] border border-white/[0.08] px-4 py-3 text-white"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-[#0B0C0F] border border-white/[0.08] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-neutral-200" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-neutral-400 truncate">
                      Axivon Workspace
                    </p>
                    <p className="text-xs font-medium text-neutral-100 truncate">
                      Zero-Trust RBAC · Unified Portal
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md bg-white/[0.04] border border-white/[0.08] px-2 py-0.5 text-[10px] font-mono text-neutral-300">
                  MSME
                </span>
              </div>
            </m.div>
          )}

          <m.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReduced ? 0 : 0.24,
              ease: EASE_OUT_EXPO,
            }}
            className="w-full max-w-[408px] mx-auto bg-[#14161B] rounded-2xl border border-white/[0.08] overflow-hidden"
          >
            {/* Console Top Micro-Header Bar */}
            <div className="flex items-center justify-between px-5 lg:px-6 py-2.5 border-b border-white/[0.06] bg-white/[0.015]">
              <div className="inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
                <span className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-neutral-400">
                  TLS 1.3 · Encrypted Session
                </span>
              </div>
              <span className="text-[11px] font-mono text-neutral-300">
                AUTH CONSOLE
              </span>
            </div>

            <div className="p-5 lg:p-6">
              {/* Heading & Subtext */}
              <div className="mb-4 lg:mb-5">
                <h1 className="text-2xl sm:text-[25px] font-semibold text-white tracking-tight leading-tight">
                  Sign in to Axivon
                </h1>
                <p className="mt-1 text-[13px] text-neutral-400 leading-relaxed">
                  Access your Admin, Client, Partner, or Team workspace.
                </p>
              </div>

              {/* Signed-Out Notice Alert */}
              {loggedOutNotice && !error && (
                <m.div
                  initial={prefersReduced ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.22,
                    ease: EASE_OUT_EXPO,
                  }}
                  className="mb-4 flex items-center justify-between gap-2.5 rounded-lg border border-white/[0.09] border-l-[3px] border-l-neutral-200 bg-[#0B0C0F] p-3 text-[13px] text-neutral-200"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-neutral-200" />
                    <span>You have been safely signed out.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLoggedOutNotice(false)}
                    className="p-1 rounded-md text-neutral-500 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0"
                    aria-label="Dismiss notice"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </m.div>
              )}

              {/* Accessible, Dismissible Error Alert */}
              {error && (
                <m.div
                  role="alert"
                  aria-live="assertive"
                  initial={prefersReduced ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.22,
                    ease: EASE_OUT_EXPO,
                  }}
                  className="mb-4 flex items-start justify-between gap-2.5 rounded-lg border border-red-500/25 border-l-[3px] border-l-red-500 bg-red-950/35 p-3 text-[13px] text-red-200"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-400" />
                    <span className="leading-snug">{error}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      if (rateLimitCountdown > 0) setRateLimitCountdown(0);
                    }}
                    className="p-1 rounded-md text-red-300/75 hover:text-red-100 hover:bg-red-500/15 transition-colors shrink-0"
                    aria-label="Dismiss error"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </m.div>
              )}

              {/* Semantic Form with Full Chrome Password Manager Support */}
              <form
                onSubmit={handleLogin}
                noValidate
                className="space-y-3.5"
              >
                {/* Work Email Field (Recessed Matte Slot) */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-[13px] font-medium text-neutral-300 mb-1.5"
                  >
                    Work Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
                    <input
                      ref={emailInputRef}
                      id="email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(e) => handleEmailChange(e.target.value)}
                      onInput={(e) =>
                        handleEmailChange((e.target as HTMLInputElement).value)
                      }
                      onAnimationStart={handleAutofillAnimation}
                      placeholder="Enter email address"
                      autoComplete="username"
                      aria-invalid={!!fieldErrors.email}
                      aria-describedby={
                        fieldErrors.email ? "email-error" : undefined
                      }
                      className={`w-full h-11 pl-10 pr-3.5 rounded-lg bg-[#0B0C0F] text-white placeholder:text-neutral-500 border ${
                        fieldErrors.email
                          ? "border-red-500/60 focus:border-red-400 focus:bg-[#0D0E12] focus:ring-2 focus:ring-red-500/20"
                          : "border-white/[0.08] focus:border-white/30 focus:bg-[#0D0E12] focus:ring-2 focus:ring-white/10"
                      } text-[16px] sm:text-[14px] focus:outline-none transition-[border-color,background-color,box-shadow] duration-150`}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p
                      id="email-error"
                      role="alert"
                      className="mt-1 text-xs text-red-400 flex items-center gap-1.5"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{fieldErrors.email}</span>
                    </p>
                  )}
                </div>

                {/* Password Field (Recessed Matte Slot) */}
                <div>
                  <label
                    htmlFor="password"
                    className="block text-[13px] font-medium text-neutral-300 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
                    <input
                      ref={passwordInputRef}
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => handlePasswordChange(e.target.value)}
                      onInput={(e) =>
                        handlePasswordChange(
                          (e.target as HTMLInputElement).value
                        )
                      }
                      onAnimationStart={handleAutofillAnimation}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      aria-invalid={!!fieldErrors.password}
                      aria-describedby={
                        fieldErrors.password ? "password-error" : undefined
                      }
                      className={`w-full h-11 pl-10 pr-12 rounded-lg bg-[#0B0C0F] text-white placeholder:text-neutral-500 border ${
                        fieldErrors.password
                          ? "border-red-500/60 focus:border-red-400 focus:bg-[#0D0E12] focus:ring-2 focus:ring-red-500/20"
                          : "border-white/[0.08] focus:border-white/30 focus:bg-[#0D0E12] focus:ring-2 focus:ring-white/10"
                      } text-[16px] sm:text-[14px] focus:outline-none transition-[border-color,background-color,box-shadow] duration-150`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center rounded-md text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p
                      id="password-error"
                      role="alert"
                      className="mt-1 text-xs text-red-400 flex items-center gap-1.5"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{fieldErrors.password}</span>
                    </p>
                  )}
                </div>

                {/* Honeypot trap input */}
                <input
                  type="text"
                  name="website_trap"
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                  style={{ display: "none" }}
                />

                {/* Sculpted Matte Platinum Primary CTA */}
                <button
                  type="submit"
                  disabled={loading || rateLimitCountdown > 0}
                  className="h-11 min-h-[44px] w-full bg-[#F4F4F5] hover:bg-white text-[#0B0C0F] font-semibold text-[14px] rounded-lg border border-white/80 active:translate-y-[1px] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#14161B] cursor-pointer flex items-center justify-center whitespace-nowrap"
                >
                  {loading ? (
                    <span className="inline-flex items-center gap-2 text-[#0B0C0F]">
                      <svg
                        className="w-4 h-4 animate-spin text-[#0B0C0F]"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="3"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      Signing in…
                    </span>
                  ) : rateLimitCountdown > 0 ? (
                    <span>Try again in {rateLimitCountdown}s</span>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </form>
            </div>
          </m.div>
        </div>

        {/* Clean Dark-Mode Footer */}
        <footer
          className={`relative z-10 px-5 sm:px-8 lg:px-10 xl:px-14 pt-3.5 lg:py-4 ${
            isAppMode ? "pb-4" : "pb-20 lg:pb-4"
          } border-t border-stone-700 bg-[#171916] flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-[#e3e3d9] shrink-0`}
        >
          {isAppMode ? (
            <div className="flex items-center gap-3">
              <Link
                href="/privacy-policy"
                className="text-[#e3e3d9] underline underline-offset-4 hover:text-white font-medium py-1 transition-colors"
              >
                Privacy Policy
              </Link>
              <span aria-hidden="true">·</span>
              <Link
                href="/terms"
                className="text-[#e3e3d9] underline underline-offset-4 hover:text-white font-medium py-1 transition-colors"
              >
                Terms
              </Link>
            </div>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center text-[#e3e3d9] underline underline-offset-4 hover:text-white font-medium py-1 transition-colors"
            >
              Back to Axivon website
            </Link>
          )}
          <span className="text-[#d2d4c9]">© 2026 Axivon Technologies</span>
        </footer>
      </div>

      {/* Desktop workspace introduction */}
      {!isAppMode && <Login3DShowcase />}
    </div>
  );
}
