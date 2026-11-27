"use client";

import Image from "next/image";
import {
  Sparkles,
  ArrowRight,
  Calculator,
  Briefcase,
  Layers,
  FileCheck,
  CheckCircle,
  Clock,
  ListTodo,
  TrendingUp,
  Search,
  Award,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import { AIRole } from "@/lib/ai/types";

interface ChatWelcomeProps {
  onSelect: (text: string) => void;
  role?: AIRole;
  userName?: string;
}

export function ChatWelcome({
  onSelect,
  role = "GUEST",
  userName,
}: ChatWelcomeProps) {
  // Role-based title, subtitle, and prompt chips
  const getRoleConfig = () => {
    switch (role) {
      case "ADMIN":
      case "FOUNDER":
      case "CO_FOUNDER":
        return {
          badge: "Executive Co-Pilot",
          heading: `Welcome, ${userName || "Leadership"}`,
          subtitle:
            "Review real-time operations, attendance vitals, inbound leads, and CRM activity across the organization.",
          chips: [
            { label: "Today's Company Pulse", prompt: "Show me today's company pulse and vitals", icon: TrendingUp },
            { label: "Recent Leads", prompt: "Search recent inbound leads from this week", icon: Search },
            { label: "Pending Approvals", prompt: "Show pending leave and work report approvals", icon: FileCheck },
          ],
        };
      case "CLIENT":
        return {
          badge: "Dedicated Client Concierge",
          heading: `Welcome back, ${userName || "Client"}`,
          subtitle:
            "Track active deliverables, download signed contracts and invoices, or raise a QA ticket directly with our engineering team.",
          chips: [
            { label: "Check Project Status", prompt: "What is the status of my projects and milestones?", icon: Briefcase },
            { label: "My Contracts & Invoices", prompt: "Show my signed contracts, invoices, and checkout links", icon: FileCheck },
            { label: "Report an Issue", prompt: "I would like to report a bug or support ticket", icon: AlertCircle },
          ],
        };
      case "EMPLOYEE":
      case "MANAGER":
      case "HR":
        return {
          badge: "Workplace Productivity Assistant",
          heading: `Hello, ${userName || "Team Member"}`,
          subtitle:
            "Record your daily check-in, review assigned sprint tasks, log your daily work report, or retrieve verified certificates.",
          chips: [
            { label: "Mark Today's Attendance", prompt: "Mark my attendance today", icon: Clock },
            { label: "My Open Tasks", prompt: "What tasks are assigned to me for this sprint?", icon: ListTodo },
            { label: "Submit Work Report", prompt: "I want to submit my daily work report", icon: CheckCircle },
            { label: "My Certificates", prompt: "Show my internship and employee certificates", icon: Award },
          ],
        };
      case "GUEST":
      default:
        return {
          badge: "Axivon AI Solutions Specialist",
          heading: "How can our engineering team assist you?",
          subtitle:
            "Explore verified services, estimate software builds, inspect case studies, or speak with an engineering lead.",
          chips: [
            { label: "Get a Project Quote", prompt: "I'd like to get a quote for a custom project", icon: Calculator },
            { label: "View Pricing", prompt: "What are your starter packages and pricing tiers?", icon: Layers },
            { label: "See Portfolio", prompt: "Show me recent portfolio projects and live demos", icon: Briefcase },
            { label: "Talk to Founder", prompt: "I want to speak with a founder about a custom enterprise solution", icon: ArrowRight },
          ],
        };
    }
  };

  const { badge, heading, subtitle, chips } = getRoleConfig();

  return (
    <div className="flex flex-col p-4 sm:p-5 space-y-4 text-left">
      {/* Brand Hero Card */}
      <div className="flex flex-col items-start rounded-2xl border border-[#262D37] bg-[#14181F] p-4 sm:p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1B212A] border border-[#2B3441] text-[#10B981]">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#6D28D9]/15 border border-[#6D28D9]/30 text-[10px] font-mono font-medium text-[#C4B5FD]">
            {badge}
          </span>
        </div>

        <h4 className="text-sm sm:text-base font-semibold text-[#F3F5F7] tracking-tight">
          {heading}
        </h4>

        <p className="mt-1 text-xs leading-relaxed text-[#7D8795]">
          {subtitle}
        </p>
      </div>

      {/* Role-Based Quick-Action Chips */}
      <div className="flex flex-col space-y-2">
        <span className="text-[10px] font-mono text-[#7D8795] uppercase tracking-wider px-1">
          Quick Actions
        </span>

        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {chips.map((chip, idx) => {
            const IconComponent = chip.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelect(chip.prompt)}
                className="group flex items-center justify-between rounded-xl border border-[#262D37] bg-[#14181F] p-2.5 text-left transition-all duration-150 hover:border-[#6D28D9]/60 hover:bg-[#1B212A] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#6D28D9]"
              >
                <div className="flex items-center gap-2 min-w-0 pr-1">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#1B212A] border border-[#2B3441] text-[#7D8795] group-hover:text-[#10B981] group-hover:border-[#10B981]/30 transition-colors">
                    <IconComponent className="h-3 w-3" />
                  </span>
                  <span className="text-xs font-medium text-[#F3F5F7] group-hover:text-white transition-colors truncate">
                    {chip.label}
                  </span>
                </div>
                <ArrowRight className="h-3 w-3 shrink-0 text-[#7D8795] group-hover:text-[#10B981] transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
