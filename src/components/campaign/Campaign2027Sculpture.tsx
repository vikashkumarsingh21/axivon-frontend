"use client";

import React from "react";
import styles from "./Campaign2027Sculpture.module.css";

export type SculptureTrackKey =
  | "business-website-development"
  | "custom-software-erp"
  | "ai-business-automation";

interface Campaign2027SculptureProps {
  activeSlug: string;
  onSelectTrack: (slug: SculptureTrackKey) => void;
}

const CALLOUTS: readonly {
  slug: SculptureTrackKey;
  eyebrow: string;
  label: string;
  detail: string;
  positionClass: string;
}[] = [
  {
    slug: "business-website-development",
    eyebrow: "OFFER // 01 WEB SYSTEMS",
    label: "Business Web — ₹15,000",
    detail: "Starting · ₹7,999 Starter",
    positionClass: "sm:top-[16%] sm:left-0",
  },
  {
    slug: "custom-software-erp",
    eyebrow: "OFFER // 02 ENTERPRISE ERP",
    label: "Custom ERP — Scoped",
    detail: "From ₹50,000+ Roadmap",
    positionClass: "sm:top-[32%] sm:right-0",
  },
  {
    slug: "ai-business-automation",
    eyebrow: "OFFER // 03 APPLIED AI",
    label: "Applied AI — Pilot",
    detail: "From ₹15,000+ Workflow",
    positionClass: "sm:bottom-[10%] sm:right-0",
  },
];

/**
 * Interactive matte architectural 2027 milestone sculpture matching the warm
 * alabaster (#F6F3EC), stone (#EFECE4), forest-slate (#2F4F46), and muted
 * copper (#9A5B3A) palette. Pure inline SVG + CSS; zero WebGL or layout shift.
 */
