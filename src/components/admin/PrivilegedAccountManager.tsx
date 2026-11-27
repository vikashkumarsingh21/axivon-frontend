"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  Mail,
  User,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  Send,
  ExternalLink,
  History,
  Lock,
  Copy,
  Check,
  Info,
  Crown,
  ChevronRight,
  X,
  Power,
  PowerOff,
  UserCheck,
  UserX,
} from "lucide-react";
import { parseApiResponse } from "@/lib/errors/client";
import { toast } from "@/lib/notifications/toast";

export interface PrivilegedAccount {
  id: string;
  name: string;
  email: string;
  status: string;
  inactiveAt: string | null;
  primaryRole: "FOUNDER" | "CO_FOUNDER" | "ADMIN";
  roles: string[];
  roleLabel: string;
  designation: string;
  department: string;
  phone: string | null;
  avatarUrl: string | null;
  mustChangePassword: boolean;
  createdAt: string;
  updatedAt: string;
  lastLogin: string | null;
  lastPasswordChange: string | null;
  pendingEmailChange: {
    newEmail: string;
    expiresAt: string;
    requestedAt: string;
  } | null;
}

interface AuditLogEntry {
  id: string;
  action: string;
  resource: string;
  details: any;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export function PrivilegedAccountManager() {
  const [accounts, setAccounts] = useState<PrivilegedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Email Change Modal State
  const [emailModalUser, setEmailModalUser] = useState<PrivilegedAccount | null>(null);
  const [newEmailInput, setNewEmailInput] = useState("");
  const [emailModalLoading, setEmailModalLoading] = useState(false);
  const [emailModalError, setEmailModalError] = useState<string | null>(null);

  // Password Reset Modal State
  const [resetModalUser, setResetModalUser] = useState<PrivilegedAccount | null>(null);
  const [resetModalLoading, setResetModalLoading] = useState(false);
  const [resetModalError, setResetModalError] = useState<string | null>(null);

  // Status Toggle Modal State (Deactivate / Reactivate)
  const [statusModalUser, setStatusModalUser] = useState<PrivilegedAccount | null>(null);
  const [targetStatus, setTargetStatus] = useState<"ACTIVE" | "INACTIVE">("ACTIVE");
  const [statusReasonInput, setStatusReasonInput] = useState("");
  const [statusModalLoading, setStatusModalLoading] = useState(false);
  const [statusModalError, setStatusModalError] = useState<string | null>(null);

  // Audit Logs Modal State
  const [auditModalUser, setAuditModalUser] = useState<PrivilegedAccount | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/admin/privileged-accounts", { credentials: "include" });
      const parsed = await parseApiResponse(res);
      if (!parsed.ok) {
        setError(parsed.errorMessage || "Failed to load privileged accounts");
        return;
      }
      const data = parsed.data || parsed.raw;
      setAccounts(data.accounts || []);
    } catch (err: any) {
      setError(err?.message || "Failed to retrieve privileged account records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("User ID copied to clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Open Status Toggle Modal
  const openStatusModal = (account: PrivilegedAccount, newStatus: "ACTIVE" | "INACTIVE") => {
    setStatusModalUser(account);
    setTargetStatus(newStatus);
    setStatusReasonInput(
      newStatus === "ACTIVE"
        ? "Reactivating executive governance credentials for active business duties."
        : "Temporarily deactivating executive account under Admin-centric operational governance."
    );
    setStatusModalError(null);
  };

  // Handle Status Toggle Submit
  const handleStatusToggle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusModalUser) return;

    if (!statusReasonInput.trim() || statusReasonInput.trim().length < 3) {
      setStatusModalError("Please provide a valid confirmation reason (at least 3 characters).");
      return;
    }

    setStatusModalLoading(true);
    setStatusModalError(null);

    try {
      const res = await fetch(`/api/v1/admin/privileged-accounts/${statusModalUser.id}/status`, { credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: targetStatus,
          reason: statusReasonInput.trim(),
        }),
      });

