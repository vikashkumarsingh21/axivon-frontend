"use client";

import React, { useState } from "react";
import { toast } from "@/lib/notifications/toast";
import { getErrorMessage } from "@/lib/errors/client";
import { getClientApiUrl } from "@/lib/public-api-cache";
import type { PartnerAccountDeliveryResult } from "./CreatePartnerLoginModal";

interface PartnerDeliveryBannerProps {
  banner: PartnerAccountDeliveryResult | null;
  onUpdate: (next: PartnerAccountDeliveryResult | null) => void;
}

export function PartnerDeliveryBanner({ banner, onUpdate }: PartnerDeliveryBannerProps) {
  const [resending, setResending] = useState(false);

  if (!banner) return null;

  const handleResend = async () => {
    if (!banner.partnerId) return;
    try {
      setResending(true);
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
      });
      toast.success(data.message || `Email sent to ${banner.email}`);
    } catch (err) {
      const msg = getErrorMessage(err);
      onUpdate({ ...banner, emailError: msg });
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
            ? `Partner ${
                banner.mode === "ACTIVATION_LINK" ? "48h activation link" : "credentials"
              } emailed to ${banner.email}`
            : `Partner login provisioned for ${banner.email}, but email delivery needs attention`}
        </strong>
        <span className="opacity-90 block">
          {banner.emailSent
            ? `Accepted by ${banner.emailProvider || "Resend"} HTTP transport for ${banner.name}.`
            : banner.emailError || "Could not deliver credentials email."}
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {!banner.emailSent && banner.partnerId && (
          <button
            type="button"
            disabled={resending}
            onClick={handleResend}
            className="px-3 py-1.5 rounded bg-[#F4F4F5] hover:bg-white text-[#09090B] font-semibold disabled:opacity-50"
          >
            {resending ? "Resending..." : "Resend Email"}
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
