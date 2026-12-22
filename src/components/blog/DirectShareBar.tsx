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
    <div className="relative py-4 px-4 sm:px-5 rounded-2xl bg-[#FFFFFF] border border-[#DFDDD6] flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-xs font-medium text-[#525754]">
        <Share2 className="w-4 h-4 text-[#525754]" />
        <span>Share this guide:</span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {/* WhatsApp */}
        <a
          href={shareLinks.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFECE6] hover:bg-white/[0.08] text-[#2E3230] hover:text-[#2F4F46] border border-[#DFDDD6] text-xs font-medium transition-colors"
          title="Share on WhatsApp"
        >
          <FaWhatsapp className="w-3.5 h-3.5 text-[#2F4F46]" />
          <span className="hidden xs:inline">WhatsApp</span>
        </a>

        {/* LinkedIn */}
        <a
          href={shareLinks.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFECE6] hover:bg-white/[0.08] text-[#2E3230] hover:text-[#2F4F46] border border-[#DFDDD6] text-xs font-medium transition-colors"
          title="Share on LinkedIn"
        >
          <FaLinkedin className="w-3.5 h-3.5 text-[#2E3230]" />
          <span className="hidden xs:inline">LinkedIn</span>
        </a>

        {/* X / Twitter */}
        <a
          href={shareLinks.twitter}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFECE6] hover:bg-white/[0.08] text-[#2E3230] hover:text-[#2F4F46] border border-[#DFDDD6] text-xs font-medium transition-colors"
          title="Share on X"
        >
          <FaTwitter className="w-3.5 h-3.5 text-[#2E3230]" />
          <span className="hidden xs:inline">X (Twitter)</span>
        </a>

        {/* Copy Link */}
        <button
          type="button"
          onClick={handleCopyLink}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors border ${
            copied
              ? "bg-[#2F4F46] border-[#2F4F46] text-[#F7F6F2] font-semibold"
              : "bg-[#EFECE6] hover:bg-[#E7E2D6] text-[#181715] border-[#DDD6C8]"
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
