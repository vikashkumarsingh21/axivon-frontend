"use client";

import React, { useState, useEffect } from "react";
import { Copy, Check, Share2 } from "lucide-react";
import { FaWhatsapp, FaLinkedin, FaTwitter } from "react-icons/fa";

interface DirectShareBarProps {
  title: string;
  slug: string;
}

export default function DirectShareBar({ title, slug }: DirectShareBarProps) {
  const [copied, setCopied] = useState(false);
  const [currentUrl, setCurrentUrl] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentUrl(`${window.location.origin}/blog/${slug}`);
    }
  }, [slug]);

  const handleCopyLink = async () => {
    try {
      const urlToCopy = currentUrl || `https://axivontech.in/blog/${slug}`;
      await navigator.clipboard.writeText(urlToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      setCopied(false);
    }
  };

  const encodedUrl = encodeURIComponent(currentUrl || `https://axivontech.in/blog/${slug}`);
  const encodedTitle = encodeURIComponent(title);

  const shareLinks = {
    whatsapp: `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
  };

  return (
    <div className="relative py-4 px-4 sm:px-5 rounded-2xl bg-[#111215] border border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-xs font-medium text-neutral-400">
        <Share2 className="w-4 h-4 text-neutral-400" />
        <span>Share this guide:</span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {/* WhatsApp */}
        <a
          href={shareLinks.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-neutral-300 hover:text-white border border-white/[0.06] text-xs font-medium transition-colors"
          title="Share on WhatsApp"
        >
          <FaWhatsapp className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden xs:inline">WhatsApp</span>
        </a>

        {/* LinkedIn */}
        <a
          href={shareLinks.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-neutral-300 hover:text-white border border-white/[0.06] text-xs font-medium transition-colors"
          title="Share on LinkedIn"
        >
          <FaLinkedin className="w-3.5 h-3.5 text-neutral-300" />
          <span className="hidden xs:inline">LinkedIn</span>
        </a>

        {/* X / Twitter */}
        <a
          href={shareLinks.twitter}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-neutral-300 hover:text-white border border-white/[0.06] text-xs font-medium transition-colors"
          title="Share on X"
        >
          <FaTwitter className="w-3.5 h-3.5 text-neutral-300" />
          <span className="hidden xs:inline">X (Twitter)</span>
        </a>

        {/* Copy Link */}
        <button
          onClick={handleCopyLink}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
            copied
              ? "bg-white text-[#09090B] font-semibold"
              : "bg-white/[0.05] hover:bg-white/[0.1] text-neutral-200 border border-white/[0.08]"
          }`}
          title="Copy Link to Clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
