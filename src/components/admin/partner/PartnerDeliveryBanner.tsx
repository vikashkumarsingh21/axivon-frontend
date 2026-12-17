"use client";

import React, { useState } from "react";
import { toast } from "@/lib/notifications/toast";
import { getErrorMessage } from "@/lib/errors/client";
import { getClientApiUrl } from "@/lib/public-api-cache";
import type { PartnerAccountDeliveryResult } from "./CreatePartnerLoginModal";

export function formatOnboardingMethodLabel(method?: string | null): string {
  switch ((method || "").toUpperCase()) {
    case "ACTIVATION_LINK":
      return "Activation Link";
    case "MANUAL_PASSWORD":
      return "Manual Password";
    case "GENERATED_PASSWORD":
    case "DIRECT_PASSWORD":
      return "Generated Password";
    default:
      return "Onboarding Credentials";
  }
}

export async function sendPartnerOnboardingReminderRequest(applicationId: string) {
  const res = await fetch(
    getClientApiUrl(
      `/api/v1/admin/business-partners/applications/${encodeURIComponent(applicationId)}/resend-onboarding`
    ),
    {
      credentials: "include",
      cache: "no-store",
      method: "POST",
      headers: { "Content-Type": "application/json" },
    }
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.emailSent === false) {
    throw new Error(
      json.emailError || getErrorMessage(json) || "Could not deliver onboarding reminder email."
    );
  }
  return (json.data || json) as {
    email: string;
    name: string;
    partnerId: string;
    applicationId: string;
    onboardingMethod: string;
    lastOnboardingEmailSentAt: string;
    onboardingEmailCount: number;
    emailSent: boolean;
    emailProvider: string;
    emailError: string | null;
    message?: string;
  };
}

interface PartnerDeliveryBannerProps {
  banner: PartnerAccountDeliveryResult | null;
  onUpdate: (next: PartnerAccountDeliveryResult | null) => void;
  onResentSuccess?: () => void;
}

export function PartnerDeliveryBanner({
  banner,
  onUpdate,
  onResentSuccess,
}: PartnerDeliveryBannerProps) {
  const [resending, setResending] = useState(false);

  if (!banner) return null;

  const modeLabel = formatOnboardingMethodLabel(banner.mode);

  const handleResend = async () => {
    if (!banner.applicationDbId && !banner.partnerId) return;
    try {
      setResending(true);
      if (banner.applicationDbId) {
        const result = await sendPartnerOnboardingReminderRequest(banner.applicationDbId);
        onUpdate({
          ...banner,
          mode: result.onboardingMethod || banner.mode,
          emailSent: true,
          emailError: null,
          emailProvider: result.emailProvider || banner.emailProvider,
          isReminder: true,
          lastOnboardingEmailSentAt: result.lastOnboardingEmailSentAt,
          onboardingEmailCount: result.onboardingEmailCount,
        });
        toast.success(
          result.message ||
            `Reminder (${formatOnboardingMethodLabel(result.onboardingMethod)}) accepted via ${result.emailProvider || "Resend"}.`
        );
        onResentSuccess?.();
      } else {
        const res = await fetch(
          getClientApiUrl(`/api/v1/admin/brokers/${banner.partnerId}/actions`),
          {
            credentials: "include",
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "resend_activation" }),
          }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(getErrorMessage(data) || "Resend failed");
        onUpdate({
          ...banner,
          emailSent: true,
          emailError: null,
          emailProvider: data.emailProvider || banner.emailProvider,
          isReminder: true,
        });
        toast.success(data.message || `Email accepted for ${banner.email}`);
        onResentSuccess?.();
      }
    } catch (err) {
      const msg = getErrorMessage(err);
      onUpdate({ ...banner, emailSent: false, emailError: msg });
      toast.error(msg);
    } finally {
      setResending(false);
    }
  };

  return (
    <div
      className={`mb-6 p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
        banner.emailSent
          ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-200"
          : "bg-amber-500/10 border-amber-500/25 text-amber-200"
      }`}
    >
      <div className="space-y-0.5">
        <strong className="text-white block">
          {banner.emailSent
            ? `${banner.isReminder ? "Onboarding reminder" : "Partner onboarding"} (${modeLabel}) accepted for ${banner.email}`
            : `${banner.isReminder ? "Reminder email" : "Partner login email"} for ${banner.email} failed`}
        </strong>
        <span className="opacity-90 block">
          {banner.emailSent
            ? `Accepted via ${banner.emailProvider || "Resend"} HTTP transport for ${banner.name}.${
                banner.onboardingEmailCount
                  ? ` Total emails sent: ${banner.onboardingEmailCount}.`
                  : ""
              }`
            : banner.emailError || "Could not deliver credentials email."}
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {!banner.emailSent && (banner.applicationDbId || banner.partnerId) && (
          <button
            type="button"
            disabled={resending}
            onClick={handleResend}
            className="px-3 py-1.5 rounded bg-[#F4F4F5] hover:bg-white text-[#09090B] font-semibold disabled:opacity-50"
          >
            {resending ? "Resending..." : "Retry Reminder"}
          </button>
        )}
        <button
          type="button"
          onClick={() => onUpdate(null)}
          className="px-2.5 py-1.5 rounded border border-white/15 text-neutral-300 hover:text-white"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
