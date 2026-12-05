"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  Key,
  UserCheck,
  Mail,
} from "lucide-react";
import { AccountProfileSettings } from "@/components/portal/AccountProfileSettings";
import { ExecutiveSecuritySettings } from "@/components/portal/ExecutiveSecuritySettings";
import { PrivilegedAccountManager } from "@/components/portal/PrivilegedAccountManager";
import { AdminEmailSettings } from "@/components/portal/AdminEmailSettings";
import { SettingsTabs } from "@/components/admin/SettingsTabs";

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<"security" | "profile" | "password" | "privileged-accounts" | "email">("profile");

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24">
      <SettingsTabs />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="w-3.5 h-3.5" />
              Platform Security
            </span>
            <span className="text-xs font-mono text-[#566171]">AXIVON ONE OS</span>
          </div>
          <h1 className="text-2xl font-bold text-[#F3F5F7] tracking-tight">System Settings & Security</h1>
          <p className="text-sm text-[#7E8997] mt-0.5">
            Manage anti-bot defenses, rate limiting, and administrator profile.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#111215] p-1 rounded-xl border border-white/[0.08]">
          <button
            onClick={() => setActiveTab("security")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              activeTab === "security"
                ? "bg-white/[0.08] text-white font-medium border border-white/[0.1]"
                : "text-[#7E8997] hover:text-[#F3F5F7]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Anti-Bot &amp; Rate Limits
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              activeTab === "profile"
                ? "bg-white/[0.08] text-white font-medium border border-white/[0.1]"
                : "text-[#7E8997] hover:text-[#F3F5F7]"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Admin Profile
          </button>
          <button
            onClick={() => setActiveTab("password")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              activeTab === "password"
                ? "bg-white/[0.08] text-white font-medium border border-white/[0.1]"
                : "text-[#7E8997] hover:text-[#F3F5F7]"
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            Password &amp; Security
          </button>
          <button
            onClick={() => setActiveTab("privileged-accounts")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              activeTab === "privileged-accounts"
                ? "bg-white/[0.08] text-white font-medium border border-white/[0.1]"
                : "text-[#7E8997] hover:text-[#F3F5F7]"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Privileged Accounts
          </button>
          <button
            onClick={() => setActiveTab("email")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              activeTab === "email"
                ? "bg-white/[0.08] text-white font-medium border border-white/[0.1]"
                : "text-[#7E8997] hover:text-[#F3F5F7]"
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            Email &amp; SMTP
          </button>
        </div>
      </div>

      {activeTab === "email" && (
        <AdminEmailSettings />
      )}

      {activeTab === "privileged-accounts" && (
        <PrivilegedAccountManager />
      )}

      {activeTab === "password" && (
        <ExecutiveSecuritySettings portalTheme="admin" />
      )}

      {activeTab === "profile" && (
        <AccountProfileSettings portalTheme="admin" />
      )}

      {activeTab === "security" && (
        <div className="space-y-6">
          {/* Defense Architecture Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#111215] border border-white/[0.08]">
              <div className="flex items-center gap-2 mb-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
                <Lock className="w-4 h-4" />
                <span>Rate Limiting</span>
              </div>
              <p className="text-xs text-[#7E8997] leading-relaxed">
                Public submission and authentication endpoints enforce per-IP rate limiting to prevent abuse while keeping legitimate form submissions fast and friction-free.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#111215] border border-white/[0.08]">
              <div className="flex items-center gap-2 mb-2 text-[#D6B779] text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>Honeypot Trap Protection</span>
              </div>
              <p className="text-xs text-[#7E8997] leading-relaxed">
                Invisible trap fields (<code className="text-white">website_trap</code>, <code className="text-white">_gotcha</code>)
                catch automated scrapers silently without adding friction for real users.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
