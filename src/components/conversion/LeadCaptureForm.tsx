"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, ArrowUpRight, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { RequiredPolicyAcknowledgement } from "@/components/legal/RequiredPolicyAcknowledgement";
import { getWhatsAppUrl } from "@/config/contact";
import { COMPANY } from "@/lib/company";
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

const INPUT_CLASS =
  "mt-1.5 w-full rounded-xl border border-[var(--home-line-strong,#2d2a25)] bg-[var(--home-bg,#11100e)] px-3.5 py-2.5 text-sm text-[var(--home-ink,#f3f2ef)] placeholder:text-[var(--home-muted,#6e6b65)] focus:border-[var(--home-accent,#e8a064)] transition-colors";

const LABEL_CLASS = "block text-xs font-medium text-[var(--home-body,#d4d2cc)]";

export function LeadCaptureForm({
  formId,
  heading = "Request Your Project Plan",
  subheading = "Share your goals below and get a scoped timeline and cost breakdown within 1 business day.",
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
        className={`rounded-2xl border border-[var(--home-line,#2a2722)] bg-[var(--home-surface,#161513)] p-6 sm:p-8 ${className}`}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--home-accent-border,#6e4e39)] bg-[var(--home-accent-soft,#2e231c)] text-[var(--home-accent,#e8a064)]">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-heading text-xl font-bold text-[var(--home-ink,#f3f2ef)]">
          Inquiry Confirmed
        </h3>
        <p className="mt-2 text-sm leading-6 text-[var(--home-body,#b3b0a9)]">
          Your inquiry has been saved to our engineering queue. Reference ID:{" "}
          <span className="font-mono font-semibold text-[var(--home-accent,#e8a064)]">{referenceId}</span>
        </p>
        <p className="mt-2 text-xs text-[var(--home-muted,#8f8c85)]">
          Expect a written response within {COMPANY.contact.responseSla.toLowerCase()}.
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
            className="inline-flex items-center gap-2 rounded-full bg-[var(--home-accent,#e8a064)] px-5 py-2.5 text-sm font-semibold text-[var(--home-accent-ink,#11100e)] transition-colors hover:bg-[var(--home-accent-hover,#f0b07a)]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Continue on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setReferenceId(null);
              setMessage("");
              formStartedRef.current = false;
            }}
            className="rounded-full border border-[var(--home-line-strong,#302c26)] bg-[var(--home-band,#1e1c19)] px-5 py-2.5 text-sm font-medium text-[var(--home-ink,#d4d2cc)] transition-colors hover:border-[var(--home-accent,#e8a064)]"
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
      className={`rounded-2xl border border-[var(--home-line,#2a2722)] bg-[var(--home-surface,#161513)] p-6 sm:p-8 scroll-mt-24 ${className}`}
    >
      <div className="mb-6">
        <h2
          id={headingId}
          className="font-heading text-2xl font-bold tracking-[-0.025em] text-[var(--home-ink,#f3f2ef)]"
        >
          {heading}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--home-muted,#a7a49d)]">
          {subheading}
        </p>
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
            <label htmlFor={`${formId}-name`} className={LABEL_CLASS}>
              Full Name <span className="text-[var(--home-accent,#e8a064)]">*</span>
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
              className={INPUT_CLASS}
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs font-medium text-[var(--home-error,#f29b94)]">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={`${formId}-email`} className={LABEL_CLASS}>
              Email Address <span className="text-[var(--home-accent,#e8a064)]">*</span>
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
              className={INPUT_CLASS}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs font-medium text-[var(--home-error,#f29b94)]">
                {fieldErrors.email}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-phone`} className={LABEL_CLASS}>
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
              className={INPUT_CLASS}
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-xs font-medium text-[var(--home-error,#f29b94)]">
                {fieldErrors.phone}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={`${formId}-company`} className={LABEL_CLASS}>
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
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-service`} className={LABEL_CLASS}>
              Service Interest
            </label>
            <select
              id={`${formId}-service`}
              name="serviceInterest"
              value={serviceInterest}
              onFocus={markFormStarted}
              onChange={(e) =>
                setServiceOverride({ forDefault: defaultService, value: e.target.value })
              }
              className={INPUT_CLASS}
            >
              {Array.from(new Set([defaultService, ...serviceOptions])).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`${formId}-budget`} className={LABEL_CLASS}>
              Estimated Budget (Optional)
            </label>
            <select
              id={`${formId}-budget`}
              name="budgetRange"
              value={budgetRange}
              onFocus={markFormStarted}
              onChange={(e) => setBudgetRange(e.target.value)}
              className={INPUT_CLASS}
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
          <label htmlFor={`${formId}-message`} className={LABEL_CLASS}>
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
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-3 border-t border-[var(--home-line,#26231e)] pt-4">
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

          <label className="flex cursor-pointer items-start gap-3 text-xs sm:text-sm leading-relaxed text-[var(--home-muted,#a7a49d)]">
            <input
              type="checkbox"
              name="marketingOptIn"
              checked={marketingOptIn}
              onChange={(e) => {
                markFormStarted();
                setMarketingOptIn(e.target.checked);
              }}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-[var(--home-line-strong,#3d3830)] bg-[var(--home-bg,#11100e)] accent-[var(--home-accent,#e8a064)]"
            />
            <span>
              Optional: Send me occasional engineering guides, updates, and seasonal offers from{" "}
              {COMPANY.brandName}.
            </span>
          </label>
        </div>

        {errorMessage && (
          <div
            id={statusRegionId}
            role="alert"
            aria-live="assertive"
            className="flex items-start gap-2.5 rounded-xl border border-[var(--home-error,#f29b94)]/40 bg-[var(--home-band,#1e1c19)] px-4 py-3 text-xs font-medium text-[var(--home-error,#f29b94)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--home-accent,#e8a064)] px-6 py-3 text-sm font-semibold text-[var(--home-accent-ink,#11100e)] transition-colors hover:bg-[var(--home-accent-hover,#f0b07a)] disabled:opacity-60 min-h-[46px]"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <span>{submitLabel}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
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
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--home-line-strong,#302c26)] bg-[var(--home-band,#1e1c19)] px-5 py-3 text-sm font-medium text-[var(--home-ink,#e4e2dd)] transition-colors hover:border-[var(--home-accent,#e8a064)] hover:text-[var(--home-accent,#e8a064)] min-h-[46px]"
          >
            <MessageCircle className="h-4 w-4 text-[var(--home-accent,#e8a064)]" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>
      </form>
    </section>
  );
}
