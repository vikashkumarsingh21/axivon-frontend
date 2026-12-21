"use client";

import { useState } from "react";
import Image from "next/image";
import { X, RotateCcw, Sparkles, AlertTriangle, ShieldCheck } from "lucide-react";
import { AIRole } from "@/lib/ai/types";

interface ChatHeaderProps {
  onClose: () => void;
  onReset?: () => void;
  botName?: string;
  role?: AIRole;
  isOnline?: boolean;
}

export function ChatHeader({
  onClose,
  onReset,
  botName = "Axivon Support",
  role = "GUEST",
  isOnline = true,
}: ChatHeaderProps) {
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const handleConfirmReset = () => {
    setShowConfirmReset(false);
    if (onReset) onReset();
  };

  // Map active role to human executive badge label
  const getRoleBadge = (r: AIRole) => {
    switch (r) {
      case "ADMIN":
      case "FOUNDER":
      case "CO_FOUNDER":
        return {
          label: "Executive Co-Pilot",
          color: "text-[#D6B779] bg-[#D6B779]/10 border-[#D6B779]/30",
        };
      case "CLIENT":
        return {
          label: "Client Concierge",
          color: "text-[#6D28D9] bg-[#6D28D9]/10 border-[#6D28D9]/30",
        };
      case "EMPLOYEE":
      case "MANAGER":
      case "HR":
        return {
          label: "Team Ops",
          color: "text-blue-400 bg-blue-500/10 border-blue-500/30",
        };
      case "GUEST":
      default:
        return {
          label: "Project Inquiry",
          color: "text-[#e8a064] bg-[#e8a064]/10 border-[#e8a064]/30",
        };
    }
  };

  const badge = getRoleBadge(role);

  return (
    <div className="relative flex shrink-0 items-center justify-between border-b border-[#262D37] bg-[#11151A] px-4 py-3 sm:px-5 sm:py-3.5 sm:rounded-t-2xl z-20">
      {/* Identity & Status */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#171C23] border border-[#262D37] shadow-xs">
          {!logoError ? (
            <Image
              src="/assets/logo/logo-icon.png"
              alt="Axivon Technologies"
              width={20}
              height={20}
              className="h-5 w-5 object-contain"
              onError={() => setLogoError(true)}
            />
          ) : (
            <Sparkles className="h-4 w-4 text-[#10B981]" />
          )}
          {isOnline && (
            <span
              className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5 rounded-full bg-[#10B981] ring-2 ring-[#11151A]"
              title="Online and operational"
              aria-label="Online"
            />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-[#F3F5F7] tracking-tight truncate">
              {botName}
            </h3>
            <span
              className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border ${badge.color}`}
            >
              {badge.label}
            </span>
          </div>
          <p className="text-[11px] font-medium text-[#7D8795] truncate flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden />
            Axivon Technologies • AI Systems
          </p>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-1 shrink-0">
        {onReset && (
          <div className="relative">
            <button
              onClick={() => setShowConfirmReset((v) => !v)}
              aria-label="Reset Conversation"
              title="Reset conversation"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#7D8795] hover:bg-[#1B212A] hover:text-[#F3F5F7] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#6D28D9]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            {/* Confirm Reset Popover */}
            {showConfirmReset && (
              <div className="absolute right-0 top-10 z-30 w-56 rounded-xl border border-[#262D37] bg-[#14181F] p-3 shadow-xl">
                <div className="flex items-start gap-2 mb-2 text-xs text-[#F3F5F7]">
                  <AlertTriangle className="h-4 w-4 text-[#D6B779] shrink-0 mt-0.5" />
                  <span>Clear conversation history and restart session?</span>
                </div>
                <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#262D37]">
                  <button
                    onClick={() => setShowConfirmReset(false)}
                    className="px-2 py-1 text-[11px] font-medium text-[#7D8795] hover:text-[#F3F5F7] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmReset}
                    className="px-2.5 py-1 rounded-md bg-red-500/15 border border-red-500/30 text-[11px] font-semibold text-red-400 hover:bg-red-500/25 transition-colors"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <button
          onClick={onClose}
          aria-label="Close Assistant"
          title="Close"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#7D8795] hover:bg-[#1B212A] hover:text-[#F3F5F7] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#6D28D9]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
