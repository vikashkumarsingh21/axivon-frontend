"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { SignOutForm } from "@/components/auth/SignOutForm";
import Image from "next/image";
import { usePathname } from "next/navigation";
import * as m from "framer-motion/m";
import { AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Calendar,
  Briefcase,
  CheckSquare,
  FileText,
  Coffee,
  Megaphone,
  FolderOpen,
  Activity,
  Settings,
  LogOut,
  DollarSign,
  TrendingUp,
  Award,
  Clock,
  MessageSquare,
  ChevronDown,
  ChevronRight,
  UserCheck,
  CreditCard,
  UserPlus,
  LayoutTemplate,
  GraduationCap,
  X,
  Building2,
  HelpCircle,
  Sliders,
  BarChart3,
  FolderGit2,
  BookOpen,
  Sparkles,
} from "lucide-react";

type NavItem = {
  name: string;
  href: string;
  icon: any;
  badge?: string;
  isHighlight?: boolean;
};

type NavGroup = {
  title: string;
  icon?: any;
  items: NavItem[];
};

export interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

interface SidebarInnerProps {
  pathname: string;
  onClose?: () => void;
}

function SidebarInner({ pathname, onClose }: SidebarInnerProps) {
  // Track open dropdowns by title - 7 clean groups
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    Overview: true,
    "Sales & Leads": true,
    "Clients & Projects": true,
    Partners: false,
    Finance: false,
    "Team & HR": false,
    "Website & System": false,
  });

  const toggleGroup = (title: string) => {
    setOpenGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  // Exactly 7 clean, restructured groups (decluttered navigation)
  const navGroups: NavGroup[] = [
    {
      title: "Overview",
      icon: LayoutDashboard,
      items: [
        { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
        {
          name: "Team Chat",
          href: "/admin/chat",
          icon: MessageSquare,
          isHighlight: true,
        },
        {
          name: "Analytics & Reports",
          href: "/admin/analytics",
          icon: BarChart3,
          isHighlight: true,
        },
      ],
    },
    {
      title: "Sales & Leads",
      icon: TrendingUp,
      items: [
        {
          name: "All Leads",
          href: "/admin/crm/leads",
          icon: Users,
          isHighlight: true,
        },
        { name: "Pipeline", href: "/admin/crm/pipeline", icon: TrendingUp },
        { name: "Proposals", href: "/admin/crm/proposals", icon: FileText },
        { name: "Follow-ups", href: "/admin/crm/follow-ups", icon: Clock },
      ],
    },
    {
      title: "Clients & Projects",
      icon: Briefcase,
      items: [
        {
          name: "All Clients",
          href: "/admin/clients",
          icon: Users,
          isHighlight: true,
        },
        { name: "All Projects", href: "/admin/projects", icon: Briefcase },
        {
          name: "Project Library",
          href: "/admin/project-library",
          icon: FolderGit2,
        },
      ],
    },
    {
      title: "Partners",
      icon: UserCheck,
      items: [
        {
          name: "Partner Directory",
          href: "/admin/partners",
          icon: UserCheck,
          isHighlight: true,
        },
        {
          name: "Business Partners",
          href: "/admin/business-partners",
          icon: UserCheck,
        },
        {
          name: "Applications",
          href: "/admin/business-partners/applications",
          icon: UserPlus,
        },
        {
          name: "Commissions",
          href: "/admin/crm/commissions",
          icon: CreditCard,
        },
        {
          name: "Partner Support",
          href: "/admin/crm/support",
          icon: HelpCircle,
        },
      ],
    },
    {
      title: "Finance",
      icon: DollarSign,
      items: [
        {
          name: "Payments & Invoices",
          href: "/admin/crm/payments",
          icon: DollarSign,
          isHighlight: true,
        },
        {
          name: "Payment Settings",
          href: "/admin/settings/payment",
          icon: Sliders,
        },
      ],
    },
    {
      title: "Team & HR",
      icon: Users,
      items: [
        { name: "Employees", href: "/admin/employees", icon: Users },
        { name: "Departments", href: "/admin/departments", icon: Building2 },
        { name: "Tasks", href: "/admin/tasks", icon: CheckSquare },
        { name: "Attendance", href: "/admin/attendance", icon: CalendarCheck },
        { name: "Leave", href: "/admin/leave", icon: Coffee },
        { name: "Work Reports", href: "/admin/work-reports", icon: FileText },
        { name: "Calendar", href: "/admin/calendar", icon: Calendar },
        { name: "Internships", href: "/admin/internships", icon: Award },
        { name: "Certificates", href: "/admin/certificates", icon: Award },
      ],
    },
    {
      title: "Website & System",
      icon: Settings,
      items: [
        { name: "Website CMS", href: "/admin/content", icon: LayoutTemplate },
        { name: "Blog CMS", href: "/admin/blog", icon: BookOpen },
        { name: "Affiliates", href: "/admin/affiliates", icon: Sparkles },
        { name: "Careers", href: "/admin/careers", icon: GraduationCap },
        { name: "Reviews", href: "/admin/reviews", icon: MessageSquare },
        { name: "Documents", href: "/admin/documents", icon: FolderOpen },
        { name: "Announcements", href: "/admin/announcements", icon: Megaphone },
        { name: "Audit Logs", href: "/admin/activity", icon: Activity },
        { name: "Settings", href: "/admin/settings", icon: Settings },
      ],
    },
  ];

  // Auto-expand group if current route is within it
  useEffect(() => {
    for (const group of navGroups) {
      if (
        group.items.some(
          (item) =>
            pathname === item.href ||
            (item.href !== "/admin/dashboard" &&
              pathname?.startsWith(item.href + "/")) ||
            (item.href === "/admin/analytics" &&
              (pathname === "/admin/reports" ||
                pathname === "/admin/crm/dashboard"))
        )
      ) {
        setOpenGroups((prev) => ({ ...prev, [group.title]: true }));
      }
    }
  }, [pathname]);

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon;
    const isExactMatch = pathname === item.href;
    const isSpecialMatch =
      item.href === "/admin/analytics" &&
      (pathname === "/admin/reports" || pathname === "/admin/crm/dashboard");
    const isSubMatch =
      item.href !== "/admin/dashboard" &&
      item.href !== "/admin/settings" &&
      item.href !== "/admin/content" &&
      pathname?.startsWith(item.href + "/");
    const isActive = isExactMatch || isSpecialMatch || isSubMatch;

    return (
      <Link
        key={item.name}
        href={item.href}
        onClick={onClose}
        aria-current={isActive ? "page" : undefined}
        className={`group relative flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors duration-150 ${
          isActive
            ? "bg-white/[0.06] text-white font-medium border border-white/[0.08]"
            : "text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.03] border border-transparent font-normal"
        }`}
      >
        {isActive && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-white"
          />
        )}
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 transition-colors ${
              isActive
                ? "text-white"
                : "text-[#71717A] group-hover:text-neutral-200"
            }`}
            strokeWidth={isActive ? 2 : 1.75}
          />
          <span className="whitespace-nowrap text-xs truncate">{item.name}</span>
        </div>

        {item.badge && (
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded font-mono uppercase tracking-wider shrink-0 ${
              isActive
                ? "bg-white/[0.1] text-white"
                : "bg-[#18191D] text-[#A1A1AA] border border-white/[0.06]"
            }`}
          >
            {item.badge}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#111215] border-r border-white/[0.07] w-64 shrink-0 select-none">
      {/* Clean Matte Monochrome Brand Header */}
      <div className="h-16 px-4 border-b border-white/[0.07] flex items-center justify-between shrink-0">
        <Link
          href="/admin/dashboard"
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
            v2.5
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

      {/* Navigation Links: 7 Decluttered Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-3">
        {navGroups.map((group) => {
          const isOpen = openGroups[group.title] !== false;
          const GroupIcon = group.icon;

          return (
            <div key={group.title} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleGroup(group.title)}
                className="flex items-center justify-between w-full px-2 py-1.5 text-left transition-colors group focus:outline-none"
              >
                <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.08em] text-[#71717A] group-hover:text-[#A1A1AA]">
                  {GroupIcon && (
                    <GroupIcon className="w-3.5 h-3.5 text-[#71717A] group-hover:text-[#A1A1AA]" />
                  )}
                  <span className="whitespace-nowrap">{group.title}</span>
                </div>
                {isOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[#71717A] group-hover:text-[#A1A1AA] transition-transform" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-[#71717A] group-hover:text-[#A1A1AA] transition-transform" />
                )}
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <m.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.15, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="pt-0.5 pb-1 space-y-0.5 pl-2.5 border-l border-white/[0.07] ml-3">
                      {group.items.map(renderNavItem)}
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      {/* Clean Bottom Sign Out Row */}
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

export function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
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

  if (isOpen !== undefined && onClose !== undefined) {
    return (
      <>
        <div className="hidden lg:flex h-full shrink-0">
          <SidebarInner pathname={pathname} onClose={onClose} />
        </div>
        <div
          className={`fixed inset-y-0 left-0 z-50 lg:hidden transition-transform duration-300 ease-in-out ${
            isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <SidebarInner pathname={pathname} onClose={onClose} />
        </div>
      </>
    );
  }

  return (
    <aside className="h-full shrink-0">
      <SidebarInner pathname={pathname} />
    </aside>
  );
}
