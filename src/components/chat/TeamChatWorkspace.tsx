"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  Send,
  Search,
  Users,
  User,
  Plus,
  MessageSquare,
  ArrowLeft,
  Paperclip,
  Check,
  CheckCheck,
  Loader2,
  X,
  Building2,
  Mail,
  Shield,
  FileText,
  ExternalLink,
} from "lucide-react";

interface DirectoryMember {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  avatarUrl: string | null;
  conversationId: string | null;
  unreadCount: number;
}

interface ChatParticipant {
  id: string;
  userId: string;
  name: string;
  email: string;
  avatarUrl: string | null;
}

interface LastMessage {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  createdAt: string;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
}

interface ConversationItem {
  id: string;
  isGroup: boolean;
  title: string;
  avatarUrl: string | null;
  otherUser: {
    id: string;
    name: string;
    email: string;
    department: string;
    avatarUrl: string | null;
  } | null;
  participantsCount: number;
  participants: ChatParticipant[];
  lastMessage: LastMessage | null;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string | null;
  senderDepartment: string;
  content: string;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  createdAt: string;
  isMine: boolean;
}

function formatISTTime(iso: string) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
  } catch {
    return "";
  }
}

function formatShortDate(iso: string) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) {
      return formatISTTime(iso);
    }
    return d.toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      timeZone: "Asia/Kolkata",
    });
  } catch {
    return "";
  }
}

