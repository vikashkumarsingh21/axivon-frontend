"use client";

import React from "react";
import { m, useReducedMotion } from "framer-motion";

export interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  amount?: number | "some" | "all";
  duration?: number;
}

/**
 * Calculates a capped stagger delay for lists & grids so large card collections
 * never feel sluggish or delay page readability.
 */
export function getStaggerDelay(index: number, step = 0.04, max = 0.24): number {
  return Math.min(index * step, max);
}

/**
 * ScrollReveal Primitive
 * 
 * Lightweight GPU-compositor scroll-reveal container.
 * - Compatible with <LazyMotion features={domAnimation} strict>
 * - Runs strictly once (viewport.once = true)
 * - Animates only compositor properties (opacity, transform: translateY)
 * - Automatically falls back to immediate opacity 1 for reduced motion
 */
export default function ScrollReveal({
  children,
  className = "",
  delay = 0,
  y = 16,
  amount = 0.15,
  duration = 0.26,
}: ScrollRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  // Reduced motion: instantaneous render with zero animation delays
  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const cappedDelay = Math.min(Math.max(0, delay), 0.24);

  return (
    <m.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{
        duration,
        delay: cappedDelay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export interface ScrollStaggerGroupProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * ScrollStaggerGroup
 * Helper container for grouping staggered grid elements.
 */
export function ScrollStaggerGroup({
  children,
  className = "",
}: ScrollStaggerGroupProps) {
  return <div className={className}>{children}</div>;
}
