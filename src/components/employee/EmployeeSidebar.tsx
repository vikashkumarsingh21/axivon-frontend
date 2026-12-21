"use client";

import { useEffect } from "react";
import Link from "next/link";
import { SignOutForm } from "@/components/auth/SignOutForm";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { m, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  MessageSquare,
  CalendarCheck,
  CheckSquare,
  FileText,
  Coffee,
  Bell,
  Megaphone,
  FolderOpen,
  Settings,
  LogOut,
  Briefcase,
  X,
  User,
  Calendar,
  HelpCircle,
  ListChecks,
  FolderGit2,
  Award,
} from "lucide-react";

interface NavGroup {
  label: string;
  items: {
    name: string;
    href: string;
    icon: any;
    badge?: string;
  }[];
}

const navGroups: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      { name: "Dashboard", href: "/employee/dashboard", icon: LayoutDashboard },
      { name: "Team Chat", href: "/employee/chat", icon: MessageSquare },
      { name: "My Attendance", href: "/employee/attendance", icon: CalendarCheck },
      { name: "My Tasks", href: "/employee/tasks", icon: CheckSquare },
      { name: "Work Reports", href: "/employee/work-reports", icon: FileText },
      { name: "Projects", href: "/employee/projects", icon: Briefcase },
      { name: "Project Library", href: "/employee/project-library", icon: FolderGit2 },
    ],
  },
  {
    label: "Schedule & Leave",
    items: [
      { name: "Company Calendar", href: "/employee/calendar", icon: Calendar },
      { name: "Leave Management", href: "/employee/leave", icon: Coffee },
    ],
  },
  {
    label: "Organization Hub",
    items: [
      { name: "Announcements", href: "/employee/announcements", icon: Megaphone },
      { name: "Document Center", href: "/employee/documents", icon: FolderOpen },
      { name: "My Certificates", href: "/employee/certificates", icon: Award },
      { name: "Notifications", href: "/employee/notifications", icon: Bell },
    ],
  },
  {
    label: "Account & Support",
    items: [
      { name: "My Profile", href: "/employee/profile", icon: User },
      { name: "Onboarding Checklist", href: "/employee/onboarding", icon: ListChecks },
      { name: "Help & Support", href: "/employee/support", icon: HelpCircle },
      { name: "Settings", href: "/employee/settings", icon: Settings },
    ],
  },
];

interface EmployeeSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SidebarInnerProps {
  pathname: string;
  onClose?: () => void;
}

function SidebarInner({ pathname, onClose }: SidebarInnerProps) {
  const isActive = (href: string) =>
    pathname === href || (href !== "/employee/dashboard" && pathname.startsWith(href + "/"));

  return (
    <div className="flex flex-col h-full bg-[#111215] border-r border-white/[0.07] w-64 shrink-0 select-none">
      {/* Clean Matte Monochrome Brand Header */}
      <div className="h-16 px-4 border-b border-white/[0.07] flex items-center justify-between shrink-0">
        <Link
          href="/employee/dashboard"
          className="flex items-center gap-2.5 min-w-0 transition-opacity hover:opacity-90"
        >
          <Image
            src="/assets/logo/logo-full.png"
            alt="Axivon Technologies"
            width={132}
            height={32}
            className="h-6 w-auto brightness-0 invert opacity-95"
            priority
          />
          <span className="text-[10px] font-mono text-[#71717A] tracking-tight pt-0.5 shrink-0">
            Workspace
          </span>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-[#71717A] hover:text-[#F4F4F5] hover:bg-[#18191D] transition-colors"
            aria-label="Close navigation sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Nav Items Grouped */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            <div className="px-2 pt-2 pb-1 text-[11px] font-medium uppercase tracking-[0.08em] text-[#71717A]">
              {group.label}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors duration-150 ${
                    active
                      ? "bg-white/[0.06] text-white font-medium border border-white/[0.08]"
                      : "text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.03] border border-transparent font-normal"
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[2px] bg-white rounded-r"
                    />
                  )}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        active
                          ? "text-white"
                          : "text-[#71717A] group-hover:text-neutral-200"
                      }`}
                      strokeWidth={active ? 2 : 1.75}
                    />
                    <span className="whitespace-nowrap truncate">{item.name}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-mono uppercase tracking-wider shrink-0 ${
                        active
                          ? "bg-white/[0.1] text-white"
                          : "bg-[#18191D] text-[#A1A1AA] border border-white/[0.06]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Clean Bottom Sign Out */}
      <div className="p-3 border-t border-white/[0.07] bg-[#09090B]/40 shrink-0">
        <SignOutForm>
          <button
            type="submit"
            className="group w-full flex items-center justify-between px-3 py-2 rounded-lg text-neutral-400 hover:text-[#F4F4F5] hover:bg-[#18191D] border border-transparent hover:border-white/[0.07] transition-colors text-xs font-medium cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5">
              <LogOut className="w-3.5 h-3.5 text-[#71717A] group-hover:text-[#F4F4F5] transition-colors" />
              <span>Sign Out</span>
            </span>
          </button>
        </SignOutForm>
      </div>
    </div>
  );
}

export function EmployeeSidebar({ isOpen, onClose }: EmployeeSidebarProps) {
  const pathname = usePathname();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && onClose) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {/* Desktop: always visible static sidebar */}
      <div className="hidden lg:flex h-full shrink-0">
        <SidebarInner pathname={pathname} onClose={onClose} />
      </div>

      {/* Mobile/Tablet: slide-in drawer */}
      <AnimatePresence>
        {isOpen && (
          <m.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 240 }}
            className="fixed inset-y-0 left-0 z-50 lg:hidden border-r border-white/[0.08]"
          >
            <SidebarInner pathname={pathname} onClose={onClose} />
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
