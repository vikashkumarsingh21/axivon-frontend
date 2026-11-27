"use client";

import React, { useRef, useCallback } from "react";
import * as m from "framer-motion/m";
import { useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import {
  ShieldCheck,
  FileText,
  Receipt,
  Radio,
  Layers,
  Check,
} from "lucide-react";

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const SPRING_CONFIG = {
  stiffness: 150,
  damping: 22,
  mass: 0.85,
};

export const Login3DShowcase: React.FC = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion() ?? false;

  // Raw motion values updated directly on pointer move (zero React re-renders)
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  // Smooth spring-damped 3D tilt angles
  const rotateX = useSpring(rawRotateX, SPRING_CONFIG);
  const rotateY = useSpring(rawRotateY, SPRING_CONFIG);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (prefersReduced || !stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      // Normalize cursor coordinates to [-1, 1]
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;

      const clampedX = Math.max(-1, Math.min(1, nx));
      const clampedY = Math.max(-1, Math.min(1, ny));

      // rotateX: [-8deg, 8deg], rotateY: [-10deg, 10deg]
      rawRotateX.set(-clampedY * 8);
      rawRotateY.set(clampedX * 10);
    },
    [prefersReduced, rawRotateX, rawRotateY]
  );

  const handleMouseLeave = useCallback(() => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  }, [rawRotateX, rawRotateY]);

  return (
    <aside
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Axivon 3D Architectural Workspace"
      className="hidden lg:flex lg:col-span-7 lg:h-full lg:overflow-hidden relative flex-col justify-between overflow-hidden bg-[#0B0C0E] text-[#F8F8F7] px-8 xl:px-14 py-6 select-none"
    >
      {/* ── Studio Architectural Environment ────────────────────── */}
      {/* Neutral warm-white studio overhead & top-left spotlight (zero neon/blue) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_52%_at_36%_-4%,rgba(248,248,247,0.075),transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_75%,rgba(255,255,255,0.02),transparent_60%)]"
      />

      {/* Tilted 3D Floor Perspective Grid (rotateX(65deg)) receding into darkness */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-20%] bottom-[-18%] h-[62%] overflow-hidden"
        style={{ perspective: "900px" }}
      >
        <div
          className="w-full h-full bg-[linear-gradient(to_right,rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.055)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_68%_65%_at_50%_45%,black_15%,transparent_80%)]"
          style={{
            transform: "rotateX(65deg)",
            transformOrigin: "center top",
          }}
        />
      </div>

      {/* ── Top Architectural Bar ───────────────────────────────── */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/[0.07] pb-3.5 shrink-0">
        <div className="inline-flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rounded-full bg-neutral-400" />
          <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-neutral-400">
            AXIVON TECHNOLOGIES · UNIFIED PORTAL
          </span>
        </div>
        <span className="text-[11px] font-mono text-neutral-500">
          STUDIO MATTE · 3D WORKSPACE
        </span>
      </div>

      {/* ── Editorial Headline + Interactive 3D Stage ───────────── */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-2 min-h-0">
        {/* Crisp Editorial Headline */}
        <m.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReduced ? 0 : 0.26,
            ease: EASE_OUT_EXPO,
          }}
          className="w-full max-w-[560px] text-left mb-7 xl:mb-10"
        >
          <h2 className="text-2xl xl:text-[34px] font-semibold tracking-tight text-[#F8F8F7] leading-[1.15]">
            Built for teams and clients who ship on time.
          </h2>
          <p className="mt-2.5 text-sm text-neutral-400 leading-relaxed max-w-lg">
            Track project milestones, review contracts, manage invoices, and
            collaborate in one secure environment.
          </p>
        </m.div>

        {/* Perspective 1200px Stage */}
        <div
          className="relative w-full max-w-[520px] px-4 xl:px-6 my-1"
          style={{ perspective: "1200px" }}
        >
          {/* Idle Breathing Float Wrapper (±4px, 6s ease-in-out infinite) */}
          <m.div
            animate={
              prefersReduced
                ? undefined
                : {
                    y: [-4, 4, -4],
                  }
            }
            transition={
              prefersReduced
                ? undefined
                : {
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Mouse-Tracked 3D Tilt Assembly */}
            <m.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReduced ? 0 : 0.28,
                ease: EASE_OUT_EXPO,
              }}
              style={{
                rotateX: prefersReduced ? 0 : rotateX,
                rotateY: prefersReduced ? 0 : rotateY,
                transformStyle: "preserve-3d",
              }}
              className="relative mx-auto w-full"
            >
              {/* ── Layer 1: Base Slab (translateZ(20px)) ───────── */}
              <div
                style={{ transform: "translateZ(20px)", transformStyle: "preserve-3d" }}
                className="relative rounded-2xl bg-[#111216] border border-white/[0.08] p-6 xl:p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_1px_0_0_rgba(255,255,255,0.06),0_34px_75px_-18px_rgba(0,0,0,0.9),0_14px_30px_-10px_rgba(0,0,0,0.7)]"
              >
                {/* Engraved-style hairline grid on base slab */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-[linear-gradient(to_right,rgba(255,255,255,0.024)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.024)_1px,transparent_1px)] bg-[size:28px_28px]"
                />

                {/* Realistic cast shadow zones from floating upper cards onto base slab */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 right-3 w-52 h-24 rounded-xl bg-black/55 blur-xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 left-3 w-56 h-24 rounded-xl bg-black/60 blur-xl"
                />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#1A1C22] border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] flex items-center justify-center text-neutral-300">
                        <Layers className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-neutral-400">
                        AXIVON WORKSPACE · UNIFIED ENGINE
                      </span>
                    </div>
                  </div>

                  {/* Minimal Live Delivery Progress */}
                  <div className="mt-7 mb-9 rounded-xl bg-[#0D0E12] border border-white/[0.06] p-4 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]">
                    <div className="flex items-center justify-between gap-3 mb-2.5">
                      <span className="text-xs font-medium text-neutral-200">
                        Milestone Pipeline
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#1A1C22] border border-white/[0.09] px-2 py-0.5 text-[11px] font-mono text-[#F8F8F7]">
                        <Check className="w-3 h-3 text-neutral-300" />
                        03 / 03 Production Ready
                      </span>
                    </div>

                    {/* Recessed track + warm ivory matte bar */}
                    <div className="h-2 w-full rounded-full bg-black/60 border border-white/[0.05] overflow-hidden p-[1px]">
                      <div className="h-full w-full rounded-full bg-[#F8F8F7]" />
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[10.5px] font-mono text-neutral-500">
                      <span>01 Architecture</span>
                      <span>02 Integration</span>
                      <span className="text-neutral-200">03 Release</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Layer 2: Mid-Float Card (translateZ(65px), top-right) ── */}
              <div
                style={{ transform: "translateZ(65px)", transformStyle: "preserve-3d" }}
                className="absolute -top-9 -right-3 xl:-right-7 w-[240px] xl:w-[262px] rounded-xl bg-[#1A1C22] border border-white/[0.11] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.20),inset_1px_0_0_rgba(255,255,255,0.08),0_26px_48px_-12px_rgba(0,0,0,0.82),0_10px_20px_-6px_rgba(0,0,0,0.65)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="w-7 h-7 rounded-md bg-[#111216] border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] flex items-center justify-center text-[#F8F8F7]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-neutral-400">
                    MSME Verified
                  </span>
                </div>

                <div className="mt-3">
                  <p className="text-[13px] font-semibold text-[#F8F8F7] tracking-tight">
                    Zero-Trust RBAC
                  </p>
                  <p className="mt-1 font-mono text-[10.5px] text-neutral-300 bg-[#111216] border border-white/[0.08] rounded-md px-2 py-1 inline-block shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
                    UDYAM-BR-37-0082493
                  </p>
                </div>
              </div>

              {/* ── Layer 3: Front-Float Card (translateZ(105px), bottom-left) ── */}
              <div
                style={{ transform: "translateZ(105px)", transformStyle: "preserve-3d" }}
                className="absolute -bottom-10 -left-3 xl:-left-7 w-[248px] xl:w-[272px] rounded-xl bg-[#181A20] border border-white/[0.13] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_1px_0_0_rgba(255,255,255,0.10),0_32px_58px_-14px_rgba(0,0,0,0.9),0_12px_22px_-6px_rgba(0,0,0,0.7)]"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between rounded-lg bg-[#111216] border border-white/[0.07] px-3 py-1.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]">
                    <span className="inline-flex items-center gap-2 text-xs text-neutral-200">
                      <FileText className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Contracts</span>
                    </span>
                    <span className="text-[10.5px] font-mono text-neutral-300">
                      Signed
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-[#111216] border border-white/[0.07] px-3 py-1.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]">
                    <span className="inline-flex items-center gap-2 text-xs text-neutral-200">
                      <Receipt className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Invoices</span>
                    </span>
                    <span className="text-[10.5px] font-mono text-neutral-300">
                      Synced
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-[#111216] border border-white/[0.07] px-3 py-1.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]">
                    <span className="inline-flex items-center gap-2 text-xs text-neutral-200">
                      <Radio className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Live Portal</span>
                    </span>
                    <span className="text-[10.5px] font-mono text-[#F8F8F7]">
                      Active
                    </span>
                  </div>
                </div>
              </div>
            </m.div>
          </m.div>
        </div>
      </div>

      {/* ── Bottom Architectural Strip (cleared from bottom-right ChatWidget) ── */}
      <div className="relative z-10 flex items-center justify-between border-t border-white/[0.07] pt-3.5 pr-56 text-[11px] font-mono text-neutral-500 shrink-0">
        <span>256-BIT TLS · AUDIT LOGGED</span>
        <span>MSME REGISTERED · INDIA</span>
      </div>
    </aside>
  );
};
