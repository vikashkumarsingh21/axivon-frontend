"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings, Sliders, ShieldAlert, Zap, Bot } from "lucide-react";

export function SettingsTabs() {
  const pathname = usePathname();

  const tabs = [
    {
      name: "System Settings",
      href: "/admin/settings",
      icon: Settings,
      active: pathname === "/admin/settings",
    },
    {
      name: "App Config",
      href: "/admin/settings/app",
      icon: Sliders,
      active: pathname === "/admin/settings/app",
    },
    {
      name: "Privileged Accounts",
      href: "/admin/settings/privileged-accounts",
      icon: ShieldAlert,
      active: pathname === "/admin/settings/privileged-accounts",
    },
    {
      name: "Automation",
      href: "/admin/automations",
      icon: Zap,
      active: pathname === "/admin/automations",
    },
    {
      name: "AI Knowledge Base",
      href: "/admin/ai/knowledge",
      icon: Bot,
      active: pathname === "/admin/ai/knowledge",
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
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-150 ${
              tab.active
                ? "bg-white/[0.08] text-white border border-white/[0.12]"
                : "text-neutral-400 hover:text-white hover:bg-white/[0.04] border border-transparent"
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
