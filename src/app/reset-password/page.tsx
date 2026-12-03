"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, Loader2, ArrowLeft } from "lucide-react";
import { getClientApiUrl } from "@/lib/public-api-cache";
import { parseApiResponse, getErrorMessage } from "@/lib/errors/client";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setValidating(false);
      setTokenValid(false);
      setError("Password reset token is missing from this link.");
      return;
    }

    fetch(getClientApiUrl(`/api/v1/auth/reset-password/validate?token=${encodeURIComponent(token)}`))
      .then((res) => parseApiResponse(res))
      .then((parsed) => {
        const data = parsed.data || parsed.raw;
        if (!parsed.ok || !data?.valid) {
          setTokenValid(false);
          setError(parsed.errorMessage || data?.error || "This password reset link is invalid or has expired.");
        } else {
          setTokenValid(true);
          if (data.email) setUserEmail(data.email);
        }
      })
      .catch((err) => {
        setTokenValid(false);
        setError(getErrorMessage(err));
      })
      .finally(() => setValidating(false));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenValid || submitting) return;
    setError("");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(getClientApiUrl("/api/v1/auth/reset-password"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword, confirmPassword }),
      });

      const parsed = await parseApiResponse(res);
      if (!parsed.ok) {
        setError(parsed.errorMessage || "Failed to reset password.");
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2200);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0E0F12] text-white flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center">
            <Image
              src="/assets/logo/logo-full.png"
              alt="Axivon Technologies"
              width={150}
              height={40}
              className="h-8 w-auto object-contain brightness-0 invert"
              priority
            />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>

        <div className="bg-[#14161B] border border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-2xl">
          <h1 className="text-xl font-semibold text-white">Set a New Password</h1>
          <p className="text-xs text-neutral-400 mt-1">
            {userEmail ? `Updating credentials for ${userEmail}` : "Create a strong new password for your Axivon account."}
          </p>

          {validating ? (
            <div className="py-10 flex flex-col items-center gap-3 text-xs text-neutral-400">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
              <span>Verifying reset link...</span>
            </div>
          ) : success ? (
            <div className="mt-6 space-y-4">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-emerald-200">Password Updated Successfully</p>
                  <p className="mt-1">Redirecting you to sign in with your new credentials...</p>
                </div>
              </div>
              <Link
                href="/login"
                className="w-full h-11 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#0B0C0F] text-sm font-semibold flex items-center justify-center transition-colors"
              >
                Continue to Sign In
              </Link>
            </div>
          ) : !tokenValid ? (
            <div className="mt-6 space-y-4">
              <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-200 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                <span>{error}</span>
              </div>
              <Link
                href="/forgot-password"
                className="w-full h-11 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#0B0C0F] text-sm font-semibold flex items-center justify-center transition-colors"
              >
                Request a New Reset Link
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-red-200 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full h-11 pl-10 pr-11 rounded-lg bg-[#0B0C0F] border border-white/[0.08] text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-neutral-400 hover:text-white"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">Confirm New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#0B0C0F] border border-white/[0.08] text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#0B0C0F] font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  "Reset Password"
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#0E0F12] text-neutral-400 flex items-center justify-center text-sm">
          Loading password reset...
        </div>
      }
    >
      <ResetPasswordContent />
    </React.Suspense>
  );
}