export function Campaign2027Sculpture({
  activeSlug,
  onSelectTrack,
}: Campaign2027SculptureProps) {
  const isWeb = activeSlug === "business-website-development";
  const isErp = activeSlug === "custom-software-erp";
  const isAi = activeSlug === "ai-business-automation";

  return (
    <div
      className={`${styles.stage} relative w-full overflow-hidden border border-[#DFDDD6] p-4 sm:p-6`}
      aria-label="Interactive 2027 technology delivery milestone diagram"
    >
      {/* Blueprint corner annotations */}
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-[#525754]">
        <span>AXV-2027 // CAMPAIGN_PROSPECTUS</span>
        <span className="hidden sm:inline">Q1 2027 DELIVERY</span>
      </div>

      {/* Central Isometric 2027 Architectural Sculpture */}
      <div className="relative mx-auto mt-3 flex min-h-[270px] max-w-[560px] items-center justify-center sm:min-h-[348px]">
        <svg
          width="420"
          height="330"
          viewBox="0 0 420 330"
          fill="none"
          role="img"
          aria-label="Matte isometric 2027 stacked sculpture connecting Web Systems, Enterprise ERP, and Applied AI"
          className="h-auto w-full max-w-[390px] sm:translate-x-[-4%]"
        >
          {/* Faint isometric ground grid lines */}
          <g stroke="#C8C0B2" strokeOpacity="0.45" strokeWidth="0.8">
            <path d="M210 310 L390 220 L210 130 L30 220 Z" />
            <path d="M120 265 L300 175 M165 287.5 L345 197.5 M75 242.5 L255 152.5" />
            <path d="M300 265 L120 175 M255 287.5 L75 197.5 M345 242.5 L165 152.5" />
          </g>

          {/* Soft matte ground shadow */}
          <polygon points="210,302 356,229 210,156 64,229" fill="#181715" fillOpacity="0.065" />

          {/* Base Slab (03 // Applied AI Layer) */}
          <g
            className={`${styles.slab} ${isAi ? styles.slabActive : ""}`}
            opacity={isAi || !isWeb && !isErp ? 1 : 0.92}
            onClick={() => onSelectTrack("ai-business-automation")}
            style={{ cursor: "pointer" }}
          >
            <polygon points="210,282 346,214 210,146 74,214" fill="#EFECE4" stroke="#BFB5A4" strokeWidth="1" />
            <polygon points="74,214 210,282 210,295 74,227" fill="#DDD5C6" stroke="#B7AEA0" strokeWidth="0.8" />
            <polygon points="210,282 346,214 346,227 210,295" fill="#C9C0B0" stroke="#B0A798" strokeWidth="0.8" />
            {/* Forest-slate circuit traces on base slab */}
            <path
              d="M126 218 L158 234 L210 208 L244 225"
              stroke={isAi ? "#2F4F46" : "#6D7C76"}
              strokeWidth={isAi ? "2.4" : "1.8"}
              strokeLinecap="round"
            />
            <circle cx="126" cy="218" r="3.2" fill="#2F4F46" />
            <circle cx="244" cy="225" r="3.2" fill="#9A5B3A" />
            {/* Mini forest-slate AI module pads */}
            <g transform="translate(114,226)">
              <polygon points="16,0 32,8 16,16 0,8" fill="#46685E" />
              <polygon points="0,8 16,16 16,24 0,16" fill="#2F4F46" />
              <polygon points="16,16 32,8 32,16 16,24" fill="#213832" />
            </g>
          </g>

          {/* Mid Slab (02 // Enterprise ERP Layer) */}
          <g
            className={`${styles.slab} ${isErp ? styles.slabActive : ""}`}
            onClick={() => onSelectTrack("custom-software-erp")}
            style={{ cursor: "pointer" }}
          >
            <polygon points="210,218 326,160 210,102 94,160" fill="#E6E0D5" stroke="#B9B0A1" strokeWidth="1" />
            <polygon points="94,160 210,218 210,229 94,171" fill="#D5CCC0" stroke="#B0A798" strokeWidth="0.8" />
            <polygon points="210,218 326,160 326,171 210,229" fill="#C2B9AA" stroke="#A89F90" strokeWidth="0.8" />
            {/* Copper ERP node cubes */}
            <g transform="translate(132,148)">
              <polygon points="14,0 28,7 14,14 0,7" fill="#B57553" />
              <polygon points="0,7 14,14 14,24 0,17" fill="#9A5B3A" />
              <polygon points="14,14 28,7 28,17 14,24" fill="#7D4A2F" />
            </g>
            <g transform="translate(248,132)">
              <polygon points="16,0 32,8 16,16 0,8" fill="#46685E" />
              <polygon points="0,8 16,16 16,26 0,18" fill="#2F4F46" />
              <polygon points="16,16 32,8 32,18 16,26" fill="#213832" />
            </g>
            {/* Horizontal ledger slots */}
            <polygon points="170,176 206,158 228,169 192,187" fill={isErp ? "#2F4F46" : "#EFECE4"} stroke="#A89F90" strokeWidth="0.8" />
          </g>

          {/* Upper Slab (01 // Web Systems Layer) */}
          <g
            className={`${styles.slab} ${isWeb ? styles.slabActive : ""}`}
            onClick={() => onSelectTrack("business-website-development")}
            style={{ cursor: "pointer" }}
          >
            <polygon points="210,152 314,100 210,48 106,100" fill="#FBF9F4" stroke="#C5BEB1" strokeWidth="1" />
            <polygon points="106,100 210,152 210,162 106,110" fill="#DFD8CB" stroke="#B7AEA0" strokeWidth="0.8" />
            <polygon points="210,152 314,100 314,110 210,162" fill="#CCC3B4" stroke="#AEA595" strokeWidth="0.8" />
            {/* Mini browser bar */}
            <polygon
              points="186,88 264,49 282,58 204,97"
              fill={isWeb ? "#2F4F46" : "#E5DEC9"}
              stroke="#B7AEA0"
              strokeWidth="0.8"
            />
          </g>

          {/* Sculptural Matte Extruded "20" on Upper Slab */}
          <g
            className={`${styles.slab} ${isWeb ? styles.slabActive : ""}`}
            onClick={() => onSelectTrack("business-website-development")}
            style={{ cursor: "pointer" }}
          >
            {/* Back extrusion shadow for "20" */}
            <text
              x="160"
              y="108"
              fontFamily='Georgia, "Times New Roman", serif'
              fontSize="76"
              fontWeight="700"
              letterSpacing="-2"
              fill="#C7BEB0"
              transform="matrix(0.92 -0.34 0 0.96 20 82)"
            >
              20
            </text>
            <text
              x="154"
              y="103"
              fontFamily='Georgia, "Times New Roman", serif'
              fontSize="76"
              fontWeight="700"
              letterSpacing="-2"
              fill="#FBF9F4"
              stroke={isWeb ? "#2F4F46" : "#8F8577"}
              strokeWidth="2.2"
              transform="matrix(0.92 -0.34 0 0.96 20 82)"
            >
              20
            </text>
          </g>

          {/* Sculptural Matte Extruded "27" on Lower/Mid Slab */}
          <g
            className={`${styles.slab} ${isErp || isAi ? styles.slabActive : ""}`}
            onClick={() => onSelectTrack("custom-software-erp")}
            style={{ cursor: "pointer" }}
          >
            {/* Back extrusion shadow for "27" */}
            <text
              x="198"
              y="220"
              fontFamily='Georgia, "Times New Roman", serif'
              fontSize="78"
              fontWeight="700"
              letterSpacing="-2"
              fill="#B9B0A0"
              transform="matrix(0.92 -0.34 0 0.96 22 104)"
            >
              27
            </text>
            <text
              x="192"
              y="215"
              fontFamily='Georgia, "Times New Roman", serif'
              fontSize="78"
              fontWeight="700"
              letterSpacing="-2"
              fill="#EFECE4"
              stroke={isErp ? "#2F4F46" : isAi ? "#9A5B3A" : "#7D7366"}
              strokeWidth="2.2"
              transform="matrix(0.92 -0.34 0 0.96 22 104)"
            >
              27
            </text>
          </g>

          {/* Matte Copper Routing Conduits */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M210 48 L210 28 L272 59 L272 102"
              stroke="#9A5B3A"
              strokeWidth={isWeb ? "2.6" : "1.8"}
            />
            <path
              d="M114 148 L88 161 L88 214 L114 227"
              stroke="#9A5B3A"
              strokeWidth={isAi ? "2.6" : "1.8"}
            />
            <path
              d="M306 168 L334 182 L334 224"
              stroke="#9A5B3A"
              strokeWidth={isErp ? "2.6" : "1.8"}
            />
            <circle cx="210" cy="48" r="3" fill="#9A5B3A" />
            <circle cx="272" cy="102" r="3" fill="#2F4F46" />
            <circle cx="334" cy="224" r="3" fill="#9A5B3A" />
          </g>

          {/* Vertical structural support pins */}
          <g stroke="#B4AA9A" strokeWidth="1.2" strokeDasharray="3 3">
            <line x1="128" y1="122" x2="128" y2="206" />
            <line x1="292" y1="122" x2="292" y2="206" />
          </g>
        </svg>

        {/* Floating Matte Offer Callouts (desktop absolute, mobile stacked below) */}
        <div className="hidden sm:block">
          {CALLOUTS.map((item) => {
            const active = activeSlug === item.slug;
            return (
              <button
                key={item.slug}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectTrack(item.slug)}
                className={`${styles.callout} absolute ${item.positionClass} rounded-lg border px-3 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4F46] ${
                  active
                    ? "border-[#2F4F46] bg-[#FFFFFF]"
                    : "border-[#DDD6C8] bg-[#FFFFFF]/95 hover:border-[#9A5B3A]"
                }`}
              >
                <span className="block font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-[#7D4A2F]">
                  {item.eyebrow}
                </span>
                <span className="mt-0.5 block text-[11px] font-semibold text-[#181715]">
                  {item.label}
                </span>
                <span className="block font-mono text-[9px] text-[#525754]">
                  {item.detail}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Compact Offer Callouts */}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:hidden">
        {CALLOUTS.map((item) => {
          const active = activeSlug === item.slug;
          return (
            <button
              key={item.slug}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectTrack(item.slug)}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs ${
                active
                  ? "border-[#2F4F46] bg-[#FFFFFF]"
                  : "border-[#DDD6C8] bg-[#FFFFFF]"
              }`}
            >
              <span className="font-semibold text-[#181715]">{item.label}</span>
              <span className="font-mono text-[10px] text-[#7D4A2F]">{item.detail}</span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-[#525754]">
        Fig. 01 — 2027 Technology Delivery Milestone
      </p>
    </div>
  );
}
