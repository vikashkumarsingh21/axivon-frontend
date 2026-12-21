"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureFirstTouchAttribution } from "@/lib/attribution/utm";

/**
 * Passively captures allowlisted first-touch UTM, landing page, and referrer
 * attribution once per browser session without touching non-essential tracking tags.
 */
export default function AttributionCapture() {
  const pathname = usePathname();

  useEffect(() => {
    captureFirstTouchAttribution();
  }, [pathname]);

  return null;
}
