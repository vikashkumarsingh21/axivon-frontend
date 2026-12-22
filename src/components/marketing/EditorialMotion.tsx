"use client";

import React, { useRef } from "react";
import {
  m,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Thin 2px reading progress hairline anchored at the top edge of the viewport.
 * Disabled automatically when prefers-reduced-motion is enabled.
 */
export function ReadingProgressHairline() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 36,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <m.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[#9A5B3A]"
      style={{ scaleX }}
    />
  );
}

interface InkMaskRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Editorial ink-mask reveal triggered once on intersection.
 * Uses viewport={{ once: true, amount: "some" }} so tall sections never stall invisible.
 */
export function InkMaskReveal({
  children,
  className,
  delay = 0,
  yOffset = 12,
}: InkMaskRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={className ? `overflow-hidden ${className}` : "overflow-hidden"}>
      <m.div
        className="h-full"
        initial={{ opacity: 0, y: yOffset }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{
          duration: 0.56,
          delay,
          ease: EDITORIAL_EASE,
        }}
      >
        {children}
      </m.div>
    </div>
  );
}

interface ParallaxHeroFrameProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Subtle vertical parallax strictly scoped to the single hero editorial frame.
 * Honors prefers-reduced-motion with a static frame.
 */
export function ParallaxHeroFrame({
  children,
  className,
}: ParallaxHeroFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 28]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className ?? ""}`}>
      {prefersReduced ? (
        <div className="h-full w-full">{children}</div>
      ) : (
        <m.div
          style={{ y }}
          className="h-full w-full will-change-transform scale-[1.045]"
        >
          {children}
        </m.div>
      )}
    </div>
  );
}
