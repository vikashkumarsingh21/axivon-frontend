"use client";

import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

interface LiveClockBadgeProps {
  variant?: "default" | "matte" | "subtle";
  showSeconds?: boolean;
  showDate?: boolean;
  className?: string;
}

/**
 * Enterprise Live Real-Time Clock Component
 * Displays accurate live local system time formatted with AM/PM and optional calendar date.
 * Designed with Matte Obsidian styling and glowing emerald live status indicator.
 */
export function LiveClockBadge({
  variant = "matte",
  showSeconds = true,
  showDate = false,
  className = "",
}: LiveClockBadgeProps) {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setMounted(true);
    setNow(new Date());

    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!mounted || !now) {
    // Render matching placeholder to avoid hydration mismatch layout shift
    return (
      <div
        className={`hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-white/[0.08] bg-[#0B0C0E] text-neutral-500 text-xs font-mono select-none ${className}`}
        aria-hidden="true"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/40 animate-pulse" />
        <Clock className="w-3.5 h-3.5 opacity-40" />
        <span>--:--:-- --</span>
      </div>
    );
  }

  // Format time: "01:45:22 PM"
  const hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  const displayHours = String(hours % 12 || 12).padStart(2, "0");

  // Format date: "Fri, 27 Nov"
  const dateStr = now.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return (
    <div
      className={`hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-mono select-none transition-all duration-150 shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)] ${
        variant === "matte"
          ? "bg-[#0B0C0E] border-white/[0.09] text-neutral-200"
          : "bg-[#141820] border-[#29313B] text-neutral-200"
      } ${className}`}
      title={`Live System Clock (${dateStr})`}
    >
      {/* Live Pulsing Emerald Beacon */}
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
      </span>

      <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />

      {showDate && (
        <>
          <span className="text-neutral-400 hidden xl:inline font-sans text-[11px] font-medium">
            {dateStr}
          </span>
          <span className="text-white/20 hidden xl:inline" aria-hidden="true">
            •
          </span>
        </>
      )}

      {/* Live Time */}
      <div className="flex items-baseline gap-1 font-semibold text-[12px] tracking-wide text-neutral-100">
        <span>
          {displayHours}:{minutes}
        </span>
        {showSeconds && (
          <span className="text-[10px] text-neutral-400 font-normal">
            :{seconds}
          </span>
        )}
        <span className="text-[10px] uppercase font-bold text-neutral-400 ml-0.5">
          {ampm}
        </span>
      </div>
    </div>
  );
}

export default LiveClockBadge;
