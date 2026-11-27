"use client";

import { useState, useRef, useEffect } from "react";
import { ArrowUp, Loader2 } from "lucide-react";

interface MessageInputProps {
  onSend: (text: string) => void;
  disabled: boolean;
  draftText?: string;
}

const MAX_CHAR_LIMIT = 1000;

export function MessageInput({ onSend, disabled, draftText = "" }: MessageInputProps) {
  const [text, setText] = useState(draftText);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (draftText && !text) {
      setText(draftText);
    }
  }, [draftText]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (trimmed && !disabled) {
      onSend(trimmed);
      setText("");
      if (inputRef.current) {
        inputRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea dynamically
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`;
    }
  }, [text]);

  const charCount = text.length;
  const isNearLimit = charCount > 750;
  const isAtLimit = charCount >= MAX_CHAR_LIMIT;

  return (
    <div className="p-3 sm:p-3.5 border-t border-[#262D37] bg-[#11151A] sm:rounded-b-2xl pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
      <div className="relative flex items-end gap-2 rounded-xl border border-[#262D37] bg-[#14181F] p-1.5 focus-within:border-[#6D28D9] focus-within:ring-1 focus-within:ring-[#6D28D9]/40 transition-all duration-150">
        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => {
            if (e.target.value.length <= MAX_CHAR_LIMIT) {
              setText(e.target.value);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question or enter requirements..."
          disabled={disabled}
          rows={1}
          aria-label="Message input"
          className="flex-1 max-h-[120px] resize-none border-0 bg-transparent px-2.5 py-1.5 text-xs text-[#F3F5F7] placeholder-[#7D8795] focus:outline-none focus:ring-0 disabled:opacity-50 scrollbar-none"
        />

        {/* Action Controls */}
        <div className="flex items-center gap-1 shrink-0 pb-0.5">
          {isNearLimit && (
            <span
              className={`text-[10px] font-mono pr-1 ${
                isAtLimit ? "text-red-400 font-bold" : "text-[#7D8795]"
              }`}
            >
              {MAX_CHAR_LIMIT - charCount}
            </span>
          )}

          <button
            type="button"
            onClick={handleSend}
            disabled={!text.trim() || disabled}
            aria-label="Send message"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#6D28D9] text-white shadow-xs transition-all duration-150 hover:bg-[#5B21B6] active:scale-95 disabled:pointer-events-none disabled:opacity-30 disabled:hover:bg-[#6D28D9]"
          >
            {disabled ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ArrowUp className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
      <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-[#7D8795]">
        <span>Press Enter to send, Shift + Enter for new line</span>
        <span className="font-mono">Axivon AI v2.0</span>
      </div>
    </div>
  );
}
