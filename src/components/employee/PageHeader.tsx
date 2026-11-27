"use client";
import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  icon?: any;
}

export function PageHeader({ title, subtitle, action, icon: Icon }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-white/[0.07]">
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="w-9 h-9 rounded-lg bg-[#18191D] border border-white/[0.08] flex items-center justify-center text-[#F4F4F5] shrink-0 shadow-xs">
              <Icon className="w-4 h-4 text-neutral-300" />
            </div>
          )}
          <h1 className="text-2xl sm:text-[28px] font-semibold text-[#F4F4F5] tracking-tight leading-tight">
            {title}
          </h1>
        </div>
        {subtitle && <p className="text-xs sm:text-sm text-[#A1A1AA]">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
