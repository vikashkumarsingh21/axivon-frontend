"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LineChart, Activity, FileSpreadsheet } from "lucide-react";

export function AnalyticsTabs() {
  const pathname = usePathname();

  const tabs = [
    {
      name: "BI Dashboard",
      href: "/admin/analytics",
      icon: LineChart,
      active: pathname === "/admin/analytics",
    },
    {
      name: "CRM Analytics",
      href: "/admin/crm/dashboard",
      icon: Activity,
      active: pathname === "/admin/crm/dashboard",
    },
    {
      name: "Reports Centre",
      href: "/admin/reports",
      icon: FileSpreadsheet,
      active: pathname === "/admin/reports",
    },
  ];

  return (
    <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3 mb-6 overflow-x-auto scrollbar-none">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <Link
            key={tab.name}
            href={tab.href}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
              tab.active
                ? "bg-white/[0.08] text-white border border-white/[0.12] shadow-xs"
                : "text-neutral-400 hover:text-white hover:bg-white/[0.03] border border-transparent"
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${tab.active ? "text-white" : "text-neutral-400"}`} />
            <span>{tab.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