      const parsed = await parseApiResponse(res);
      if (!parsed.ok) {
        setStatusModalError(parsed.errorMessage || "Failed to update account status");
        toast.error(parsed.errorMessage || "Failed to update account status");
        return;
      }

      toast.success(
        parsed.data?.message ||
          `Account status successfully updated to ${targetStatus}`
      );
      setStatusModalUser(null);
      fetchAccounts();
    } catch (err: any) {
      setStatusModalError(err?.message || "An unexpected network error occurred.");
    } finally {
      setStatusModalLoading(false);
    }
  };

  // Open Email Modal
  const openEmailModal = (account: PrivilegedAccount) => {
    setEmailModalUser(account);
    setNewEmailInput("");
    setEmailModalError(null);
  };

  // Handle Email Change Submit
  const handleInitiateEmailChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailModalUser) return;

    const email = newEmailInput.trim().toLowerCase();
    if (!email || !email.includes("@")) {
      setEmailModalError("Please provide a valid target email address.");
      return;
    }

    if (email === emailModalUser.email.toLowerCase()) {
      setEmailModalError("The target email cannot be identical to the current registered email.");
      return;
    }

    setEmailModalLoading(true);
    setEmailModalError(null);

    try {
      const res = await fetch("/api/v1/admin/privileged-accounts/initiate-email-change", { credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: emailModalUser.id,
          newEmail: email,
        }),
      });

      const parsed = await parseApiResponse(res);
      if (!parsed.ok) {
        setEmailModalError(parsed.errorMessage || "Failed to initiate email change");
        toast.error(parsed.errorMessage || "Failed to initiate email change");
        return;
      }

      toast.success(parsed.data?.message || `Verification link sent to ${email}`);
      setEmailModalUser(null);
      fetchAccounts();
    } catch (err: any) {
      setEmailModalError(err?.message || "An unexpected network error occurred.");
    } finally {
      setEmailModalLoading(false);
    }
  };

  // Open Password Reset Modal
  const openResetModal = (account: PrivilegedAccount) => {
    setResetModalUser(account);
    setResetModalError(null);
  };

  // Handle Password Reset Submit
  const handleInitiatePasswordReset = async () => {
    if (!resetModalUser) return;

    setResetModalLoading(true);
    setResetModalError(null);

    try {
      const res = await fetch("/api/v1/admin/privileged-accounts/initiate-password-reset", { credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: resetModalUser.id,
        }),
      });

      const parsed = await parseApiResponse(res);
      if (!parsed.ok) {
        setResetModalError(parsed.errorMessage || "Failed to dispatch password reset link");
        toast.error(parsed.errorMessage || "Failed to dispatch password reset link");
        return;
      }

      toast.success(parsed.data?.message || `Password reset link dispatched to ${resetModalUser.email}`);
      setResetModalUser(null);
      fetchAccounts();
    } catch (err: any) {
      setResetModalError(err?.message || "An unexpected network error occurred.");
    } finally {
      setResetModalLoading(false);
    }
  };

  // Open Audit Modal
  const openAuditModal = async (account: PrivilegedAccount) => {
    setAuditModalUser(account);
    setAuditLogs([]);
    setAuditLoading(true);
    setAuditError(null);

    try {
      const res = await fetch(`/api/v1/admin/privileged-accounts/${account.id}/audit`, { credentials: "include" });
      const parsed = await parseApiResponse(res);
      if (!parsed.ok) {
        setAuditError(parsed.errorMessage || "Failed to load audit history");
        return;
      }
      const data = parsed.data || parsed.raw;
      setAuditLogs(data.logs || []);
    } catch (err: any) {
      setAuditError(err?.message || "Failed to load account security audit trail.");
    } finally {
      setAuditLoading(false);
    }
  };

  const getRoleBadge = (role: PrivilegedAccount["primaryRole"], label: string) => {
    switch (role) {
      case "FOUNDER":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#D6B779]/15 text-[#D6B779] border border-[#D6B779]/30 shadow-xs">
            <Crown className="w-3.5 h-3.5" />
            {label}
          </span>
        );
      case "CO_FOUNDER":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
            <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
            {label}
          </span>
        );
      case "ADMIN":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldAlert className="w-3.5 h-3.5" />
            {label}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#1F2630] text-[#A7B0BC] border border-[#29313B]">
            {label}
          </span>
        );
    }
  };

  const activeAccountsCount = accounts.filter((a) => a.status === "ACTIVE").length;
  const inactiveAccountsCount = accounts.filter((a) => a.status === "INACTIVE").length;

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#151A21] border border-[#29313B] shadow-xs">
          <div className="flex items-center justify-between text-xs font-mono text-[#7E8997] mb-1">
            <span>GOVERNED ACCOUNTS</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-[#F3F5F7] tracking-tight">{accounts.length}</div>
          <p className="text-[11px] text-[#7E8997] mt-1">Admin, Founder, Co-Founder tiers</p>
        </div>

        <div className="p-4 rounded-xl bg-[#151A21] border border-[#29313B] shadow-xs">
          <div className="flex items-center justify-between text-xs font-mono text-[#7E8997] mb-1">
            <span>ACTIVE GOVERNANCE</span>
            <UserCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 tracking-tight">
            {activeAccountsCount} Active
          </div>
          <p className="text-[11px] text-[#7E8997] mt-1">Sole Super Admin operating platform</p>
        </div>

        <div className="p-4 rounded-xl bg-[#151A21] border border-[#29313B] shadow-xs">
          <div className="flex items-center justify-between text-xs font-mono text-[#7E8997] mb-1">
            <span>SUSPENDED / INACTIVE</span>
            <UserX className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400 tracking-tight">
            {inactiveAccountsCount} Inactive
          </div>
          <p className="text-[11px] text-[#7E8997] mt-1">Temporarily suspended executive accounts</p>
        </div>

        <div className="p-4 rounded-xl bg-[#151A21] border border-[#29313B] shadow-xs">
          <div className="flex items-center justify-between text-xs font-mono text-[#7E8997] mb-1">
            <span>ADMIN TIER</span>
            <ShieldAlert className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-2xl font-bold text-white tracking-tight">
            {accounts.filter((a) => a.primaryRole === "ADMIN" && a.status === "ACTIVE").length} Active
          </div>
          <p className="text-[11px] text-[#7E8997] mt-1 font-mono truncate">axivontech.in@gmail.com</p>
        </div>
      </div>

      {/* Security Policy Notice Banner */}
      <div className="p-4 bg-[#10151B] border border-[#29313B] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0 mt-0.5">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#F3F5F7] uppercase tracking-wider font-mono">
              Admin-Centric Governance &amp; Credential Isolation Policy
            </h4>
            <p className="text-xs text-[#7E8997] mt-0.5 leading-relaxed">
              Founder and Co-Founder accounts are temporarily inactive while maintaining 100% of their historical relationships, User IDs, and configurations intact. Admin operates as the sole Super Administrator with full company-wide authority.
            </p>
          </div>
        </div>
        <button
          onClick={fetchAccounts}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#1B222B] hover:bg-[#202833] text-[#A7B0BC] hover:text-[#F3F5F7] border border-[#29313B] transition-colors shrink-0 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Main Accounts Table */}
      <div className="bg-[#151A21] border border-[#29313B] rounded-2xl overflow-hidden shadow-xs">
        <div className="p-5 border-b border-[#29313B] flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#F3F5F7]">Privileged Personnel Directory</h3>
            <p className="text-xs text-[#7E8997] mt-0.5">
              Comprehensive privileged governance for Admin, Founder, and Co-Founder accounts.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-[#7E8997] flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
            <span>Loading authenticated privileged accounts...</span>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-xs text-red-400 flex flex-col items-center justify-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        ) : accounts.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#7E8997]">
            No privileged accounts discovered in this organization.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#10151B] text-[#7E8997] font-mono uppercase text-[11px] border-b border-[#29313B]">
                <tr>
                  <th className="py-3.5 px-5 font-semibold">Account Identity</th>
                  <th className="py-3.5 px-5 font-semibold">Status</th>
                  <th className="py-3.5 px-5 font-semibold">Authority Tier</th>
                  <th className="py-3.5 px-5 font-semibold">Primary Login Email</th>
                  <th className="py-3.5 px-5 font-semibold">Credentials &amp; Login</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Governance Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2530]">
                {accounts.map((account) => {
                  const isActive = account.status === "ACTIVE";
                  const isAdmin = account.primaryRole === "ADMIN";

                  return (
                    <tr key={account.id} className="hover:bg-[#1A202A] transition-colors">
                      {/* Identity */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl border flex items-center justify-center text-sm font-bold shrink-0 ${
                              isActive
                                ? "bg-[#1E2530] border-emerald-500/30 text-emerald-400"
                                : "bg-[#14181F] border-[#29313B] text-[#7E8997]"
                            }`}
                          >
                            {account.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-[#F3F5F7] text-sm flex items-center gap-2">
                              <span>{account.name}</span>
                            </div>
                            <div className="text-[11px] text-[#7E8997] flex items-center gap-1.5 mt-0.5 font-mono">
                              <span>ID: {account.id.substring(0, 12)}...</span>
                              <button
                                onClick={() => copyToClipboard(account.id, account.id)}
                                className="text-[#566171] hover:text-[#A7B0BC] transition-colors cursor-pointer"
                                title="Copy full User ID"
                              >
                                {copiedId === account.id ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-5">
                        <div>
                          {isActive ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              ACTIVE
                            </span>
                          ) : (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                INACTIVE
                              </span>
                              {account.inactiveAt && (
                                <span className="text-[10px] text-[#7E8997] block font-mono">
                                  Deactivated:{" "}
                                  {new Date(account.inactiveAt).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Authority Tier */}
                      <td className="py-4 px-5">
                        <div>
                          {getRoleBadge(account.primaryRole, account.roleLabel)}
                          <span className="text-[11px] text-[#7E8997] block mt-1 font-mono">
                            {account.designation}
                          </span>
                        </div>
                      </td>

                      {/* Primary Login Email */}
                      <td className="py-4 px-5">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 font-mono text-[#F3F5F7]">
                            <Mail className="w-3.5 h-3.5 text-[#566171] shrink-0" />
                            <span className="font-semibold">{account.email}</span>
                            {isActive && (
                              <span title="Verified Primary Email">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              </span>
                            )}
                          </div>

                          {account.pendingEmailChange && (
                            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/20 font-mono">
                              <Clock className="w-3 h-3 shrink-0" />
                              <span>Pending change to: {account.pendingEmailChange.newEmail}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Credentials & Login Status */}
                      <td className="py-4 px-5">
                        <div className="space-y-1 font-mono text-[11px]">
                          <div className="text-[#A7B0BC] flex items-center gap-1">
                            <span>Last Login:</span>
                            <span className="text-[#F3F5F7]">
                              {account.lastLogin
                                ? new Date(account.lastLogin).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })
                                : "No recent session"}
                            </span>
                          </div>
                          <div className="text-[#7E8997] flex items-center gap-1">
                            <span>Pwd Update:</span>
                            <span>
                              {account.lastPasswordChange
                                ? new Date(account.lastPasswordChange).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })
                                : "Active"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Reactivate or Deactivate Toggle */}
                          {isActive ? (
                            <button
                              onClick={() => openStatusModal(account, "INACTIVE")}
                              disabled={isAdmin}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                                isAdmin
                                  ? "bg-[#10151B] text-[#566171] border-[#1F2630] cursor-not-allowed opacity-50"
                                  : "bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border-amber-500/30 cursor-pointer"
                              }`}
                              title={
                                isAdmin
                                  ? "Cannot deactivate the platform's primary active Super Administrator"
                                  : "Temporarily deactivate account"
                              }
                            >
                              <PowerOff className="w-3.5 h-3.5" />
                              <span>Deactivate</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => openStatusModal(account, "ACTIVE")}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition-colors cursor-pointer flex items-center gap-1.5"
                              title="Reactivate account privileges"
                            >
                              <Power className="w-3.5 h-3.5" />
                              <span>Reactivate</span>
                            </button>
                          )}

                          {/* Change Email */}
                          <button
                            onClick={() => openEmailModal(account)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#10151B] hover:bg-[#1E2530] text-[#A7B0BC] hover:text-[#F3F5F7] border border-[#29313B] transition-colors cursor-pointer flex items-center gap-1.5"
                            title="Initiate verified email change"
                          >
                            <Mail className="w-3.5 h-3.5 text-neutral-400" />
                            <span>Change Email</span>
                          </button>

                          {/* Reset Password */}
                          <button
                            onClick={() => openResetModal(account)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#10151B] hover:bg-[#1E2530] text-[#A7B0BC] hover:text-[#F3F5F7] border border-[#29313B] transition-colors cursor-pointer flex items-center gap-1.5"
                            title="Send password reset link"
                          >
                            <KeyRound className="w-3.5 h-3.5 text-[#D6B779]" />
                            <span>Reset Pwd</span>
                          </button>

                          {/* Audit Log */}
                          <button
                            onClick={() => openAuditModal(account)}
                            className="p-1.5 rounded-lg bg-[#10151B] hover:bg-[#1E2530] text-[#7E8997] hover:text-[#F3F5F7] border border-[#29313B] transition-colors cursor-pointer"
                            title="View security audit trail"
                          >
                            <History className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL: STATUS TOGGLE (DEACTIVATE / REACTIVATE) */}
      {statusModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[#151A21] border border-[#29313B] rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#29313B] pb-4">
              <div
                className={`flex items-center gap-2.5 text-sm font-bold ${
                  targetStatus === "ACTIVE" ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {targetStatus === "ACTIVE" ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                <span>
                  {targetStatus === "ACTIVE"
                    ? "Confirm Account Reactivation"
                    : "Confirm Account Deactivation"}
                </span>
              </div>
              <button
                onClick={() => setStatusModalUser(null)}
                className="text-[#7E8997] hover:text-[#F3F5F7] p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Target Account Summary */}
            <div className="p-3.5 bg-[#10151B] border border-[#29313B] rounded-xl flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-[#F3F5F7]">{statusModalUser.name}</span>
                <span className="text-[11px] text-[#7E8997] block font-mono">
                  {statusModalUser.email} (ID: {statusModalUser.id.substring(0, 10)}...)
                </span>
              </div>
              <div>{getRoleBadge(statusModalUser.primaryRole, statusModalUser.roleLabel)}</div>
            </div>

            <form onSubmit={handleStatusToggle} className="space-y-4">
              {targetStatus === "INACTIVE" ? (
                <div className="p-3.5 bg-[#10151B] border border-amber-500/25 rounded-xl text-[11px] text-amber-300/90 leading-relaxed space-y-1">
                  <div className="font-bold text-amber-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Temporary Suspension Notice</span>
                  </div>
                  <p>
                    Deactivating this account will immediately revoke all active sessions and block any login or API access. User records, IDs, passwords, roles, and project relationships remain 100% preserved in the database for future reactivation.
                  </p>
                </div>
              ) : (
                <div className="p-3.5 bg-[#10151B] border border-emerald-500/25 rounded-xl text-[11px] text-emerald-300/90 leading-relaxed space-y-1">
                  <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Privilege Restoration Notice</span>
                  </div>
                  <p>
                    Reactivating this account will restore full authorized login and portal access with its existing credentials, roles, and permissions intact.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                  Audit Confirmation Reason
                </label>
                <textarea
                  rows={2}
                  value={statusReasonInput}
                  onChange={(e) => {
                    setStatusReasonInput(e.target.value);
                    if (statusModalError) setStatusModalError(null);
                  }}
                  className="w-full bg-[#10151B] border border-[#29313B] focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 rounded-xl px-3.5 py-2.5 text-xs text-[#F3F5F7] placeholder-[#566171] transition-all resize-none"
                  placeholder="State the governance justification..."
                />
              </div>

              {statusModalError && (
                <p className="text-[11px] text-red-400 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{statusModalError}</span>
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setStatusModalUser(null)}
                  disabled={statusModalLoading}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#1B222B] hover:bg-[#202833] text-[#A7B0BC] hover:text-[#F3F5F7] border border-[#29313B] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={statusModalLoading || !statusReasonInput.trim()}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white transition-all shadow-xs cursor-pointer disabled:opacity-50 ${
                    targetStatus === "ACTIVE"
                      ? "bg-emerald-600 hover:bg-emerald-500"
                      : "bg-amber-600 hover:bg-amber-500"
                  }`}
                >
                  {statusModalLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Updating Status...</span>
                    </>
                  ) : targetStatus === "ACTIVE" ? (
                    <>
                      <Power className="w-3.5 h-3.5" />
                      <span>Reactivate Account</span>
                    </>
                  ) : (
                    <>
                      <PowerOff className="w-3.5 h-3.5" />
                      <span>Deactivate Account</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1: INITIATE EMAIL CHANGE */}
      {emailModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[#151A21] border border-[#29313B] rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#29313B] pb-4">
              <div className="flex items-center gap-2.5 text-white text-sm font-semibold">
                <Mail className="w-4 h-4 text-neutral-400" />
                <span>Change Privileged Account Email</span>
              </div>
              <button
                onClick={() => setEmailModalUser(null)}
                className="text-[#7E8997] hover:text-[#F3F5F7] p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Target Account Summary */}
            <div className="p-3.5 bg-[#10151B] border border-[#29313B] rounded-xl flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-[#F3F5F7]">{emailModalUser.name}</span>
                <span className="text-[11px] text-[#7E8997] block font-mono">Current: {emailModalUser.email}</span>
              </div>
              <div>{getRoleBadge(emailModalUser.primaryRole, emailModalUser.roleLabel)}</div>
            </div>

            <form onSubmit={handleInitiateEmailChange} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                  New Registered Email Address
                </label>
                <input
                  type="email"
                  placeholder="e.g. founder@axivontech.in"
                  value={newEmailInput}
                  onChange={(e) => {
                    setNewEmailInput(e.target.value);
                    if (emailModalError) setEmailModalError(null);
                  }}
                  autoFocus
                  className="w-full bg-[#10151B] border border-[#29313B] focus:border-white/20 focus:ring-0 rounded-xl px-3.5 py-2.5 text-xs text-[#F3F5F7] placeholder-[#566171] transition-all font-mono"
                />
              </div>

              {emailModalError && (
                <p className="text-[11px] text-red-400 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{emailModalError}</span>
                </p>
              )}

              <div className="p-3 bg-[#10151B] border border-white/[0.08] rounded-xl text-[11px] text-neutral-300 leading-relaxed">
                <strong>Two-Step Protocol:</strong> A single-use verification link valid for 60 minutes will be sent to the target email. A security notification will also be sent to <code className="text-white">{emailModalUser.email}</code>. The current email will remain active until verified.
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEmailModalUser(null)}
                  disabled={emailModalLoading}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#1B222B] hover:bg-[#202833] text-[#A7B0BC] hover:text-[#F3F5F7] border border-[#29313B] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={emailModalLoading || !newEmailInput.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium bg-[#F4F4F5] hover:bg-white text-[#09090B] transition-all cursor-pointer disabled:opacity-50"
                >
                  {emailModalLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending Verification...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Dispatch Verification Link</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: INITIATE PASSWORD RESET */}
      {resetModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[#151A21] border border-[#29313B] rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#29313B] pb-4">
              <div className="flex items-center gap-2.5 text-[#D6B779] text-sm font-bold">
                <KeyRound className="w-4 h-4" />
                <span>Initiate Privileged Password Reset</span>
              </div>
              <button
                onClick={() => setResetModalUser(null)}
                className="text-[#7E8997] hover:text-[#F3F5F7] p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Target Account Summary */}
            <div className="p-3.5 bg-[#10151B] border border-[#29313B] rounded-xl flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-[#F3F5F7]">{resetModalUser.name}</span>
                <span className="text-[11px] text-[#7E8997] block font-mono">{resetModalUser.email}</span>
              </div>
              <div>{getRoleBadge(resetModalUser.primaryRole, resetModalUser.roleLabel)}</div>
            </div>

            <p className="text-xs text-[#7E8997] leading-relaxed">
              Are you sure you want to dispatch a secure password reset link for{" "}
              <strong className="text-[#F3F5F7]">{resetModalUser.name}</strong>?
            </p>

            <div className="p-3.5 bg-[#10151B] border border-amber-500/25 rounded-xl text-[11px] text-amber-300/80 leading-relaxed space-y-1">
              <div className="font-bold text-amber-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Zero Plaintext Exposure Guarantee</span>
              </div>
              <p>
                The system will generate a cryptographically signed, single-use 30-minute password reset token and send instructions directly to <code className="text-white">{resetModalUser.email}</code>. No administrator has access to plaintext passwords.
              </p>
            </div>

            {resetModalError && (
              <p className="text-[11px] text-red-400 flex items-center gap-1">
                <XCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{resetModalError}</span>
              </p>
            )}

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setResetModalUser(null)}
                disabled={resetModalLoading}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#1B222B] hover:bg-[#202833] text-[#A7B0BC] hover:text-[#F3F5F7] border border-[#29313B] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleInitiatePasswordReset}
                disabled={resetModalLoading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#D6B779] hover:bg-[#C4A567] text-[#0E1116] transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                {resetModalLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Send Password Reset Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: AUDIT LOG MODAL */}
      {auditModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[#151A21] border border-[#29313B] rounded-2xl w-full max-w-2xl p-6 space-y-5 shadow-2xl relative max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#29313B] pb-4 shrink-0">
              <div className="flex items-center gap-2.5 text-emerald-400 text-sm font-bold">
                <History className="w-4 h-4" />
                <span>Security Audit Trail: {auditModalUser.name}</span>
              </div>
              <button
                onClick={() => setAuditModalUser(null)}
                className="text-[#7E8997] hover:text-[#F3F5F7] p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 flex-1 pr-1">
              {auditLoading ? (
                <div className="p-8 text-center text-xs text-[#7E8997] flex flex-col items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
                  <span>Loading audit log records...</span>
                </div>
              ) : auditError ? (
                <div className="p-4 text-xs text-red-400 text-center">{auditError}</div>
              ) : auditLogs.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#7E8997]">
                  No security events recorded for this account.
                </div>
              ) : (
                auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-xl bg-[#10151B] border border-[#29313B] space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-emerald-400">
                        {log.action}
                      </span>
                      <span className="text-[11px] font-mono text-[#566171]">
                        {new Date(log.createdAt).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#7E8997] font-mono flex items-center gap-3">
                      <span>Resource: {log.resource}</span>
                      {log.ipAddress && <span>IP: {log.ipAddress}</span>}
                    </div>
                    {log.details && (
                      <pre className="text-[10px] font-mono bg-[#151A21] p-2 rounded-lg text-[#A7B0BC] overflow-x-auto mt-1 border border-[#1E2530]">
                        {JSON.stringify(log.details, null, 2)}
                      </pre>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-[#29313B] flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setAuditModalUser(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#1B222B] hover:bg-[#202833] text-[#A7B0BC] hover:text-[#F3F5F7] border border-[#29313B] transition-colors cursor-pointer"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
