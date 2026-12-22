import React from "react";

/**
 * Lightweight matte isometric 3D engineering desk relief matching the warm
 * alabaster (#F6F3EC), stone (#EFECE4), forest-slate (#2F4F46), and muted
 * copper (#9A5B3A) palette. Explicit width/height prevent CLS; zero external requests.
 */
export function ContactDeskReliefArt() {
  return (
    <svg
      width="220"
      height="196"
      viewBox="0 0 220 196"
      fill="none"
      aria-hidden="true"
      className="h-auto w-full max-w-[220px]"
    >
      {/* Subtle floor shadow */}
      <polygon points="110,178 202,132 110,86 18,132" fill="#181715" fillOpacity="0.06" />

      {/* Floor studio tile */}
      <polygon points="110,168 194,126 110,84 26,126" fill="#EFECE4" stroke="#CCC4B5" strokeWidth="1" />

      {/* Desk legs */}
      <line x1="68" y1="118" x2="68" y2="148" stroke="#7D7366" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="150" y1="116" x2="150" y2="146" stroke="#7D7366" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="110" y1="138" x2="110" y2="162" stroke="#525754" strokeWidth="3.5" strokeLinecap="round" />

      {/* Main matte oak/ivory desk top */}
      <g>
        <polygon points="110,130 176,97 118,68 52,101" fill="#FBF9F4" stroke="#BFB5A4" strokeWidth="1" />
        <polygon points="52,101 110,130 110,138 52,109" fill="#DDD5C6" stroke="#B7AEA0" strokeWidth="0.8" />
        <polygon points="110,130 176,97 176,105 110,138" fill="#C9C0B0" stroke="#B0A798" strokeWidth="0.8" />
      </g>

      {/* Architecture blueprint mat on desk */}
      <polygon points="110,122 144,105 122,94 88,111" fill="#EBF1EE" stroke="#2F4F46" strokeWidth="0.9" />
      <line x1="98" y1="111" x2="122" y2="99" stroke="#2F4F46" strokeWidth="1" strokeDasharray="3 2" />
      <circle cx="114" cy="110" r="2.2" fill="#9A5B3A" />

      {/* Upright matte forest-slate monitor */}
      <g transform="translate(80,44)">
        <polygon points="0,24 52,0 52,36 0,60" fill="#2F4F46" stroke="#1E352E" strokeWidth="1" />
        <polygon points="52,0 57,2.5 57,38.5 52,36" fill="#1E352E" />
        <polygon points="4,26 48,6 48,34 4,54" fill="#EFECE4" />
        {/* Wireframe lines inside monitor */}
        <line x1="10" y1="30" x2="36" y2="18" stroke="#2F4F46" strokeWidth="2" strokeLinecap="round" />
        <line x1="10" y1="38" x2="42" y2="23" stroke="#9A5B3A" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="10" y1="45" x2="28" y2="37" stroke="#525754" strokeOpacity="0.6" strokeWidth="1.6" strokeLinecap="round" />
        {/* Stand */}
        <line x1="26" y1="49" x2="26" y2="59" stroke="#525754" strokeWidth="3.5" strokeLinecap="round" />
      </g>

      {/* Matte copper desk lamp */}
      <g>
        <ellipse cx="152" cy="96" rx="8" ry="4" fill="#9A5B3A" />
        <path d="M152 94 L162 68 L142 58" stroke="#7D4A2F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <polygon points="134,54 148,50 144,64 130,62" fill="#2F4F46" stroke="#1E352E" strokeWidth="0.8" />
        <circle cx="137" cy="63" r="3" fill="#E6CFAF" />
      </g>

      {/* Open notebook on left */}
      <polygon points="78,108 94,100 84,95 68,103" fill="#FFFFFF" stroke="#B7AEA0" strokeWidth="0.8" />
      <line x1="74" y1="103" x2="86" y2="97" stroke="#7D4A2F" strokeWidth="1" />

      {/* Minimal drafting stool */}
      <g transform="translate(114,140)">
        <ellipse cx="14" cy="4" rx="14" ry="7" fill="#525754" />
        <ellipse cx="14" cy="2" rx="14" ry="7" fill="#6D726E" />
        <line x1="14" y1="9" x2="14" y2="28" stroke="#3F4240" strokeWidth="2.6" />
        <line x1="4" y1="28" x2="24" y2="28" stroke="#3F4240" strokeWidth="2.2" strokeLinecap="round" />
      </g>

      {/* Small potted plant */}
      <g transform="translate(50,76)">
        <polygon points="6,14 18,14 16,24 8,24" fill="#9A5B3A" />
        <path d="M12 14 C8 6 4 6 6 2 C10 2 12 8 12 14 Z" fill="#2F4F46" />
        <path d="M12 14 C16 6 20 6 18 2 C14 2 12 8 12 14 Z" fill="#46685E" />
      </g>
    </svg>
  );
}
