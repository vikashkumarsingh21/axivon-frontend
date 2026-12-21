"use client";

import React, { useState } from "react";
import {
  Download,
  Smartphone,
  ShieldCheck,
  Copy,
  Check,
  Globe,
  ChevronRight,
} from "lucide-react";
import { QrCodeSvg } from "@/features/app-mode/components/QrCodeSvg";
import { trackDownloadResource } from "@/lib/analytics";

const DOWNLOAD_PAGE_URL = "https://axivontech.in/download";

export function DownloadClient() {
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(DOWNLOAD_PAGE_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const content = {
    en: {
      badge: "Android preview · Debug APK",
      title: "Download the Axivon Android preview",
      subtitle: "Sign in to your workspace or explore the offline demo with sample data.",
      downloadBtn: "Download Application",
      directInfo: "Android preview · Workspace and offline demo",
      qrTitle: "Scan with your Android phone",
      qrDesc: "Point your phone camera to download directly on your device:",
      copyBtn: "Copy Link",
      copiedBtn: "Link Copied!",
      installHeading: "How to Install the APK in 3 Steps",
      step1Title: "1. Download APK",
      step1Desc: "Tap the download button. The APK file will start downloading to your phone's Downloads folder.",
      step2Title: "2. Allow Installation",
      step2Desc: "If Android asks for permission, enable ‘Install unknown apps’ for the browser or file manager opening the APK.",
      step3Title: "3. Open the preview",
      step3Desc: "Open axivon-technologies.apk, tap Install, then open Axivon Preview. Sign in with your Axivon account or choose the offline demo.",
    },
    hi: {
      badge: "एंड्रॉयड प्रीव्यू · डीबग APK",
      title: "Axivon का एंड्रॉयड प्रीव्यू डाउनलोड करें",
      subtitle: "अपने खाते से वर्कस्पेस में साइन इन करें या सैंपल डेटा के साथ ऑफलाइन डेमो देखें।",
      downloadBtn: "ऐप डाउनलोड करें",
      directInfo: "एंड्रॉयड प्रीव्यू · वर्कस्पेस और ऑफलाइन डेमो",
      qrTitle: "अपने फोन से स्कैन करें",
      qrDesc: "सीधे फोन पर डाउनलोड करने के लिए कैमरे से QR कोड स्कैन करें:",
      copyBtn: "लिंक कॉपी करें",
      copiedBtn: "कॉपी हो गया!",
      installHeading: "3 आसान स्टेप्स में APK इंस्टॉल करें",
      step1Title: "1. APK डाउनलोड करें",
      step1Desc: "डाउनलोड बटन पर टैप करें। APK फाइल आपके फोन में डाउनलोड होना शुरू हो जाएगी।",
      step2Title: "2. अनुमति दें",
      step2Desc: "यदि फोन 'Install unknown apps' की अनुमति मांगे, तो सेटिंग्स में जाकर क्रोम/ब्राउज़र को अनुमति दें।",
      step3Title: "3. प्रीव्यू खोलें",
      step3Desc: "axivon-technologies.apk खोलें, इंस्टॉल करें और Axivon Preview शुरू करें। साइन इन करें या ऑफलाइन डेमो चुनें।",
    },
  }[lang];

  return (
    <div className="relative min-h-screen bg-[#1C1B19] text-[#F3F5F7] overflow-hidden pt-28 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        {/* Top bar with language switcher */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "hi" : "en")}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-neutral-300 transition-colors shadow-sm"
          >
            <Globe className="w-4 h-4 text-[#E3AF91]" />
            <span>{lang === "en" ? "हिन्दी में देखें" : "View in English"}</span>
          </button>
        </div>

        {/* HERO SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#362B24] border border-[#695044] text-[#E3AF91] text-xs font-semibold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-[#D49B7F]" />
              <span>{content.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {content.title}
            </h1>

            <p className="text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              {content.subtitle}
            </p>

            {/* Direct Download Call-to-Action */}
            <div className="pt-2 space-y-3 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <a
                href="/downloads/axivon-technologies.apk"
                download="axivon-technologies.apk"
                onClick={() => trackDownloadResource("axivon-android-preview-apk", "download_page")}
                className="w-full sm:w-auto min-h-[52px] px-8 py-4 rounded-xl bg-[#F4EFE8] hover:bg-[#E6DACB] active:bg-[#D8C8B8] text-[#1C1B19] font-bold text-base inline-flex items-center justify-center gap-3 transition-all duration-200 shadow-[0_2px_0_#8b7766] hover:-translate-y-0.5 cursor-pointer"
              >
                <Download className="w-5 h-5" />
                <span>{content.downloadBtn}</span>
              </a>

              <a
                href="#how-to-install"
                className="w-full sm:w-auto min-h-[52px] px-6 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>{lang === "en" ? "Installation Guide" : "इंस्टॉल करने की विधि"}</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </a>
            </div>

            <div className="pt-2 flex items-center justify-center lg:justify-start gap-3 text-xs text-neutral-400">
              <ShieldCheck className="w-4 h-4 text-[#E3AF91] shrink-0" />
              <span>{content.directInfo}</span>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#292621] px-4 py-3 text-xs text-neutral-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
              {lang === "en"
                ? "Direct Android APK download is available now. Google Play Store and Apple App Store releases are coming soon."
                : "डायरेक्ट एंड्रॉयड APK डाउनलोड अभी उपलब्ध है। Google Play Store और Apple App Store वर्जन जल्द ही आ रहे हैं।"}
            </div>
          </div>

          {/* QR Code & Phone Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm rounded-2xl bg-[#25231F] border border-white/10 p-6 sm:p-7 shadow-2xl relative overflow-hidden space-y-5 text-center">
              <div className="p-2.5 rounded-xl bg-[#362B24] border border-[#695044] text-[#E3AF91] inline-flex items-center justify-center mx-auto">
                <Smartphone className="w-6 h-6" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">{content.qrTitle}</h3>
                <p className="mt-1 text-xs text-neutral-400 leading-relaxed">{content.qrDesc}</p>
              </div>

              <div className="flex justify-center p-3 bg-white rounded-xl shadow-inner w-fit mx-auto">
                <QrCodeSvg value={DOWNLOAD_PAGE_URL} size={160} />
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-2 w-full">
                  <input
                    type="text"
                    readOnly
                    value={DOWNLOAD_PAGE_URL}
                    className="flex-1 min-h-[40px] px-3 text-xs bg-black/40 border border-white/10 rounded-lg text-neutral-300 focus:outline-none select-all"
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="min-h-[40px] px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-white inline-flex items-center gap-1.5 transition-colors shrink-0"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#E3AF91]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? content.copiedBtn : content.copyBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3-STEP INSTALLATION GUIDE */}
        <div id="how-to-install" className="pt-8 border-t border-white/10 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {content.installHeading}
            </h2>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl bg-[#25231F] border border-white/10 p-6 space-y-3 relative">
              <div className="w-10 h-10 rounded-lg bg-[#362B24] border border-[#695044] text-[#E3AF91] flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="text-base font-semibold text-white">{content.step1Title}</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">{content.step1Desc}</p>
            </div>

            <div className="rounded-xl bg-[#25231F] border border-white/10 p-6 space-y-3 relative">
              <div className="w-10 h-10 rounded-lg bg-[#362B24] border border-[#695044] text-[#E3AF91] flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="text-base font-semibold text-white">{content.step2Title}</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">{content.step2Desc}</p>
            </div>

            <div className="rounded-xl bg-[#25231F] border border-white/10 p-6 space-y-3 relative">
              <div className="w-10 h-10 rounded-lg bg-[#362B24] border border-[#695044] text-[#E3AF91] flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="text-base font-semibold text-white">{content.step3Title}</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">{content.step3Desc}</p>
            </div>
          </div>
        </div>

        <div className="text-center">
          <a
            href="/download/axivon-app"
            onClick={() =>
              trackDownloadResource("axivon-employee-portal-apk", "download_page_employee_link")
            }
            className="underline text-[#E3AF91]"
          >
            {lang === "en" ? "Download the employee portal app" : "कर्मचारी पोर्टल ऐप डाउनलोड करें"}
          </a>
        </div>
      </div>
    </div>
  );
}
