"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { m, useReducedMotion } from "framer-motion";
import { isPortalOrStandaloneRoute } from "@/lib/utils";

/**
 * Module-level navigation tracker.
 * Starts as false when the browser session first loads any page (SSR or direct entry).
 * Switches to true once the initial page has mounted.
 * 
 * LCP SAFETY RULE:
 * When hasNavigated is false, we render the page immediately at opacity: 1 and y: 0
 * with ZERO animation delays, ensuring 0ms impact on Hero LCP (≤ 2.5s).
 * Every subsequent client-side route navigation will smoothly animate with
 * an app-like fade and subtle 8px upward slide.
 */
let hasNavigated = false;

export interface PageTransitionProps {
  children: React.ReactNode;
}

export default function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  // Capture whether this instance was mounted on the initial session load
  const [isInitialLoad] = useState(!hasNavigated);

  useEffect(() => {
    // Once the initial load is complete, mark navigation as active
    hasNavigated = true;
  }, []);

  // 1. Instant data-table / app feel for admin, employee, manager, broker, and client portals
  if (isPortalOrStandaloneRoute(pathname)) {
    return <>{children}</>;
  }

  // 2. Reduced motion adherence or initial page load: render immediately with zero animation delay
  if (shouldReduceMotion || isInitialLoad) {
    return <div className="w-full flex-1">{children}</div>;
  }

  // 3. Smooth app-like transition for all subsequent route-to-route transitions
  return (
    <m.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.22,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="w-full flex-1"
    >
      {children}
    </m.div>
  );
}
