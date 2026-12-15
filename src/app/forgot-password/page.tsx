"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Mail, AlertCircle, CheckCircle2, Loader2, KeyRound } from "lucide-react";
import { getClientApiUrl } from "@/lib/public-api-cache";
import { parseApiResponse, getErrorMessage } from "@/lib/errors/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid work email address.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const res = await fetch(getClientApiUrl("/api/v1/auth/forgot-password"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const parsed = await parseApiResponse(res);
      if (!parsed.ok) {
        setError(parsed.errorMessage || "Failed to send password reset instructions.");
        return;
      }

      setSubmitted(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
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
          <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center mb-4">
            <KeyRound className="w-5 h-5 text-neutral-200" />
          </div>
          <h1 className="text-xl font-semibold text-white">Forgot Password</h1>
          <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
            Enter your registered Axivon email address to receive a secure password reset link.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-red-200 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {submitted ? (
            <div className="mt-5 space-y-4">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-200 text-xs leading-relaxed flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                <p>
                  If an active account exists for <strong>{email}</strong>, password reset instructions have been sent.
                </p>
              </div>
              <Link
                href="/login"
                className="w-full h-11 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#0B0C0F] text-sm font-semibold flex items-center justify-center transition-colors"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">Work Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email address"
                    className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#0B0C0F] border border-white/[0.08] text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30"
                    disabled={loading}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#0B0C0F] font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  "Send Reset Link"
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
