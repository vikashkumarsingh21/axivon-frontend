import React from "react";
import type { IndustryEmblemKind } from "@/data/industries-catalog";

/**
 * Crisp 56x56 matte 3D isometric emblems matching #F6F3EC / #2F4F46 / #9A5B3A / #DCD4C6.
 */
export function IndustryIsometricEmblem({ kind }: { kind: IndustryEmblemKind }) {
  if (kind === "education") {
    return (
      <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true" className="h-14 w-14 shrink-0">
        <polygon points="28,48 50,37 28,26 6,37" fill="#181715" fillOpacity="0.07" />
        {/* Classical academy roof */}
        <polygon points="28,8 46,18 28,26 10,18" fill="#46685E" />
        <polygon points="10,18 28,26 28,30 10,22" fill="#2F4F46" />
        <polygon points="28,26 46,18 46,22 28,30" fill="#1F352E" />
        {/* Columns & copper plinth */}
        <rect x="14" y="24" width="4" height="14" fill="#EFECE4" stroke="#BEB5A4" strokeWidth="0.6" />
        <rect x="26" y="28" width="4" height="14" fill="#FBF9F4" stroke="#BEB5A4" strokeWidth="0.6" />
        <rect x="38" y="24" width="4" height="14" fill="#DCD4C6" stroke="#B5AA98" strokeWidth="0.6" />
        <polygon points="28,38 48,29 48,34 28,44 8,34 8,29" fill="#9A5B3A" />
      </svg>
    );
  }

  if (kind === "healthcare") {
    return (
      <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true" className="h-14 w-14 shrink-0">
        <polygon points="28,49 50,38 28,27 6,38" fill="#181715" fillOpacity="0.07" />
        {/* Base platform */}
        <polygon points="28,28 46,37 28,46 10,37" fill="#E6E0D5" stroke="#C5BEB1" strokeWidth="0.8" />
        {/* Isometric medical cross */}
        <g transform="translate(15,10)">
          <polygon points="13,0 26,6 13,12 0,6" fill="#46685E" />
          <polygon points="0,6 13,12 13,30 0,24" fill="#2F4F46" />
          <polygon points="13,12 26,6 26,24 13,30" fill="#1F352E" />
          <polygon points="9,15 17,11 17,19 9,23" fill="#FBF9F4" />
          <circle cx="21" cy="24" r="3.5" fill="#9A5B3A" />
        </g>
      </svg>
    );
  }

  if (kind === "retail") {
    return (
      <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true" className="h-14 w-14 shrink-0">
        <polygon points="28,49 50,38 28,27 6,38" fill="#181715" fillOpacity="0.07" />
        {/* Storefront box */}
        <polygon points="28,12 46,21 28,30 10,21" fill="#EFECE4" stroke="#C5BEB1" strokeWidth="0.8" />
        <polygon points="10,21 28,30 28,44 10,35" fill="#2F4F46" />
        <polygon points="28,30 46,21 46,35 28,44" fill="#1F352E" />
        {/* Awning stripe in muted copper */}
        <polygon points="10,21 28,30 28,34 10,25" fill="#9A5B3A" />
        <polygon points="15,31 23,35 23,41 15,37" fill="#F6F3EC" />
        <polygon points="32,33 42,28 42,34 32,39" fill="#9A5B3A" fillOpacity="0.7" />
      </svg>
    );
  }

  if (kind === "hospitality") {
    return (
      <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true" className="h-14 w-14 shrink-0">
        <polygon points="28,49 50,38 28,27 6,38" fill="#181715" fillOpacity="0.07" />
        {/* Arch gateway */}
        <polygon points="12,18 32,8 44,14 24,24" fill="#B57553" />
        <polygon points="12,18 24,24 24,42 12,36" fill="#9A5B3A" />
        <polygon points="24,24 44,14 44,32 24,42" fill="#7D4A2F" />
        <path d="M29 38V26C29 22 39 18 39 22V34" fill="#2F4F46" />
        {/* Bell dome */}
        <circle cx="18" cy="40" r="6" fill="#DCD4C6" stroke="#ABA190" strokeWidth="0.8" />
        <rect x="12" y="42" width="12" height="3" rx="1.5" fill="#2F4F46" />
      </svg>
    );
  }

  if (kind === "real-estate") {
    return (
      <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true" className="h-14 w-14 shrink-0">
        <polygon points="28,49 50,38 28,27 6,38" fill="#181715" fillOpacity="0.07" />
        {/* Tall slate tower */}
        <polygon points="28,6 42,13 28,20 14,13" fill="#46685E" />
        <polygon points="14,13 28,20 28,44 14,37" fill="#2F4F46" />
        <polygon points="28,20 42,13 42,37 28,44" fill="#1F352E" />
        {/* Window grid */}
        <line x1="18" y1="20" x2="24" y2="23" stroke="#EFECE4" strokeOpacity="0.55" strokeWidth="2" />
        <line x1="18" y1="27" x2="24" y2="30" stroke="#EFECE4" strokeOpacity="0.55" strokeWidth="2" />
        <line x1="18" y1="34" x2="24" y2="37" stroke="#9A5B3A" strokeWidth="2" />
        {/* Low copper annex */}
        <polygon points="34,26 48,33 34,40 28,37" fill="#B57553" />
        <polygon points="34,40 48,33 48,40 34,47" fill="#7D4A2F" />
      </svg>
    );
  }

  return (
    <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true" className="h-14 w-14 shrink-0">
      <polygon points="28,49 50,38 28,27 6,38" fill="#181715" fillOpacity="0.07" />
      {/* Interconnected SaaS cubes */}
      <g transform="translate(8,22)">
        <polygon points="10,0 20,5 10,10 0,5" fill="#B57553" />
        <polygon points="0,5 10,10 10,20 0,15" fill="#9A5B3A" />
        <polygon points="10,10 20,5 20,15 10,20" fill="#7D4A2F" />
      </g>
      <g transform="translate(28,22)">
        <polygon points="10,0 20,5 10,10 0,5" fill="#EFECE4" stroke="#BEB5A4" strokeWidth="0.6" />
        <polygon points="0,5 10,10 10,20 0,15" fill="#DCD4C6" />
        <polygon points="10,10 20,5 20,15 10,20" fill="#C4B9A6" />
      </g>
      <g transform="translate(18,8)">
        <polygon points="10,0 20,5 10,10 0,5" fill="#46685E" />
        <polygon points="0,5 10,10 10,20 0,15" fill="#2F4F46" />
        <polygon points="10,10 20,5 20,15 10,20" fill="#1F352E" />
      </g>
    </svg>
  );
}
