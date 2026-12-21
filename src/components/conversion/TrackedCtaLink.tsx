"use client";

import React from "react";
import Link from "next/link";
import {
  trackConsultationClick,
  trackPhoneClick,
  trackSelectService,
  trackWhatsAppClick,
} from "@/lib/analytics";

interface TrackedActionLinkProps {
  href: string;
  eventType: "whatsapp" | "consultation" | "phone" | "service";
  ctaLocation: string;
  serviceId?: string;
  campaignId?: string;
  external?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function TrackedActionLink({
  href,
  eventType,
  ctaLocation,
  serviceId,
  campaignId,
  external = false,
  className,
  children,
}: TrackedActionLinkProps) {
  const handleClick = () => {
    if (eventType === "whatsapp") {
      trackWhatsAppClick(ctaLocation, serviceId, campaignId);
    } else if (eventType === "phone") {
      trackPhoneClick(ctaLocation, serviceId);
    } else if (eventType === "service") {
      trackSelectService({
        service_id: serviceId || "custom",
        campaign_id: campaignId,
        cta_location: ctaLocation,
      });
    } else {
      trackConsultationClick(ctaLocation, serviceId, campaignId);
    }
  };

  if (external || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("#")) {
    return (
      <a
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
        onClick={handleClick}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
