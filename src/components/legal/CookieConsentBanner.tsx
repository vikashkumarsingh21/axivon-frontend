"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cookie, ShieldCheck, X, Sliders } from "lucide-react";
import {
  getStoredConsent,
  acceptAllCookies,
  rejectOptionalCookies,
  CONSENT_EVENT_NAME,
} from "@/lib/legal/cookie-consent";
import CookiePreferenceModal from "./CookiePreferenceModal";

export default function CookieConsentBanner() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = getStoredConsent();
    if (!stored) {
      // Delay slightly for smooth entrance
      const timer = setTimeout(() => setIsVisible(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const handleConsentUpdate = () => {
      setIsVisible(false);
    };
    window.addEventListener(CONSENT_EVENT_NAME, handleConsentUpdate);
    return () => window.removeEventListener(CONSENT_EVENT_NAME, handleConsentUpdate);
  }, []);

  if (!mounted) return null;

  // Suppress in internal operational portals so bottom actions & pagination are never obstructed
  const isPortal = pathname?.startsWith("/broker") || 
                   pathname?.startsWith("/employee") || 
                   pathname?.startsWith("/admin") || 
                   pathname?.startsWith("/client");
  if (isPortal) return null;

  const handleAcceptAll = () => {
    acceptAllCookies();
    setIsVisible(false);
  };

  const handleRejectOptional = () => {
    rejectOptionalCookies();
    setIsVisible(false);
  };

  return (
    <>
      {isVisible && (
        <aside data-cookie-banner
          aria-label="Cookie consent banner"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 animate-in slide-in-from-bottom-5 duration-300"
        >
          <div className="bg-[#FFFFFF] border border-[#DFDDD6] rounded-xl p-5 relative">
            <div className="flex items-start gap-3 mb-3">
              <div className="p-2 rounded-lg bg-[#E7ECE9] border border-[#B7C5BE] text-[#2F4F46] shrink-0">
                <Cookie className="w-4 h-4" />
              </div>
              <div className="flex-1 pr-6">
                <h3 className="text-sm font-semibold text-[#161817] mb-1">
                  We Respect Your Privacy
                </h3>
                <p className="text-xs text-[#525754] leading-relaxed">
                  We use cookies to maintain secure sessions, verify anti-bot protection, and understand how our services are used in compliance with the DPDP Act 2023. Read our{" "}
                  <Link href="/cookie-policy" className="text-[#2F4F46] font-medium underline underline-offset-2 hover:text-[#233C35]">
                    Cookie Policy
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy-policy" className="text-[#2F4F46] font-medium underline underline-offset-2 hover:text-[#233C35]">
                    Privacy Policy
                  </Link>.
                </p>
              </div>
              <button
                onClick={handleRejectOptional}
                className="absolute top-4 right-4 p-1 text-[#525754] hover:text-[#161817] transition-colors"
                aria-label="Dismiss banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#DFDDD6]">
              <button
                onClick={handleAcceptAll}
                className="flex-1 min-w-[120px] py-2 px-3 text-xs font-semibold text-[#FFFFFF] bg-[#2F4F46] hover:bg-[#233C35] rounded-lg transition-colors cursor-pointer text-center"
              >
                Accept All
              </button>
              <button
                onClick={handleRejectOptional}
                className="flex-1 min-w-[120px] py-2 px-3 text-xs font-semibold text-[#161817] hover:bg-[#E8E5DD] bg-[#EFECE6] border border-[#DFDDD6] rounded-lg transition-colors cursor-pointer text-center"
              >
                Reject Non-Essential
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                className="w-full py-1.5 text-[11px] font-medium text-[#525754] hover:text-[#2F4F46] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sliders className="w-3 h-3" />
                Customize Preferences
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Preferences Modal */}
      <CookiePreferenceModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
