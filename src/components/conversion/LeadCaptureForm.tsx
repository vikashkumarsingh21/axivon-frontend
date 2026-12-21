"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { RequiredPolicyAcknowledgement } from "@/components/legal/RequiredPolicyAcknowledgement";
import { getWhatsAppUrl } from "@/config/contact";
import {
  captureFirstTouchAttribution,
  mergeLeadAttribution,
  readFirstTouchAttribution,
} from "@/lib/attribution/utm";
import { parseApiResponse, getErrorMessage } from "@/lib/errors/client";
import {
  trackFormStart,
  trackLeadSubmission,
  trackWhatsAppClick,
} from "@/lib/analytics";
import { LEAD_BUDGET_RANGES, LEAD_SERVICE_OPTIONS } from "@/lib/validation/lead";

export interface LeadCaptureFormProps {
  formId: string;
  heading?: string;
  subheading?: string;
  defaultService?: string;
  campaignId?: string;
  source?: string;
  submitLabel?: string;
  serviceOptions?: readonly string[];
  whatsappMessage?: string;
  className?: string;
}

export function LeadCaptureForm({
  formId,
  heading = "Request Your Project Plan",
  subheading = "Share your goals below and get a scoped timeline and cost breakdown within 24 hours.",
  defaultService = "Business Website Development",
  campaignId,
  source = "WEBSITE_FORM",
  submitLabel = "Request Free Proposal",
  serviceOptions = LEAD_SERVICE_OPTIONS,
  whatsappMessage,
  className = "",
}: LeadCaptureFormProps) {
  const headingId = useId();
  const statusRegionId = useId();
  const formStartedRef = useRef(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [serviceOverride, setServiceOverride] = useState<{
    forDefault: string;
    value: string;
  } | null>(null);
  const serviceInterest =
    serviceOverride && serviceOverride.forDefault === defaultService
      ? serviceOverride.value
      : defaultService;
  const [budgetRange, setBudgetRange] = useState("");
  const [message, setMessage] = useState("");
  const [websiteTrap, setWebsiteTrap] = useState("");

  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [referenceId, setReferenceId] = useState<string | null>(null);

  useEffect(() => {
    captureFirstTouchAttribution();
  }, []);

  const markFormStarted = () => {
    if (!formStartedRef.current) {
      formStartedRef.current = true;
      trackFormStart({
        form_id: formId,
        service_id: serviceInterest,
        campaign_id: campaignId,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    const nextFieldErrors: Record<string, string> = {};
    if (name.trim().length < 2) {
      nextFieldErrors.name = "Please enter at least 2 characters for your name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      nextFieldErrors.email = "Please enter a valid email address.";
    }
    if (!privacyAcknowledged) {
      nextFieldErrors.privacyAcknowledged =
        "Please acknowledge our Privacy Policy before submitting.";
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setErrorMessage(Object.values(nextFieldErrors)[0]);
      return;
    }

    setSubmitting(true);
    try {
      const firstTouch = readFirstTouchAttribution();
      const mergedAttribution = mergeLeadAttribution(firstTouch, {
        ...(campaignId ? { campaign_key: campaignId } : {}),
        landingPage: typeof window !== "undefined" ? window.location.pathname : undefined,
      });

      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          companyName: companyName.trim() || undefined,
          serviceInterest: serviceInterest.trim() || defaultService,
          budgetRange: budgetRange.trim() || undefined,
          message: message.trim() || undefined,
          source,
          formId,
          campaign: campaignId,
          privacyAcknowledged: true,
          marketingOptIn,
          websiteTrap,
          attribution: mergedAttribution,
        }),
      });

      const parsed = await parseApiResponse<{
        success?: boolean;
        reference?: string;
        leadCode?: string;
      }>(response);

      if (!parsed.ok) {
        if (parsed.fieldErrors && Object.keys(parsed.fieldErrors).length > 0) {
          setFieldErrors(parsed.fieldErrors);
        }
        setErrorMessage(
          parsed.errorMessage || "Unable to submit your inquiry right now. Please try again."
        );
        return;
      }

      const ref = parsed.data?.reference || parsed.data?.leadCode || "RECEIVED";
      setReferenceId(ref);
      trackLeadSubmission({
        leadCode: ref,
        service: serviceInterest,
        budget: budgetRange,
        campaignId,
        formId,
        marketingOptIn,
      });
    } catch (err) {
      setErrorMessage(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (referenceId) {
    return (
      <div
        id={formId}
        role="status"
        aria-live="polite"
        className={`rounded-2xl border border-[#2a2722] bg-[#161513] p-6 sm:p-8 ${className}`}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <h3 className="mt-4 text-xl font-semibold text-[#f3f2ef]">
          Inquiry Confirmed
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#b3b0a9]">
          Your inquiry has been saved to our engineering queue. Reference ID:{" "}
          <span className="font-mono font-semibold text-[#e8a064]">{referenceId}</span>
        </p>
        <p className="mt-2 text-xs text-[#8f8c85]">
          Expect a response from our team within 24 hours.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={getWhatsAppUrl(
              whatsappMessage ||
                `Hi Axivon, I just submitted inquiry ${referenceId} for ${serviceInterest}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick(`${formId}_confirmation`, serviceInterest, campaignId)}
            className="inline-flex items-center gap-2 rounded-full bg-[#e8a064] px-5 py-2.5 text-sm font-semibold text-[#11100e] transition-colors hover:bg-[#f0b07a]"
          >
            <MessageCircle className="h-4 w-4" />
            Fast-Track on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setReferenceId(null);
              setMessage("");
              formStartedRef.current = false;
            }}
            className="rounded-full border border-[#302c26] bg-[#1e1c19] px-5 py-2.5 text-sm font-medium text-[#d4d2cc] transition-colors hover:border-[#e8a064]/50"
          >
            Send Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <section
      id={formId}
      aria-labelledby={headingId}
      className={`rounded-2xl border border-[#2a2722] bg-[#161513] p-6 sm:p-8 ${className}`}
    >
      <div className="mb-6">
        <h2 id={headingId} className="text-2xl font-semibold tracking-tight text-[#f3f2ef]">
          {heading}
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#a7a49d]">{subheading}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Honeypot anti-spam trap */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor={`${formId}-trap`}>Leave this field empty</label>
          <input
            id={`${formId}-trap`}
            name="website_trap"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={websiteTrap}
            onChange={(e) => setWebsiteTrap(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-name`} className="block text-xs font-medium text-[#d4d2cc]">
              Full Name <span className="text-[#e8a064]">*</span>
            </label>
            <input
              id={`${formId}-name`}
              name="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onFocus={markFormStarted}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              aria-invalid={Boolean(fieldErrors.name)}
              className="mt-1.5 w-full rounded-xl border border-[#2d2a25] bg-[#11100e] px-3.5 py-2.5 text-sm text-[#f3f2ef] placeholder:text-[#6e6b65] focus:border-[#e8a064] focus:outline-none"
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-red-400">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor={`${formId}-email`} className="block text-xs font-medium text-[#d4d2cc]">
              Email Address <span className="text-[#e8a064]">*</span>
            </label>
            <input
              id={`${formId}-email`}
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onFocus={markFormStarted}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              aria-invalid={Boolean(fieldErrors.email)}
              className="mt-1.5 w-full rounded-xl border border-[#2d2a25] bg-[#11100e] px-3.5 py-2.5 text-sm text-[#f3f2ef] placeholder:text-[#6e6b65] focus:border-[#e8a064] focus:outline-none"
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-red-400">{fieldErrors.email}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-phone`} className="block text-xs font-medium text-[#d4d2cc]">
              Phone / WhatsApp (Optional)
            </label>
            <input
              id={`${formId}-phone`}
              name="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onFocus={markFormStarted}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              aria-invalid={Boolean(fieldErrors.phone)}
              className="mt-1.5 w-full rounded-xl border border-[#2d2a25] bg-[#11100e] px-3.5 py-2.5 text-sm text-[#f3f2ef] placeholder:text-[#6e6b65] focus:border-[#e8a064] focus:outline-none"
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-red-400">{fieldErrors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor={`${formId}-company`} className="block text-xs font-medium text-[#d4d2cc]">
              Company / Business Name (Optional)
            </label>
            <input
              id={`${formId}-company`}
              name="companyName"
              type="text"
              autoComplete="organization"
              value={companyName}
              onFocus={markFormStarted}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Company or studio"
              className="mt-1.5 w-full rounded-xl border border-[#2d2a25] bg-[#11100e] px-3.5 py-2.5 text-sm text-[#f3f2ef] placeholder:text-[#6e6b65] focus:border-[#e8a064] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-service`} className="block text-xs font-medium text-[#d4d2cc]">
              Service Needed
            </label>
            <select
              id={`${formId}-service`}
              name="serviceInterest"
              value={serviceInterest}
              onFocus={markFormStarted}
              onChange={(e) =>
                setServiceOverride({ forDefault: defaultService, value: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#2d2a25] bg-[#11100e] px-3.5 py-2.5 text-sm text-[#f3f2ef] focus:border-[#e8a064] focus:outline-none"
            >
              {Array.from(new Set([defaultService, ...serviceOptions])).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`${formId}-budget`} className="block text-xs font-medium text-[#d4d2cc]">
              Estimated Budget (Optional)
            </label>
            <select
              id={`${formId}-budget`}
              name="budgetRange"
              value={budgetRange}
              onFocus={markFormStarted}
              onChange={(e) => setBudgetRange(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#2d2a25] bg-[#11100e] px-3.5 py-2.5 text-sm text-[#f3f2ef] focus:border-[#e8a064] focus:outline-none"
            >
              <option value="">Select a range (optional)</option>
              {LEAD_BUDGET_RANGES.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor={`${formId}-message`} className="block text-xs font-medium text-[#d4d2cc]">
            Project Scope or Goals (Optional)
          </label>
          <textarea
            id={`${formId}-message`}
            name="message"
            rows={3}
            value={message}
            onFocus={markFormStarted}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Briefly share your key requirements, target timeline, or current challenges."
            className="mt-1.5 w-full rounded-xl border border-[#2d2a25] bg-[#11100e] px-3.5 py-2.5 text-sm text-[#f3f2ef] placeholder:text-[#6e6b65] focus:border-[#e8a064] focus:outline-none"
          />
        </div>

        <div className="space-y-3 border-t border-[#26231e] pt-4">
          <RequiredPolicyAcknowledgement
            checked={privacyAcknowledged}
            onChange={(checked) => {
              markFormStarted();
              setPrivacyAcknowledged(checked);
              if (checked) {
                setFieldErrors((prev) => {
                  const next = { ...prev };
                  delete next.privacyAcknowledged;
                  return next;
                });
              }
            }}
            policySlug="privacy-policy"
            errorMessage={fieldErrors.privacyAcknowledged}
          />

          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#a7a49d]">
            <input
              type="checkbox"
              name="marketingOptIn"
              checked={marketingOptIn}
              onChange={(e) => {
                markFormStarted();
                setMarketingOptIn(e.target.checked);
              }}
              className="mt-0.5 h-4 w-4 rounded border-[#3d3830] bg-[#11100e] accent-[#e8a064]"
            />
            <span>
              Optional: Send me occasional software updates, architecture guides, and seasonal offers
              from Axivon Technologies.
            </span>
          </label>
        </div>

        {errorMessage && (
          <div
            id={statusRegionId}
            role="alert"
            aria-live="assertive"
            className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#e8a064] px-6 py-3 text-sm font-semibold text-[#11100e] transition-colors hover:bg-[#f0b07a] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                {submitLabel}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <a
            href={getWhatsAppUrl(
              whatsappMessage || `Hi Axivon, I want to discuss ${serviceInterest}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick(`${formId}_inline`, serviceInterest, campaignId)}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#302c26] bg-[#1e1c19] px-5 py-3 text-sm font-medium text-[#e4e2dd] transition-colors hover:border-[#e8a064]/50 hover:text-[#e8a064]"
          >
            <MessageCircle className="h-4 w-4 text-[#e8a064]" />
            WhatsApp
          </a>
        </div>
      </form>
    </section>
  );
}
