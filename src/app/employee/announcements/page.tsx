"use client";

import { useEffect, useState, useMemo } from "react";
import * as m from "framer-motion/m";
import {
  Megaphone,
  Calendar,
  User,
  Search,
  ChevronRight,
  X,
  Tag,
} from "lucide-react";
import { PageHeader } from "@/components/employee/PageHeader";
import { SkeletonCard } from "@/components/employee/SkeletonCard";
import { StatusBadge } from "@/components/employee/StatusBadge";
import { EpButton } from "@/components/employee/EpButton";

interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  category?: string | null;
  priority?: "NORMAL" | "HIGH" | "URGENT" | null;
  publishAt: string;
  expiresAt?: string | null;
  isRead?: boolean;
  readAt?: string | null;
  createdBy?: {
    name: string;
    email: string;
  } | null;
}

export default function AnnouncementsPage() {
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPriority, setSelectedPriority] = useState<string>("ALL");
  const [activeAnnouncement, setActiveAnnouncement] = useState<AnnouncementItem | null>(null);

  const loadData = () => {
    fetch("/api/v1/employee/announcements", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.announcements)) {
          setItems(data.announcements);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAnnouncement = async (a: AnnouncementItem) => {
    setActiveAnnouncement(a);
    if (!a.isRead) {
      try {
        setItems((prev) =>
          prev.map((item) => (item.id === a.id ? { ...item, isRead: true } : item))
        );
        await fetch("/api/v1/employee/announcements/read", {
          credentials: "include",
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ announcementId: a.id }),
        });
      } catch (err) {
        console.error("Failed to mark announcement as read:", err);
      }
    }
  };

  const unreadCount = useMemo(() => {
    return items.filter((a) => !a.isRead).length;
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((a) => {
      const matchesSearch =
        searchQuery === "" ||
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.content.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (selectedPriority !== "ALL") {
        if (selectedPriority === "UNREAD") {
          if (a.isRead) return false;
        } else if (a.priority !== selectedPriority) {
          return false;
        }
      }

      return true;
    });
  }, [items, searchQuery, selectedPriority]);

  const getPriorityVariant = (priority?: string | null): "error" | "warning" | "neutral" => {
    switch (priority) {
      case "URGENT":
        return "error";
      case "HIGH":
        return "warning";
      default:
        return "neutral";
    }
  };

  return (
    <m.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 max-w-7xl pb-24"
    >
      {/* Header */}
      <PageHeader
        title="Company Announcements"
        subtitle="Official company broadcasts, organizational updates, and policy memorandums."
        action={
          unreadCount > 0 ? (
            <StatusBadge variant="info">
              {unreadCount} Unread Broadcast{unreadCount > 1 ? "s" : ""}
            </StatusBadge>
          ) : (
            <StatusBadge variant="neutral">
              All Caught Up
            </StatusBadge>
          )
        }
      />

      {/* Search & Priority Filter Bar */}
      <div className="p-4 bg-[#111215] border border-[white/[0.07]] rounded-xl space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search announcements by title or content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#18191D] border border-[white/[0.07]] rounded-lg text-xs text-[#F4F4F5] placeholder:text-[neutral-500] focus:outline-hidden focus:border-white/20 focus:ring-1 focus:ring-0"
          />
        </div>

        {/* Priority Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {[
            { id: "ALL", label: "All Broadcasts" },
            { id: "UNREAD", label: `Unread (${unreadCount})` },
            { id: "URGENT", label: "Urgent" },
            { id: "HIGH", label: "High Priority" },
            { id: "NORMAL", label: "Normal" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedPriority(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer text-xs ${
                selectedPriority === tab.id
                  ? "bg-[#34D399]/15 text-[#34D399] border border-[#34D399]/30 font-semibold"
                  : "bg-[#18191D] text-[#71717A] hover:text-[#F4F4F5] border border-[white/[0.07]]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Announcements List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-12 text-center bg-[#111215] border border-[white/[0.07]] rounded-xl space-y-2">
          <Megaphone className="w-10 h-10 text-[#71717A] mx-auto" />
          <h3 className="text-base font-semibold text-[#F4F4F5]">No announcements found</h3>
          <p className="text-xs text-[#71717A]">
            {searchQuery || selectedPriority !== "ALL"
              ? "No broadcasts match your query."
              : "There are no active company broadcasts at this time."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((a) => (
            <div
              key={a.id}
              onClick={() => handleOpenAnnouncement(a)}
              className="p-5 bg-[#111215] border border-[white/[0.07]] rounded-xl hover:border-[white/[0.14]] transition-colors cursor-pointer space-y-3 relative group"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Unread indicator dot */}
                    {!a.isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#34D399] ring-4 ring-[#34D399]/20 shrink-0" />
                    )}

                    {a.priority && a.priority !== "NORMAL" && (
                      <StatusBadge variant={getPriorityVariant(a.priority)}>
                        {a.priority}
                      </StatusBadge>
                    )}
                    {a.category && (
                      <span className="text-[11px] text-[#A1A1AA] bg-[#18191D] border border-[white/[0.07]] px-2 py-0.5 rounded flex items-center gap-1 font-medium">
                        <Tag className="w-3 h-3 text-[#34D399]" />
                        {a.category}
                      </span>
                    )}
                    <span className="text-[11px] text-[#71717A] flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#71717A]" />
                      {new Date(a.publishAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <h3 className={`text-base font-medium transition-colors ${!a.isRead ? "text-[#F4F4F5] font-semibold" : "text-[#A1A1AA]"} group-hover:text-[#34D399]`}>
                    {a.title}
                  </h3>
                </div>

                <div className="flex items-center gap-1 text-xs text-[#71717A] group-hover:text-[#34D399] transition-colors shrink-0">
                  <span>Read details</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#71717A] line-clamp-3 leading-relaxed">
                {a.content}
              </p>

              {a.createdBy && (
                <div className="pt-2 border-t border-[white/[0.07]] flex items-center gap-2 text-[11px] text-[#71717A]">
                  <User className="w-3.5 h-3.5 text-[#71717A]" />
                  <span>Published by {a.createdBy.name}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Reader Modal */}
      {activeAnnouncement && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#111215] border border-[white/[0.07]] rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-[white/[0.07]] bg-[#0E0F12] flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {activeAnnouncement.priority && (
                    <StatusBadge variant={getPriorityVariant(activeAnnouncement.priority)}>
                      {activeAnnouncement.priority}
                    </StatusBadge>
                  )}
                  {activeAnnouncement.category && (
                    <span className="text-[10px] text-[#A1A1AA] bg-[#18191D] border border-[white/[0.07]] px-2 py-0.5 rounded font-medium">
                      {activeAnnouncement.category}
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-semibold text-[#F4F4F5] mt-1">
                  {activeAnnouncement.title}
                </h2>
                <div className="text-xs text-[#71717A] flex items-center gap-3 pt-0.5">
                  <span>
                    Published: {new Date(activeAnnouncement.publishAt).toLocaleDateString()}
                  </span>
                  {activeAnnouncement.createdBy && (
                    <span>By: {activeAnnouncement.createdBy.name}</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setActiveAnnouncement(null)}
                className="p-1.5 rounded-lg text-[#71717A] hover:text-[#F4F4F5] hover:bg-[#18191D] cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 flex-1 text-sm text-[#F4F4F5] leading-relaxed whitespace-pre-wrap">
              {activeAnnouncement.content}
            </div>

            <div className="p-4 border-t border-[white/[0.07]] bg-[#0E0F12] flex justify-end">
              <EpButton
                variant="secondary"
                size="sm"
                onClick={() => setActiveAnnouncement(null)}
              >
                Close
              </EpButton>
            </div>
          </div>
        </div>
      )}
    </m.div>
  );
}
