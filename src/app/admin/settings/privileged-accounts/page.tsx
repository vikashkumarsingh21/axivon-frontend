"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowLeft, KeyRound, ShieldCheck } from "lucide-react";
import { PrivilegedAccountManager } from "@/components/portal/PrivilegedAccountManager";
import { SettingsTabs } from "@/components/admin/SettingsTabs";

export default function PrivilegedAccountsSettingsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24">
      <SettingsTabs />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/admin/settings"
              className="inline-flex items-center gap-1 text-xs text-[#7E8997] hover:text-[#F3F5F7] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Settings</span>
            </Link>
            <span className="text-xs font-mono text-[#566171]">/</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldAlert className="w-3.5 h-3.5" />
              Governance &amp; Access Control
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#F3F5F7] tracking-tight">
            Privileged Account Credentials Management
          </h1>
          <p className="text-sm text-[#7E8997] mt-0.5">
            Oversee, update login credentials, dispatch password reset tokens, and audit authentication activity for Founder, Co-Founder, and Administrator accounts.
          </p>
        </div>
      </div>

      {/* Main Console */}
      <PrivilegedAccountManager />
    </div>
  );
}