function getInitials(name?: string | null, fallback = "TM"): string {
  if (!name || typeof name !== "string") return fallback;
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function TeamChatWorkspace() {
  const [mounted, setMounted] = useState(false);
  // Tab state: "chats" | "directory"
  const [activeTab, setActiveTab] = useState<"chats" | "directory">("chats");
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [directory, setDirectory] = useState<DirectoryMember[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Selected conversation
  const [activeConv, setActiveConv] = useState<ConversationItem | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Message composer
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);

  // New Group Modal
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [groupTitle, setGroupTitle] = useState("");
  const [selectedGroupMemberIds, setSelectedGroupMemberIds] = useState<string[]>([]);
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [groupError, setGroupError] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeConvRef = useRef<ConversationItem | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  useEffect(() => {
    activeConvRef.current = activeConv;
  }, [activeConv]);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Scroll to bottom helper
  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // ── 1. Fetch Conversations & Directory ──────────────────────────────────
  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/team-chat/conversations", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.conversations)) {
          setConversations(data.conversations);
          setApiError(null);
          // If active conversation updated, sync unreadCount or details
          if (activeConvRef.current) {
            const updated = data.conversations.find(
              (c: ConversationItem) => c.id === activeConvRef.current?.id
            );
            if (updated) {
              setActiveConv((prev) => (prev ? { ...prev, ...updated } : updated));
            }
          }
        }
      } else if (res.status === 401) {
        setApiError("Active session required. Please refresh or sign in to continue.");
      } else if (res.status === 403) {
        setApiError("Internal staff access only. Your current role is not provisioned for team chat.");
      }
    } catch (err) {
      console.error("Failed to load conversations:", err);
    }
  }, []);

  const fetchDirectory = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/team-chat/directory", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.directory)) {
          setDirectory(data.directory);
          setApiError(null);
        }
      } else if (res.status === 401) {
        setApiError("Active session required. Please refresh or sign in to continue.");
      } else if (res.status === 403) {
        setApiError("Internal staff access only. Your current role is not provisioned for team chat.");
      }
    } catch (err) {
      console.error("Failed to load directory:", err);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      setLoadingList(true);
      await Promise.all([fetchConversations(), fetchDirectory()]);
      setLoadingList(false);
    };
    init();
  }, [fetchConversations, fetchDirectory]);

  // ── 2. Load Messages for Active Conversation ─────────────────────────────
  const loadMessages = useCallback(async (convId: string) => {
    try {
      setLoadingMessages(true);
      const res = await fetch(`/api/v1/team-chat/conversations/${convId}/messages?limit=60`, {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.messages)) {
          setMessages(data.messages);
          setTimeout(() => scrollToBottom("auto"), 50);
        }
      }
    } catch (err) {
      console.error("Failed to load messages:", err);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  // When active conversation changes, fetch its messages
  useEffect(() => {
    if (activeConv?.id) {
      loadMessages(activeConv.id);
      // Clear unread count locally for UI responsiveness
      setConversations((prev) =>
        prev.map((c) => (c.id === activeConv.id ? { ...c, unreadCount: 0 } : c))
      );
    } else {
      setMessages([]);
    }
  }, [activeConv?.id, loadMessages]);

  // ── 3. Smart Polling (5000ms, paused when document.hidden) ────────────────
  useEffect(() => {
    if (!activeConv?.id) return;

    const pollInterval = setInterval(async () => {
      if (document.hidden) return; // Do not poll when tab inactive
      const currentId = activeConvRef.current?.id;
      if (!currentId) return;

      try {
        // Fetch new messages created after the latest one we have
        const latestMessages = messagesRef.current;
        const latestMsg = latestMessages[latestMessages.length - 1];
        const afterQuery = latestMsg?.createdAt ? `?after=${encodeURIComponent(latestMsg.createdAt)}` : "";

        const res = await fetch(
          `/api/v1/team-chat/conversations/${currentId}/messages${afterQuery}`,
          { credentials: "include" }
        );

        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.messages) && data.messages.length > 0) {
            setMessages((prev) => {
              const existingIds = new Set(prev.map((m) => m.id));
              const incoming = data.messages.filter((m: ChatMessage) => !existingIds.has(m.id));
              if (incoming.length === 0) return prev;
              return [...prev, ...incoming];
            });
            setTimeout(() => scrollToBottom("smooth"), 50);
            fetchConversations();
          }
        }
      } catch (err) {
        // Silent catch on poll
      }
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [activeConv?.id, fetchConversations]);

  // ── 4. Open / Start Conversation with a Directory Member ─────────────────
  const startDirectMessage = async (member: DirectoryMember) => {
    try {
      // Call POST /api/v1/team-chat/conversations (returns existing DM if already created)
      const res = await fetch("/api/v1/team-chat/conversations", {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: member.id }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.conversation) {
          await fetchConversations();
          setActiveConv({
            id: data.conversation.id,
            isGroup: false,
            title: member.name,
            avatarUrl: member.avatarUrl,
            otherUser: {
              id: member.id,
              name: member.name,
              email: member.email,
              department: member.department,
              avatarUrl: member.avatarUrl,
            },
            participantsCount: 2,
            participants: [],
            lastMessage: null,
            unreadCount: 0,
            createdAt: data.conversation.createdAt,
            updatedAt: data.conversation.updatedAt,
          });
          setActiveTab("chats");
        }
      }
    } catch (err) {
      console.error("Failed to start direct message:", err);
    }
  };

  // ── 5. Create Group Discussion ───────────────────────────────────────────
  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupTitle.trim()) {
      setGroupError("Group title is required.");
      return;
    }
    if (selectedGroupMemberIds.length === 0) {
      setGroupError("Please select at least 1 team member to add.");
      return;
    }

    try {
      setCreatingGroup(true);
      setGroupError("");

      const res = await fetch("/api/v1/team-chat/conversations", {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isGroup: true,
          title: groupTitle.trim(),
          memberIds: selectedGroupMemberIds,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create group");
      }

      await fetchConversations();
      setActiveConv(data.conversation);
      setGroupModalOpen(false);
      setGroupTitle("");
      setSelectedGroupMemberIds([]);
      setActiveTab("chats");
    } catch (err: any) {
      setGroupError(err.message || "Failed to create group discussion.");
    } finally {
      setCreatingGroup(false);
    }
  };

  // ── 6. Send Message ──────────────────────────────────────────────────────
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const content = inputText.trim();
    if (!content || !activeConv?.id || sending) return;

    setInputText("");
    setSending(true);

    // Optimistic UI representation
    const tempId = `temp-${Date.now()}`;
    const optimisticMsg: ChatMessage = {
      id: tempId,
      conversationId: activeConv.id,
      senderId: "me",
      senderName: "Me",
      senderAvatar: null,
      senderDepartment: "",
      content,
      createdAt: new Date().toISOString(),
      isMine: true,
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    setTimeout(() => scrollToBottom("smooth"), 20);

    try {
      const res = await fetch(`/api/v1/team-chat/conversations/${activeConv.id}/messages`, {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.message) {
          setMessages((prev) =>
            prev.map((m) => (m.id === tempId ? { ...data.message, isMine: true } : m))
          );
          fetchConversations();
        }
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setSending(false);
    }
  };

  // Filtered lists based on search
  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const q = searchQuery.toLowerCase();
    return conversations.filter(
      (c) =>
        (c.title || "").toLowerCase().includes(q) ||
        (c.otherUser?.name || "").toLowerCase().includes(q) ||
        (c.otherUser?.email || "").toLowerCase().includes(q) ||
        (c.otherUser?.department || "").toLowerCase().includes(q) ||
        (c.lastMessage?.content || "").toLowerCase().includes(q)
    );
  }, [conversations, searchQuery]);

  const filteredDirectory = useMemo(() => {
    if (!searchQuery.trim()) return directory;
    const q = searchQuery.toLowerCase();
    return directory.filter(
      (m) =>
        (m.name || "").toLowerCase().includes(q) ||
        (m.email || "").toLowerCase().includes(q) ||
        (m.department || "").toLowerCase().includes(q) ||
        (m.role || "").toLowerCase().includes(q)
    );
  }, [directory, searchQuery]);

  if (!mounted) {
    return (
      <div className="w-full h-[calc(100vh-100px)] min-h-[500px] flex items-center justify-center">
        <div className="w-full h-full rounded-xl border border-white/[0.07] overflow-hidden bg-[#111215] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-xs text-[#71717A]">
            <Loader2 className="w-6 h-6 animate-spin text-neutral-400" />
            <p>Connecting to secure team chat...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[calc(100vh-100px)] min-h-[500px] flex flex-col">
      {/* ── Main Container: WhatsApp 2-Pane Architecture ─────────────────── */}
      <div className="flex-1 w-full rounded-xl border border-white/[0.07] overflow-hidden bg-[#111215] flex flex-col lg:grid lg:grid-cols-12 shadow-2xs min-h-0">
        {/* ── LEFT PANE: Directory & Chats (col-span-4) ────────────────────── */}
        <aside
          className={`lg:col-span-4 lg:border-r border-white/[0.07] flex flex-col h-full bg-[#111215] ${
            activeConv ? "hidden lg:flex" : "flex"
          }`}
        >
          {/* Header Bar */}
          <div className="p-3.5 border-b border-white/[0.07] flex items-center justify-between gap-3 shrink-0 bg-[#0E0F12]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#18191D] border border-white/[0.08] flex items-center justify-center text-neutral-200">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#F4F4F5] tracking-tight">Team Chat</h2>
                <p className="text-[10px] text-[#71717A]">Internal staff messaging</p>
              </div>
            </div>

            <button
              onClick={() => setGroupModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#18191D] hover:bg-[#22242A] border border-white/[0.08] text-xs font-medium text-neutral-200 hover:text-white transition-colors cursor-pointer"
              title="Start Multi-Employee Discussion"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Group</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="p-3 border-b border-white/[0.07] bg-[#111215] shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by name, email, department..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 rounded-lg bg-[#0B0C0F] border border-white/[0.08] text-xs text-[#F4F4F5] placeholder:text-neutral-500 focus:outline-hidden focus:border-white/20 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Tabs: Chats vs Directory */}
          <div className="grid grid-cols-2 border-b border-white/[0.07] text-xs shrink-0 bg-[#0E0F12]">
            <button
              onClick={() => setActiveTab("chats")}
              className={`py-2.5 font-medium border-b-2 transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === "chats"
                  ? "border-white text-[#F4F4F5] bg-white/[0.03]"
                  : "border-transparent text-[#71717A] hover:text-[#A1A1AA]"
              }`}
            >
              <span>Chats</span>
              {conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0) > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("directory")}
              className={`py-2.5 font-medium border-b-2 transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === "directory"
                  ? "border-white text-[#F4F4F5] bg-white/[0.03]"
                  : "border-transparent text-[#71717A] hover:text-[#A1A1AA]"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Directory ({directory.length})</span>
            </button>
          </div>

          {/* Conversation / Directory List Scrollable */}
          <div className="flex-1 overflow-y-auto divide-y divide-white/[0.05]">
            {apiError ? (
              <div className="p-6 text-center space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#D97706]/10 border border-[#D97706]/20 text-[#D97706] flex items-center justify-center mx-auto">
                  <Shield className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-[#F4F4F5]">Team Chat Notice</h4>
                  <p className="text-[11px] text-[#A1A1AA] leading-relaxed max-w-xs mx-auto">
                    {apiError}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setApiError(null);
                    setLoadingList(true);
                    Promise.all([fetchConversations(), fetchDirectory()]).finally(() => setLoadingList(false));
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#18191D] hover:bg-[#22242A] border border-white/[0.08] text-xs font-medium text-neutral-200 hover:text-white transition-colors cursor-pointer"
                >
                  Retry Connection
                </button>
              </div>
            ) : loadingList ? (
              <div className="p-8 text-center text-xs text-[#71717A] space-y-2">
                <Loader2 className="w-5 h-5 animate-spin mx-auto text-neutral-400" />
                <p>Loading messages & team directory...</p>
              </div>
            ) : activeTab === "chats" ? (
              /* Chats Tab */
              filteredConversations.length === 0 ? (
                <div className="p-8 text-center space-y-3 text-xs text-[#71717A]">
                  <MessageSquare className="w-8 h-8 text-neutral-600 mx-auto" />
                  <p>No active conversations yet.</p>
                  <button
                    onClick={() => setActiveTab("directory")}
                    className="text-xs font-medium text-neutral-200 hover:text-white underline cursor-pointer"
                  >
                    Open Directory to message a colleague
                  </button>
                </div>
              ) : (
                filteredConversations.map((c) => {
                  const isSelected = activeConv?.id === c.id;
                  return (
                    <div
                      key={c.id}
                      onClick={() => setActiveConv(c)}
                      className={`p-3.5 flex items-start gap-3 cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-white/[0.06] border-l-2 border-l-white"
                          : "hover:bg-white/[0.03]"
                      }`}
                    >
                      {/* Avatar */}
                      <div className="relative shrink-0 mt-0.5">
                        <div className="w-10 h-10 rounded-full bg-[#18191D] border border-white/[0.08] flex items-center justify-center text-xs font-semibold text-neutral-200">
                          {c.isGroup ? (
                            <Users className="w-4 h-4 text-neutral-400" />
                          ) : (
                            getInitials(c.title)
                          )}
                        </div>
                        {c.unreadCount > 0 && (
                          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#34D399] ring-2 ring-[#111215]" />
                        )}
                      </div>

                      {/* Info & Last message */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <h4 className="text-xs font-semibold text-[#F4F4F5] truncate">
                            {c.title}
                          </h4>
                          <span className="text-[10px] text-[#71717A] tabular-nums shrink-0">
                            {c.lastMessage ? formatShortDate(c.lastMessage.createdAt) : ""}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 mt-1">
                          <p className="text-[11px] text-[#A1A1AA] truncate leading-tight">
                            {c.lastMessage ? (
                              <span>
                                {c.isGroup && <strong className="text-neutral-400">{c.lastMessage.senderName}: </strong>}
                                {c.lastMessage.content}
                              </span>
                            ) : (
                              <span className="italic text-[#71717A]">No messages yet</span>
                            )}
                          </p>

                          {c.unreadCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#34D399]/15 text-[#34D399] font-mono text-[9px] font-semibold border border-[#34D399]/25 shrink-0">
                              {c.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )
            ) : (
              /* Directory Tab */
              filteredDirectory.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#71717A]">
                  No team members found matching your search.
                </div>
              ) : (
                filteredDirectory.map((member) => (
                  <div
                    key={member.id}
                    onClick={() => startDirectMessage(member)}
                    className="p-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.03] cursor-pointer transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#18191D] border border-white/[0.08] flex items-center justify-center text-xs font-semibold text-neutral-200 shrink-0">
                        {getInitials(member.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-semibold text-[#F4F4F5] truncate group-hover:text-white">
                            {member.name}
                          </h4>
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-mono uppercase bg-[#18191D] text-[#A1A1AA] border border-white/[0.06] shrink-0">
                            {member.department}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#71717A] truncate mt-0.5">
                          {member.email}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="px-2.5 py-1 rounded-md bg-[#18191D] text-neutral-300 group-hover:text-white border border-white/[0.07] text-[10px] font-medium shrink-0"
                    >
                      Message
                    </button>
                  </div>
                ))
              )
            )}
          </div>
        </aside>

        {/* ── RIGHT PANE: Active Chat Thread (col-span-8) ──────────────────── */}
        <main
          className={`lg:col-span-8 flex flex-col h-full bg-[#09090B] ${
            !activeConv ? "hidden lg:flex" : "flex"
          }`}
        >
          {activeConv ? (
            <>
              {/* Active Chat Top Header */}
              <div className="h-16 px-4 border-b border-white/[0.07] flex items-center justify-between gap-3 bg-[#111215] shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Mobile Back Button */}
                  <button
                    onClick={() => setActiveConv(null)}
                    className="lg:hidden p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
                    aria-label="Back to conversations list"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  {/* Colleague / Group Avatar */}
                  <div className="w-9 h-9 rounded-full bg-[#18191D] border border-white/[0.08] flex items-center justify-center text-xs font-semibold text-neutral-200 shrink-0">
                    {activeConv.isGroup ? (
                      <Users className="w-4 h-4 text-neutral-400" />
                    ) : (
                      getInitials(activeConv.title)
                    )}
                  </div>

                  {/* Colleague Details */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-[#F4F4F5] truncate">
                        {activeConv.title}
                      </h3>
                      {activeConv.otherUser?.department && (
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-mono uppercase bg-[#18191D] text-[#A1A1AA] border border-white/[0.08] shrink-0">
                          {activeConv.otherUser.department}
                        </span>
                      )}
                      {activeConv.isGroup && (
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-mono uppercase bg-[#18191D] text-[#A1A1AA] border border-white/[0.08] shrink-0">
                          Group ({activeConv.participantsCount} members)
                        </span>
                      )}
                    </div>
                    {activeConv.otherUser?.email && (
                      <p className="text-[11px] text-[#71717A] truncate">
                        {activeConv.otherUser.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-[11px] text-[#71717A] font-mono hidden sm:block">
                  Live encrypted internal channel
                </div>
              </div>

              {/* Messages Feed Container */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3.5 bg-[#09090B]">
                {loadingMessages ? (
                  <div className="flex flex-col items-center justify-center h-full text-xs text-[#71717A] space-y-2">
                    <Loader2 className="w-6 h-6 animate-spin text-neutral-400" />
                    <p>Loading messages...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-3 p-6">
                    <div className="w-12 h-12 rounded-xl bg-[#111215] border border-white/[0.07] flex items-center justify-center text-neutral-400">
                      <MessageSquare className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-[#F4F4F5]">Start of Conversation</h4>
                      <p className="text-xs text-[#71717A] max-w-sm mt-1">
                        Send a message to begin collaborating with {activeConv.title}.
                      </p>
                    </div>
                  </div>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${m.isMine ? "items-end" : "items-start"}`}
                    >
                      {/* Sender label in group chats */}
                      {!m.isMine && activeConv.isGroup && (
                        <span className="text-[10px] font-medium text-neutral-400 mb-1 pl-1">
                          {m.senderName} • {m.senderDepartment}
                        </span>
                      )}

                      {/* Message Bubble */}
                      <div
                        className={`rounded-2xl px-4 py-2.5 max-w-[85%] sm:max-w-[70%] break-words text-xs shadow-2xs ${
                          m.isMine
                            ? "bg-[#F4F4F5] text-[#09090B] rounded-tr-xs"
                            : "bg-[#18191D] text-neutral-100 border border-white/[0.07] rounded-tl-xs"
                        }`}
                      >
                        {/* Attachment Link if present */}
                        {m.attachmentUrl && (
                          <a
                            href={m.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center gap-2 p-2 rounded-lg mb-2 text-xs font-medium border ${
                              m.isMine
                                ? "bg-black/[0.06] border-black/10 text-[#09090B]"
                                : "bg-[#0E0F12] border-white/[0.08] text-neutral-200 hover:text-white"
                            }`}
                          >
                            <FileText className="w-4 h-4 shrink-0" />
                            <span className="truncate flex-1">
                              {m.attachmentName || "View Attachment"}
                            </span>
                            <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                          </a>
                        )}

                        <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>

                        <div
                          className={`text-[9px] tabular-nums text-right mt-1.5 flex items-center justify-end gap-1 ${
                            m.isMine ? "text-[#09090B]/60" : "text-[#71717A]"
                          }`}
                        >
                          <span>{formatISTTime(m.createdAt)}</span>
                          {m.isMine && <CheckCheck className="w-3 h-3 stroke-[2.5]" />}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Bottom Message Composer */}
              <form
                onSubmit={handleSendMessage}
                className="p-3 sm:p-4 border-t border-white/[0.07] bg-[#111215] flex items-end gap-2.5 shrink-0"
              >
                <div className="flex-1 relative">
                  <textarea
                    rows={1}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder={`Message ${activeConv.title}... (Enter to send, Shift+Enter for new line)`}
                    className="w-full bg-[#0B0C0F] border border-white/[0.08] text-xs text-[#F4F4F5] placeholder:text-neutral-500 rounded-xl px-3.5 py-3 resize-none focus:outline-hidden focus:border-white/20 transition-colors max-h-32 leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!inputText.trim() || sending}
                  className="h-10 px-4 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#09090B] font-medium text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer shrink-0 shadow-xs active:scale-95"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Send</span>
                      <Send className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            /* Empty State: No conversation selected */
            <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-[#111215] border border-white/[0.07] flex items-center justify-center text-neutral-400 shadow-xs">
                <MessageSquare className="w-8 h-8" />
              </div>
              <div className="max-w-md space-y-1">
                <h3 className="text-base font-semibold text-[#F4F4F5] tracking-tight">
                  Axivon Internal Team Chat
                </h3>
                <p className="text-xs text-[#71717A] leading-relaxed">
                  Select a colleague from the Directory or click an existing conversation on the left to start collaborating in real-time.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ── New Group Modal ──────────────────────────────────────────────── */}
      {groupModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111215] border border-white/[0.08] rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
              <h3 className="text-sm font-semibold text-[#F4F4F5]">Create Team Discussion Group</h3>
              <button
                onClick={() => setGroupModalOpen(false)}
                className="p-1 rounded-md text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {groupError && (
              <div className="p-3 rounded-lg bg-[#F87171]/10 border border-[#F87171]/20 text-[#F87171] text-xs">
                {groupError}
              </div>
            )}

            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                  Group Title / Subject
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mobile App Dev, Robotics Team, Marketing Sync..."
                  value={groupTitle}
                  onChange={(e) => setGroupTitle(e.target.value)}
                  className="w-full bg-[#0B0C0F] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-neutral-500 focus:outline-hidden focus:border-white/20"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                  Select Team Members ({selectedGroupMemberIds.length} selected)
                </label>
                <div className="max-h-48 overflow-y-auto border border-white/[0.07] rounded-lg p-2 space-y-1 bg-[#0B0C0F]">
                  {directory.map((m) => {
                    const isChecked = selectedGroupMemberIds.includes(m.id);
                    return (
                      <label
                        key={m.id}
                        className="flex items-center justify-between p-2 rounded-md hover:bg-white/[0.04] cursor-pointer text-xs"
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedGroupMemberIds((prev) => [...prev, m.id]);
                              } else {
                                setSelectedGroupMemberIds((prev) =>
                                  prev.filter((id) => id !== m.id)
                                );
                              }
                            }}
                            className="rounded border-white/20 text-white focus:ring-0"
                          />
                          <span className="font-medium text-[#F4F4F5] truncate">{m.name}</span>
                          <span className="text-[10px] text-[#71717A] truncate">({m.department})</span>
                        </div>
                        <span className="text-[10px] font-mono uppercase text-[#71717A] shrink-0">
                          {m.role}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setGroupModalOpen(false)}
                  className="px-3 py-2 rounded-lg bg-[#18191D] hover:bg-[#22242A] text-xs font-medium text-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingGroup}
                  className="px-4 py-2 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-medium disabled:opacity-50"
                >
                  {creatingGroup ? "Creating..." : "Create Discussion"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
