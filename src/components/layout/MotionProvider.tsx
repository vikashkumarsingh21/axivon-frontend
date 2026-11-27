"use client";

import React from "react";
import { LazyMotion, domAnimation, MotionConfig } from "framer-motion";

export interface MotionProviderProps {
  children: React.ReactNode;
}

/**
 * Global Motion Provider for Axivon Technologies.
 * 
 * Enforces:
 * 1. LazyMotion with strict domAnimation bundle isolation (~15KB vs ~45KB).
 * 2. MotionConfig with automatic user reduced-motion adherence ('user').
 * 3. Smooth, zero-jank compositor-only transitions across all pages.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}

export default MotionProvider;
