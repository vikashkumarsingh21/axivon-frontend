import React from "react";

export type ServiceArtKind = "web" | "erp" | "mobile" | "ai";

/**
 * Lightweight, crisp isometric matte 3D architectural illustrations matching
 * the warm paper (#F6F3EC), forest-slate (#2F4F46), muted copper (#9A5B3A),
 * sand (#DCD4C6), and carbon charcoal (#2B2926) palette.
 * Explicit width/height prevent CLS; zero external requests or WebGL lag.
 */
export function ServiceIsometricArt({ kind }: { kind: ServiceArtKind }) {
  if (kind === "web") {
    return (
      <svg
        width="176"
        height="156"
        viewBox="0 0 176 156"
        fill="none"
        aria-hidden="true"
        className="h-auto w-[156px] sm:w-[172px] shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-1"
      >
        {/* Ground isometric shadow */}
        <polygon points="88,140 156,108 88,76 20,108" fill="#181715" fillOpacity="0.06" />
        {/* Lower routing slab */}
        <polygon points="88,128 148,99 88,70 28,99" fill="#EFECE4" stroke="#C7BEB0" strokeWidth="1" />
        <path d="M58 103 L76 112 L106 98" stroke="#9A5B3A" strokeWidth="1.4" strokeLinecap="round" />
        {/* Copper module node */}
        <g transform="translate(52,102)">
          <polygon points="16,0 32,8 16,16 0,8" fill="#B57553" />
          <polygon points="0,8 16,16 16,24 0,16" fill="#9A5B3A" />
          <polygon points="16,16 32,8 32,16 16,24" fill="#7D4A2F" />
        </g>
        {/* Back forest-slate browser slab */}
        <g transform="translate(26,18)">
          <polygon points="0,24 72,0 72,56 0,80" fill="#2F4F46" stroke="#1E352E" strokeWidth="1" />
          <polygon points="72,0 78,3 78,59 72,56" fill="#1E352E" />
          <polygon points="0,80 72,56 78,59 6,83" fill="#243E37" />
          <circle cx="12" cy="30" r="2.2" fill="#9A5B3A" />
          <circle cx="20" cy="27" r="2.2" fill="#DFD8CC" />
          <circle cx="28" cy="24" r="2.2" fill="#6E8F84" />
          <line x1="12" y1="44" x2="54" y2="30" stroke="#EFECE4" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
          <line x1="12" y1="54" x2="42" y2="44" stroke="#EFECE4" strokeOpacity="0.3" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {/* Front ivory UI panel */}
        <g transform="translate(66,34)">
          <polygon points="0,24 74,0 74,52 0,76" fill="#FBF9F4" stroke="#C5BEB1" strokeWidth="1" />
          <polygon points="74,0 80,3 80,55 74,52" fill="#DDD6C8" />
          <polygon points="0,76 74,52 80,55 6,79" fill="#CCC4B5" />
          <polygon points="10,32 34,24 34,42 10,50" fill="#E7ECE9" stroke="#B7C5BE" strokeWidth="0.8" />
          <polygon points="40,22 64,14 64,36 40,44" fill="#EFECE4" stroke="#D5CEC2" strokeWidth="0.8" />
          <polygon points="10,58 64,40 64,48 10,66" fill="#DFD9CC" />
        </g>
        {/* Code badge */}
        <g transform="translate(106,82)">
          <polygon points="0,12 28,0 28,22 0,34" fill="#E6DDD0" stroke="#BEB3A2" strokeWidth="1" />
          <text x="7" y="21" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#2F4F46" transform="skewY(-22)">&lt;/&gt;</text>
        </g>
      </svg>
    );
  }

  if (kind === "erp") {
    return (
      <svg
        width="176"
        height="156"
        viewBox="0 0 176 156"
        fill="none"
        aria-hidden="true"
        className="h-auto w-[156px] sm:w-[172px] shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-1"
      >
        <polygon points="88,142 162,106 88,70 14,106" fill="#181715" fillOpacity="0.06" />
        {/* Connector lines */}
        <path d="M52 96 L88 114 L124 96 M88 78 L88 114" stroke="#9A5B3A" strokeWidth="1.4" />
        {/* Bottom copper slab */}
        <g transform="translate(68,104)">
          <polygon points="20,0 40,10 20,20 0,10" fill="#B57553" />
          <polygon points="0,10 20,20 20,30 0,20" fill="#9A5B3A" />
          <polygon points="20,20 40,10 40,20 20,30" fill="#7D4A2F" />
        </g>
        {/* Left stacked forest-slate ERP cylinder blocks */}
        <g transform="translate(30,48)">
          <polygon points="22,0 44,11 22,22 0,11" fill="#46685E" />
          <polygon points="0,11 22,22 22,52 0,41" fill="#2F4F46" />
          <polygon points="22,22 44,11 44,41 22,52" fill="#213832" />
          <line x1="5" y1="24" x2="18" y2="30" stroke="#EFECE4" strokeOpacity="0.5" strokeWidth="2" />
          <line x1="5" y1="32" x2="18" y2="38" stroke="#EFECE4" strokeOpacity="0.35" strokeWidth="2" />
        </g>
        {/* Right copper module block */}
        <g transform="translate(104,42)">
          <polygon points="22,0 44,11 22,22 0,11" fill="#B97D5B" />
          <polygon points="0,11 22,22 22,50 0,39" fill="#9A5B3A" />
          <polygon points="22,22 44,11 44,39 22,50" fill="#7A462B" />
          <line x1="5" y1="23" x2="18" y2="29" stroke="#FBF9F4" strokeOpacity="0.6" strokeWidth="2" />
        </g>
        {/* Center tall ivory/slate core */}
        <g transform="translate(66,22)">
          <polygon points="22,0 44,11 22,22 0,11" fill="#FBF9F4" stroke="#C5BEB1" strokeWidth="0.9" />
          <polygon points="0,11 22,22 22,68 0,57" fill="#E5DEC9" stroke="#C5BEB1" strokeWidth="0.7" />
          <polygon points="22,22 44,11 44,57 22,68" fill="#CFC7B8" stroke="#B7AEA0" strokeWidth="0.7" />
          <polygon points="4,22 18,29 18,38 4,31" fill="#2F4F46" />
          <polygon points="4,40 18,47 18,54 4,47" fill="#9A5B3A" />
          <polygon points="26,29 40,22 40,31 26,38" fill="#525754" fillOpacity="0.35" />
        </g>
        {/* Small front-left node */}
        <g transform="translate(28,92)">
          <polygon points="14,0 28,7 14,14 0,7" fill="#46685E" />
          <polygon points="0,7 14,14 14,22 0,15" fill="#2F4F46" />
          <polygon points="14,14 28,7 28,15 14,22" fill="#213832" />
        </g>
        {/* Small front-right node */}
        <g transform="translate(116,92)">
          <polygon points="14,0 28,7 14,14 0,7" fill="#DCD4C6" />
          <polygon points="0,7 14,14 14,22 0,15" fill="#C4B9A6" />
          <polygon points="14,14 28,7 28,15 14,22" fill="#AFA390" />
        </g>
      </svg>
    );
  }

  if (kind === "mobile") {
    return (
      <svg
        width="176"
        height="156"
        viewBox="0 0 176 156"
        fill="none"
        aria-hidden="true"
        className="h-auto w-[156px] sm:w-[172px] shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-1"
      >
        <polygon points="88,142 152,110 88,78 24,110" fill="#181715" fillOpacity="0.06" />
        {/* Floating left connector nodes */}
        <path d="M56 72 L40 80 L40 106 L58 114" stroke="#9A5B3A" strokeWidth="1.3" />
        <g transform="translate(28,74)">
          <polygon points="12,0 24,6 12,12 0,6" fill="#B57553" />
          <polygon points="0,6 12,12 12,18 0,12" fill="#9A5B3A" />
          <polygon points="12,12 24,6 24,12 12,18" fill="#7D4A2F" />
        </g>
        {/* Back forest-slate card */}
        <g transform="translate(76,34)">
          <polygon points="0,20 50,0 50,74 0,94" fill="#2F4F46" />
          <polygon points="50,0 56,3 56,77 50,74" fill="#1F352E" />
        </g>
        {/* Front tilted matte phone body */}
        <g transform="translate(52,16)">
          <polygon points="0,24 54,2 54,96 0,118" fill="#3B3834" stroke="#262421" strokeWidth="1" />
          <polygon points="54,2 62,6 62,100 54,96" fill="#23211E" />
          <polygon points="0,118 54,96 62,100 8,122" fill="#2F2C29" />
          {/* Cream matte UI screen */}
          <polygon points="6,28 48,11 48,88 6,105" fill="#F6F3EC" />
          <polygon points="11,34 43,21 43,40 11,53" fill="#2F4F46" />
          <polygon points="11,59 26,53 26,70 11,76" fill="#E6DDD0" />
          <polygon points="29,51 43,45 43,62 29,68" fill="#9A5B3A" fillOpacity="0.85" />
          <polygon points="11,81 43,68 43,78 11,91" fill="#DFDDD6" />
        </g>
        {/* Small ivory notification badge */}
        <g transform="translate(106,82)">
          <polygon points="0,12 34,0 34,18 0,30" fill="#FBF9F4" stroke="#CFC7B8" strokeWidth="0.9" />
          <line x1="7" y1="15" x2="26" y2="8" stroke="#2F4F46" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      width="176"
      height="156"
      viewBox="0 0 176 156"
      fill="none"
      aria-hidden="true"
      className="h-auto w-[156px] sm:w-[172px] shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-1"
    >
      <polygon points="88,142 158,108 88,74 18,108" fill="#181715" fillOpacity="0.06" />
      {/* Routing lines */}
      <path d="M46 112 L88 130 L132 108 M88 76 L88 106" stroke="#9A5B3A" strokeWidth="1.4" />
      {/* Left copper stack base */}
      <g transform="translate(30,94)">
        <polygon points="18,0 36,9 18,18 0,9" fill="#B57553" />
        <polygon points="0,9 18,18 18,26 0,17" fill="#9A5B3A" />
        <polygon points="18,18 36,9 36,17 18,26" fill="#7D4A2F" />
      </g>
      {/* Right forest-slate compute stack */}
      <g transform="translate(110,80)">
        <polygon points="18,0 36,9 18,18 0,9" fill="#46685E" />
        <polygon points="0,9 18,18 18,32 0,23" fill="#2F4F46" />
        <polygon points="18,18 36,9 36,23 18,32" fill="#1F352E" />
      </g>
      {/* 3D Neural Lattice Hub */}
      <g stroke="#2F4F46" strokeOpacity="0.55" strokeWidth="1.2">
        <line x1="60" y1="36" x2="88" y2="24" />
        <line x1="88" y1="24" x2="116" y2="36" />
        <line x1="60" y1="36" x2="88" y2="54" />
        <line x1="116" y1="36" x2="88" y2="54" />
        <line x1="60" y1="36" x2="60" y2="70" />
        <line x1="116" y1="36" x2="116" y2="70" />
        <line x1="88" y1="54" x2="88" y2="86" />
        <line x1="60" y1="70" x2="88" y2="54" />
        <line x1="116" y1="70" x2="88" y2="54" />
        <line x1="60" y1="70" x2="88" y2="86" />
        <line x1="116" y1="70" x2="88" y2="86" />
      </g>
      {/* Nodes */}
      {[
        { cx: 88, cy: 24, r: 5.5, fill: "#2F4F46" },
        { cx: 60, cy: 36, r: 5, fill: "#9A5B3A" },
        { cx: 116, cy: 36, r: 5, fill: "#2F4F46" },
        { cx: 88, cy: 54, r: 7, fill: "#9A5B3A" },
        { cx: 60, cy: 70, r: 4.5, fill: "#5C5346" },
        { cx: 116, cy: 70, r: 4.5, fill: "#2F4F46" },
        { cx: 88, cy: 86, r: 5.5, fill: "#2F4F46" },
      ].map((n) => (
        <circle key={`${n.cx}-${n.cy}`} cx={n.cx} cy={n.cy} r={n.r} fill={n.fill} stroke="#F6F3EC" strokeWidth="1.5" />
      ))}
    </svg>
  );
}
