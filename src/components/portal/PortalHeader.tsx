"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { SignOutForm } from "@/components/auth/SignOutForm";
import {
  Bell,
  Menu,
  Search,
  ChevronRight,
  User as UserIcon,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import GlobalSearchModal from "@/components/shared/GlobalSearchModal";
import { LiveClockBadge } from "@/components/shared/LiveClockBadge";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PortalHeaderProps {
  portalName: string;
  roleName: string;
  portalHomeHref?: string;
  userName?: string;
  userEmail?: string;
  notificationHref?: string;
  unreadNotificationsCount?: number;
  profileHref?: string;
  onToggleSidebar?: () => void;
  showSearch?: boolean;
  searchPlaceholder?: string;
  breadcrumbs?: BreadcrumbItem[];
  variant?: "default" | "matte";
}

export function PortalHeader({
  portalName,
  roleName,
  portalHomeHref,
  userName = "User",
  userEmail,
  notificationHref = "/notifications",
  unreadNotificationsCount = 0,
  profileHref = "/profile",
  onToggleSidebar,
  showSearch = true,
  searchPlaceholder = "Search...",
  breadcrumbs,
  variant = "default",
}: PortalHeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const isMatte = variant === "matte";

  // Global Ctrl+K / Cmd+K shortcut to open search modal
  useEffect(() => {
    if (!showSearch) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showSearch]);

  const initials =
    (userName || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

  return (
    <>
      <header
        className={`h-16 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30 shrink-0 select-none ${
          isMatte
            ? "bg-[#09090B]/95 border-b border-white/[0.07]"
            : "bg-[#0B0D10]/95 border-b border-[#1E2530]"
        }`}
      >
        {/* Left Section: Mobile Menu + Portal Breadcrumbs / Role Label */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className={`lg:hidden h-11 w-11 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg transition-colors touch-manipulation active:scale-95 ${
                isMatte
                  ? "text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#18191D]"
                  : "text-[#7E8997] hover:text-[#F3F5F7] hover:bg-[#202833]"
              }`}
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          {breadcrumbs && breadcrumbs.length > 0 ? (
            <div className="hidden sm:flex items-center gap-2.5 min-w-0">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs min-w-0">
                <Link
                  href={portalHomeHref || "/admin/dashboard"}
                  className={
                    isMatte
                      ? "font-medium text-[#71717A] hover:text-[#F4F4F5] transition-colors"
                      : "font-semibold text-[#F3F5F7]"
                  }
                >
                  {portalName}
                </Link>
                {breadcrumbs.map((crumb, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center gap-1.5 min-w-0 ${
                      isMatte ? "text-[#71717A]" : "text-[#566171]"
                    }`}
                  >
                    {isMatte ? (
                      <span className="text-[#71717A]/60" aria-hidden="true">/</span>
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-[#566171]" />
                    )}
                    {crumb.href ? (
                      <Link
                        href={crumb.href}
                        className={`truncate transition-colors ${
                          isMatte
                            ? "text-[#A1A1AA] hover:text-[#F4F4F5]"
                            : "hover:text-[#F3F5F7]"
                        }`}
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        className={`truncate font-medium ${
                          isMatte ? "text-[#F4F4F5]" : "text-[#A7B0BC]"
                        }`}
                      >
                        {crumb.label}
                      </span>
                    )}
                  </div>
                ))}
              </nav>
              {isMatte && (
                <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#18191D] text-[#A1A1AA] border border-white/[0.08]">
                  {roleName}
                </span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <span
                className={`text-xs font-semibold hidden sm:inline ${
                  isMatte ? "text-[#A1A1AA]" : "text-[#7E8997]"
                }`}
              >
                {portalName}
              </span>
              <span className={`hidden sm:inline ${isMatte ? "text-white/15" : "text-[#29313B]"}`}>
                /
              </span>
              {isMatte ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#18191D] text-[#A1A1AA] border border-white/[0.08]">
                  {roleName}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="w-3 h-3 text-emerald-500" />
                  {roleName}
                </span>
              )}
            </div>
          )}

          {/* Mobile Title */}
          <span
            className={`text-sm font-semibold truncate sm:hidden ${
              isMatte ? "text-[#F4F4F5]" : "text-[#F3F5F7]"
            }`}
          >
            {isMatte && breadcrumbs && breadcrumbs.length > 0
              ? breadcrumbs[breadcrumbs.length - 1].label
              : portalName}
          </span>
        </div>

        {/* Center / Search Button */}
        {showSearch && (
          <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={`w-full flex items-center justify-between px-3.5 py-1.5 rounded-lg text-xs transition-colors text-left cursor-pointer ${
                isMatte
                  ? "bg-[#0B0C0E] hover:bg-[#111215] border border-white/[0.08] hover:border-white/[0.15] text-[#71717A] shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]"
                  : "bg-[#151A21] hover:bg-[#1B222B] border border-[#29313B] text-[#7E8997]"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Search className={`w-3.5 h-3.5 shrink-0 ${isMatte ? "text-[#71717A]" : "text-[#566171]"}`} />
                <span className="truncate">{searchPlaceholder}</span>
              </div>
              <kbd
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono shrink-0 ml-2 ${
                  isMatte
                    ? "bg-[#18191D] border border-white/[0.08] text-[#A1A1AA]"
                    : "bg-[#1B222B] border border-[#29313B] text-[#566171] shadow-2xs"
                }`}
              >
                Ctrl+K
              </kbd>
            </button>
          </div>
        )}

        {/* Right Section: Mobile Search + Live Clock + Notifications + User Avatar */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Live Real-Time System Clock */}
          <LiveClockBadge variant={isMatte ? "matte" : "default"} showSeconds={true} showDate={true} />

          {showSearch && (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={`md:hidden h-10 w-10 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg transition-colors touch-manipulation active:scale-95 ${
                isMatte
                  ? "bg-[#18191D] text-[#A1A1AA] hover:text-[#F4F4F5] border border-white/[0.08]"
                  : "text-[#7E8997] hover:text-[#F3F5F7] hover:bg-[#202833]"
              }`}
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          )}

          {/* Notifications */}
          <Link
            href={notificationHref}
            className={`relative h-10 w-10 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg transition-colors touch-manipulation active:scale-95 ${
              isMatte
                ? "bg-[#18191D] text-neutral-200 hover:text-white border border-white/[0.1] hover:border-white/[0.18]"
                : "text-[#7E8997] hover:text-[#F3F5F7] hover:bg-[#202833]"
            }`}
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                {!isMatte && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    isMatte ? "bg-[#D97706]" : "bg-red-600"
                  }`}
                />
              </span>
            )}
          </Link>

          {/* User Profile Dropdown */}
          <div
            className={`relative pl-2 sm:pl-3 border-l ${
              isMatte ? "border-white/[0.08]" : "border-[#29313B]"
            }`}
          >
            <button
              type="button"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              className={`flex items-center gap-2.5 p-1 rounded-xl transition-colors text-left touch-manipulation active:scale-95 min-h-[40px] cursor-pointer ${
                isMatte ? "hover:bg-[#18191D]" : "hover:bg-[#202833]"
              }`}
              title="User profile menu"
              aria-expanded={userMenuOpen}
            >
              <div
                className={`w-8 h-8 rounded-full font-semibold text-xs flex items-center justify-center shrink-0 ${
                  isMatte
                    ? "bg-[#18191D] text-neutral-200 border border-white/[0.1]"
                    : "bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 font-bold"
                }`}
              >
                {initials}
              </div>
              <div className="hidden lg:block text-xs leading-tight">
                <p
                  className={`font-medium truncate max-w-[120px] ${
                    isMatte ? "text-[#F4F4F5]" : "text-[#F3F5F7] font-semibold"
                  }`}
                >
                  {userName}
                </p>
                <p
                  className={`text-[11px] truncate max-w-[120px] ${
                    isMatte ? "text-[#71717A]" : "text-[#7E8997]"
                  }`}
                >
                  {roleName}
                </p>
              </div>
            </button>

            {/* Dropdown Menu */}
            {userMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setUserMenuOpen(false)}
                />
                <div
                  className={`absolute right-0 mt-2 w-56 rounded-xl shadow-xl py-1.5 z-50 text-xs ${
                    isMatte
                      ? "bg-[#111215] border border-white/[0.08]"
                      : "bg-[#1B222B] border border-[#29313B]"
                  }`}
                >
                  <div
                    className={`px-4 py-2.5 border-b ${
                      isMatte ? "border-white/[0.07]" : "border-[#1E2530]"
                    }`}
                  >
                    <p className="font-semibold text-[#F4F4F5] truncate">{userName}</p>
                    {userEmail && (
                      <p className="text-[#71717A] text-[11px] truncate mt-0.5">
                        {userEmail}
                      </p>
                    )}
                    <span
                      className={`mt-1.5 inline-block px-2 py-0.5 rounded text-[10px] font-medium ${
                        isMatte
                          ? "bg-[#18191D] text-[#A1A1AA] border border-white/[0.08]"
                          : "bg-[#202833] text-[#A7B0BC] font-semibold"
                      }`}
                    >
                      {roleName}
                    </span>
                  </div>

                  {profileHref && (
                    <Link
                      href={profileHref}
                      onClick={() => setUserMenuOpen(false)}
                      className={`flex items-center gap-2.5 px-4 py-2 transition-colors ${
                        isMatte
                          ? "text-[#A1A1AA] hover:bg-[#18191D] hover:text-[#F4F4F5]"
                          : "text-[#A7B0BC] hover:bg-[#202833] hover:text-[#F3F5F7]"
                      }`}
                    >
                      <UserIcon className={`w-4 h-4 ${isMatte ? "text-[#71717A]" : "text-[#566171]"}`} />
                      <span>My Profile &amp; Settings</span>
                    </Link>
                  )}

                  <div
                    className={`border-t mt-1 pt-1 ${
                      isMatte ? "border-white/[0.07]" : "border-[#1E2530]"
                    }`}
                  >
                    <SignOutForm>
                      <button
                        type="submit"
                        className={`w-full flex items-center gap-2.5 px-4 py-2 transition-colors text-left font-medium cursor-pointer ${
                          isMatte
                            ? "text-[#A1A1AA] hover:bg-[#18191D] hover:text-[#F4F4F5]"
                            : "text-red-400 hover:bg-red-500/10"
                        }`}
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </SignOutForm>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <GlobalSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        variant={variant}
      />
    </>
  );
}
