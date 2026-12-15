"use client";

import { CONTACT_CONFIG } from "@/config/contact";
import { useMotionPreference } from "@/hooks/useMotionPreference";

import { useEffect, useState, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import { Sparkles, MessageSquare, ChevronDown, RefreshCw } from "lucide-react";
import { Message } from "./types";
import { ChatHeader } from "./ChatHeader";
import { ChatWelcome } from "./ChatWelcome";
import { ChatMessage } from "./ChatMessage";
import { TypingIndicator } from "./TypingIndicator";
import { MessageInput } from "./MessageInput";
import { AIRole } from "@/lib/ai/types";
import { fetchCachedJson, getClientApiUrl } from "@/lib/public-api-cache";
import { isPortalOrStandaloneRoute } from "@/lib/utils";

interface ChatbotConfig {
  enabled: boolean;
  botName: string;
}

export default function ChatWidget() {
  const pathname = usePathname();
  const shouldReduceMotion = useMotionPreference();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState("");
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);

  const [role, setRole] = useState<AIRole>("GUEST");
  const [userName, setUserName] = useState<string | undefined>(undefined);
  const [config, setConfig] = useState<ChatbotConfig>({
    enabled: true,
    botName: "Axivon Assistant",
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const hasCheckedSessionRef = useRef(false);

  // Check authenticated session lazily when the user opens the chat widget
  // so anonymous visitors do not trigger a /auth/session call on every public page load.
  useEffect(() => {
    if (!isOpen || hasCheckedSessionRef.current) return;
    hasCheckedSessionRef.current = true;
    let isMounted = true;
    async function initContext() {
      try {
        const data = await fetchCachedJson<{
          authenticated?: boolean;
          role?: string;
          user?: { name?: string; role?: string };
        }>("/api/v1/auth/session", {
          ttlMs: 60_000,
          credentials: "include",
        });
        if (isMounted && data?.authenticated) {
          const resolvedRole = data.role || data.user?.role;
          if (resolvedRole) setRole(resolvedRole as AIRole);
          if (data.user?.name) setUserName(data.user.name);
        }
      } catch {
        // Defaults to GUEST
      }
    }
    initContext();
    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  // Auto-scroll smoothly to bottom on new messages
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth" });
  }, [shouldReduceMotion]);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isTyping, isOpen, scrollToBottom]);

  // Lock body scroll on mobile view when full-viewport drawer is expanded
  useEffect(() => {
    if (isOpen && typeof window !== "undefined" && window.innerWidth < 640) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    setNetworkError(null);
    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const historyPayload = messages.slice(-6).map((m) => ({
        role: m.sender === "user" ? ("user" as const) : ("assistant" as const),
        content: m.text,
      }));

      const payload: {
        message: string;
        conversationId?: string;
        history?: Array<{ role: string; content: string }>;
      } = {
        message: text,
        history: historyPayload,
      };

      if (conversationId) payload.conversationId = conversationId;

      // Phase 1 Modern AI Worker Backend
      const res = await fetch(getClientApiUrl("/api/v1/ai/chat"), { credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      const aiPayload = data.data || data;
      if (aiPayload.conversationId || data.conversationId) {
        setConversationId(aiPayload.conversationId || data.conversationId);
      }
      if (aiPayload.role || data.role) {
        setRole((aiPayload.role || data.role) as AIRole);
      }

      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: aiPayload.reply || data.reply || "Thank you for reaching out. How else can I assist your business?",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        actionCards: aiPayload.actionCards || data.actionCards || [],
        role: aiPayload.role || data.role,
        toolsExecuted: aiPayload.toolsExecuted || data.toolsExecuted || [],
      };

      setMessages((prev) => [...prev, botMsg]);
      if (!isOpen) {
        setUnreadCount((c) => c + 1);
      }
    } catch {
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        sender: "bot",
        text: `I was momentarily unable to process this request. Please try again or feel free to contact our engineering team directly at **${CONTACT_CONFIG.email}**.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isError: true,
        canRetry: true,
      };
      setMessages((prev) => [...prev, errorMsg]);
      setDraftText(text);
      setNetworkError("Connection interrupted. You can retry sending.");
    } finally {
      setIsTyping(false);
    }
  };

  const handleRetry = (lastText: string) => {
    setMessages((prev) => prev.filter((m) => !m.isError));
    handleSend(lastText);
  };

  const handleLeadComplete = (name: string) => {
    const confirmationMsg: Message = {
      id: `bot-lead-${Date.now()}`,
      sender: "bot",
      text: `Thank you, **${name}**! Your consultation inquiry has been registered. A senior engineer from Axivon Technologies will review your specifications and contact you within 24 hours.`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) =>
      prev.map((m) => (m.isLeadCapture ? { ...m, isLeadCapture: false } : m)).concat(confirmationMsg)
    );
  };

  const handleLeadCancel = () => {
    setMessages((prev) =>
      prev.map((m) => (m.isLeadCapture ? { ...m, isLeadCapture: false } : m))
    );
  };

  const handleResetConversation = () => {
    setMessages([]);
    setConversationId(null);
    setNetworkError(null);
    setDraftText("");
  };

  // Do not render if administratively disabled or on portal/auth/demo standalone views
  if (config.enabled === false || isPortalOrStandaloneRoute(pathname)) {
    return null;
  }

  return (
    <aside data-floating-contact
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[9999] flex flex-col items-end print:hidden"
      aria-label="Axivon Company Assistant"
    >
      <AnimatePresence>
        {isOpen && (
          <m.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col bg-[#0B0D10] sm:absolute sm:inset-auto sm:bottom-[76px] sm:right-0 sm:h-[620px] sm:w-[410px] sm:max-h-[min(620px,80vh)] sm:rounded-2xl sm:border sm:border-[#262D37] sm:bg-[#11151A] sm:shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden"
          >
            {/* Executive Smart Role Header */}
            <ChatHeader
              onClose={() => setIsOpen(false)}
              onReset={handleResetConversation}
              botName={config.botName}
              role={role}
            />

            {/* Scrollable Conversation Stream */}
            <div
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto bg-[#0B0D10] sm:bg-[#11151A] scrollbar-thin scrollbar-thumb-[#262D37]"
              role="log"
              aria-live="polite"
            >
              {messages.length === 0 ? (
                <ChatWelcome
                  onSelect={handleSend}
                  role={role}
                  userName={userName}
                />
              ) : (
                <div className="flex flex-col p-4 sm:p-5">
                  {messages.map((msg) => (
                    <ChatMessage
                      key={msg.id}
                      msg={msg}
                      conversationId={conversationId}
                      onLeadComplete={handleLeadComplete}
                      onLeadCancel={handleLeadCancel}
                      onRetry={handleRetry}
                    />
                  ))}
                  {isTyping && <TypingIndicator />}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Network / Error Notice */}
            {networkError && (
              <div className="flex items-center justify-between px-4 py-2 bg-red-500/10 border-t border-red-500/20 text-red-400 text-xs">
                <span>{networkError}</span>
                <button
                  onClick={() => handleSend(draftText)}
                  className="inline-flex items-center gap-1 font-semibold text-[#10B981] hover:underline"
                >
                  <RefreshCw className="h-3 w-3" /> Retry
                </button>
              </div>
            )}

            {/* Input Composer with Safe Area Padding */}
            <MessageInput onSend={handleSend} disabled={isTyping} draftText={draftText} />
          </m.div>
        )}
      </AnimatePresence>

      {/* Refined Executive Matte Floating Launcher Button */}
      <m.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-center"
      >
        <button
          type="button"
          onClick={() => {
            setIsOpen((prev) => !prev);
            if (!isOpen) setUnreadCount(0);
          }}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close Axivon Assistant" : "Open Axivon Assistant"}
          className="group relative flex min-h-[48px] items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#111215] px-4 py-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.55)] transition-all duration-120 ease-out hover:border-white/20 hover:bg-[#17191E] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
        >
          {/* Logo / Bot Icon Avatar */}
          <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#0B0C0F] border border-white/[0.08] text-emerald-400 shadow-xs transition-transform duration-120 group-hover:scale-105">
            {!logoError ? (
              <Image
                src="/assets/logo/logo-icon.png"
                alt="Axivon"
                width={18}
                height={18}
                className="h-4 w-4 object-contain"
                onError={() => setLogoError(true)}
              />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            )}
            <span
              className="absolute -bottom-0.5 -right-0.5 flex h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#111215]"
              title="Online"
            />
          </div>

          {/* Launcher Text */}
          <div className="flex flex-col text-left pr-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-[#F3F5F7] tracking-tight group-hover:text-white transition-colors">
                Axivon Assistant
              </span>
            </div>
            <span className="text-[10px] font-medium text-neutral-400">AI Company Worker</span>
          </div>

          {/* Unread Message Pill */}
          {unreadCount > 0 && !isOpen && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#F4F4F5] px-1.5 text-[10px] font-bold text-[#09090B] shadow-xs">
              {unreadCount}
            </span>
          )}

          {/* Expand/Collapse Chevron or Message Icon */}
          <div className="ml-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#0B0C0F] border border-white/[0.08] text-neutral-400 transition-colors group-hover:border-white/20 group-hover:text-[#F3F5F7]">
            {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <MessageSquare className="h-3.5 w-3.5" />}
          </div>
        </button>
      </m.div>
    </aside>
  );
}
