"use client";
import { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";

interface EpButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  isLoading?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}

const variantClasses = {
  primary:
    "bg-[#F4F4F5] hover:bg-white text-[#09090B] font-medium shadow-xs active:scale-[0.98] border border-transparent",
  secondary:
    "bg-[#18191D] hover:bg-[#22242A] border border-white/[0.08] text-neutral-200 font-medium shadow-xs active:scale-[0.98]",
  outline:
    "bg-transparent hover:bg-[#18191D] border border-white/[0.08] text-neutral-200 hover:text-white font-medium active:scale-[0.98]",
  ghost:
    "text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#18191D] font-medium active:scale-[0.98]",
  danger:
    "bg-[#F87171]/10 hover:bg-[#F87171]/20 text-[#F87171] border border-[#F87171]/20 font-medium active:scale-[0.98]",
};

const sizeClasses = {
  sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
  md: "px-4 py-2 text-xs rounded-lg gap-2",
  lg: "px-5 py-2.5 text-sm rounded-lg gap-2",
};

export function EpButton({
  variant = "primary",
  size = "md",
  loading,
  isLoading,
  icon,
  children,
  disabled,
  className = "",
  ...props
}: EpButtonProps) {
  const isSpinning = loading || isLoading;
  return (
    <button
      disabled={disabled || isSpinning}
      className={`inline-flex items-center justify-center transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {isSpinning ? <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" /> : icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </button>
  );
}
