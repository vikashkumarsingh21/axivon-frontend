"use client";

import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

export interface AmbientBackgroundProps {
  className?: string;
  showParticles?: boolean;
  variant?: "hero" | "subtle" | "accent";
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  alphaPhase: number;
  alphaSpeed: number;
  rgb: string; // e.g. "232, 160, 100" (amber) or "243, 245, 247" (soft white)
}

/**
 * AmbientBackground
 * 
 * High-performance, dual-layer ambient background:
 * 1. Layer A: Pure CSS GPU-compositor radial gradient orbs (zero JS thread load).
 * 2. Layer B: Ultra-lightweight canvas particle dust (18-22 particles on desktop only,
 *    auto-paused on tab blur and reduced motion, disabled on mobile < 768px).
 */
export default function AmbientBackground({
  className = "",
  showParticles = true,
  variant = "hero",
}: AmbientBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    // Strict Guardrail: Do not initialize particles if user prefers reduced motion or if disabled
    if (shouldReduceMotion || !showParticles) return;

    // Strict Guardrail: Disable on mobile viewports (< 768px) to protect battery & INP
    if (typeof window === "undefined" || window.innerWidth < 768) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId: number | null = null;
    let isPaused = false;
    let width = 0;
    let height = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;

      if (width === 0 || height === 0) return;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transform before scaling
      ctx.scale(dpr, dpr);
    };

    resize();

    // Generate 20 subtle floating particles (18-22 target)
    const particleCount = 20;
    const particles: Particle[] = [];
    const colors = [
      "232, 160, 100", // Warm Amber
      "243, 245, 247", // Soft Off-White
      "167, 176, 188", // Slate
    ];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * (width || 800),
        y: Math.random() * (height || 600),
        vx: (Math.random() - 0.5) * 0.16, // subtle lateral drift
        vy: -0.08 - Math.random() * 0.14, // gentle upward float
        radius: 0.9 + Math.random() * 0.7, // 0.9px - 1.6px
        baseAlpha: 0.14 + Math.random() * 0.18, // 0.14 - 0.32 opacity
        alphaPhase: Math.random() * Math.PI * 2,
        alphaSpeed: 0.01 + Math.random() * 0.02,
        rgb: colors[i % colors.length],
      });
    }

    // Animation Loop
    const render = () => {
      if (isPaused) return;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Update position
        p.x += p.vx;
        p.y += p.vy;
        p.alphaPhase += p.alphaSpeed;

        // Wrap around canvas edges
        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        // Subtle opacity pulsation
        const dynamicAlpha = Math.max(
          0.05,
          p.baseAlpha * (0.75 + 0.25 * Math.sin(p.alphaPhase))
        );

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb}, ${dynamicAlpha.toFixed(3)})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    // Start animation loop
    animationFrameId = requestAnimationFrame(render);

    // Event Listeners: pause on background tab, handle debounced resize
    const handleVisibilityChange = () => {
      if (document.hidden) {
        isPaused = true;
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }
      } else {
        isPaused = false;
        if (!animationFrameId) {
          animationFrameId = requestAnimationFrame(render);
        }
      }
    };

    let resizeTimer: NodeJS.Timeout | null = null;
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
      }, 150);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("resize", handleResize);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (resizeTimer) clearTimeout(resizeTimer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", handleResize);
    };
  }, [shouldReduceMotion, showParticles]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden select-none ${className}`}
    >
      {/* ── Layer A: Pure CSS Radial Gradient Orbs (Compositor Only) ── */}
      {variant === "hero" && (
        <>
          {/* Orb 1: Primary Warm Amber glow */}
          <div
            className="ambient-orb-1 pointer-events-none absolute -top-24 left-1/4 h-[32rem] w-[32rem] sm:h-[42rem] sm:w-[42rem] rounded-full bg-[radial-gradient(circle,_rgba(232,160,100,0.11),_transparent_70%)] blur-3xl"
          />
          {/* Orb 2: Deep Indigo/Violet subtle depth */}
          <div
            className="ambient-orb-2 pointer-events-none absolute top-1/3 -right-20 h-[30rem] w-[30rem] sm:h-[38rem] sm:w-[38rem] rounded-full bg-[radial-gradient(circle,_rgba(99,102,241,0.07),_transparent_70%)] blur-3xl"
          />
          {/* Orb 3: Soft Emerald tint (Axivon Security/Portal brand harmony) */}
          <div
            className="ambient-orb-3 pointer-events-none absolute -bottom-20 left-10 h-[28rem] w-[28rem] sm:h-[36rem] sm:w-[36rem] rounded-full bg-[radial-gradient(circle,_rgba(16,185,129,0.05),_transparent_70%)] blur-3xl"
          />
        </>
      )}

      {variant === "subtle" && (
        <>
          <div
            className="ambient-orb-1 pointer-events-none absolute top-0 left-1/3 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,_rgba(232,160,100,0.07),_transparent_70%)] blur-3xl"
          />
          <div
            className="ambient-orb-2 pointer-events-none absolute bottom-0 right-1/4 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,_rgba(99,102,241,0.05),_transparent_70%)] blur-3xl"
          />
        </>
      )}

      {variant === "accent" && (
        <>
          <div
            className="ambient-orb-1 pointer-events-none absolute -top-10 right-10 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,_rgba(232,160,100,0.10),_transparent_70%)] blur-3xl"
          />
          <div
            className="ambient-orb-3 pointer-events-none absolute -bottom-10 left-10 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,_rgba(16,185,129,0.06),_transparent_70%)] blur-3xl"
          />
        </>
      )}

      {/* ── Layer B: Ultra-Lightweight Ambient Dust Particles Canvas ── */}
      {showParticles && !shouldReduceMotion && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full hidden md:block opacity-90"
        />
      )}
    </div>
  );
}
