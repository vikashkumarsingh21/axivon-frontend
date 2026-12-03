"use client";

import { useEffect, useState, use } from "react";
import { getClientApiUrl } from "@/lib/public-api-cache";
import {
  CreditCard,
  Clock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Download,
  Building2,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  ExternalLink,
} from "lucide-react";

interface PaymentDetails {
  id: string;
  token: string;
  label: string;
  amount: number;
  currency: string;
  status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED";
  expiresAt: string;
  gateway: "RAZORPAY" | "STRIPE";
  gatewayLinkUrl?: string | null;
  paidAt?: string | null;
  createdAt: string;
  client: {
    fullName: string;
    companyName?: string | null;
    email: string;
    phone?: string | null;
  } | null;
  project: {
    id: string;
    title: string;
    serviceType: string;
  };
  invoice?: {
    id: string;
    invoiceNumber: string;
    pdfUrl: string;
    issuedAt: string;
  } | null;
}

export default function BrandedPaymentPortalPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);

  const [loading, setLoading] = useState(true);
  const [payment, setPayment] = useState<PaymentDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState<{
    hours: number;
    minutes: number;
    seconds: number;
    isPast: boolean;
  }>({ hours: 0, minutes: 0, seconds: 0, isPast: false });

  const fetchPaymentDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(getClientApiUrl(`/api/v1/public/pay/${token}`));
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load payment link.");
      }

      setPayment(json.data);
    } catch (err: any) {
      setError(err.message || "Failed to load payment link.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentDetails();
  }, [token]);

  // Expiry Countdown interval
  useEffect(() => {
    if (!payment?.expiresAt) return;

    const calculateTimeLeft = () => {
      const difference = new Date(payment.expiresAt).getTime() - new Date().getTime();
      if (difference <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, isPast: true });
        if (payment.status === "PENDING") {
          setPayment((prev) => (prev ? { ...prev, status: "EXPIRED" } : null));
        }
        return;
      }

      const hours = Math.floor(difference / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ hours, minutes, seconds, isPast: false });
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [payment?.expiresAt, payment?.status]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0D10] text-[#F3F5F7] flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-[#e8a064] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#7E8997]">Connecting to secure payment gateway...</p>
        </div>
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="min-h-screen bg-[#0B0D10] text-[#F3F5F7] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#141820] border border-[#222730] rounded-2xl p-8 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
          <h1 className="text-xl font-bold text-white">Payment Link Unavailable</h1>
          <p className="text-sm text-[#7E8997]">{error || "This payment request link does not exist."}</p>
          <p className="text-xs text-[#525E6F]">
            Contact Axivon Finance at <a href="mailto:billing@axivontech.in" className="text-[#e8a064] underline">billing@axivontech.in</a>.
          </p>
        </div>
      </div>
    );
  }

  const isPaid = payment.status === "PAID";
  const isExpired = payment.status === "EXPIRED" || timeLeft.isPast;
  const isCancelled = payment.status === "CANCELLED";
  const isPending = payment.status === "PENDING" && !isExpired;

  const formattedAmount = `${payment.currency} ${payment.amount.toLocaleString("en-IN")}`;

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F3F5F7] py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-between">
      <div className="max-w-xl mx-auto w-full space-y-6">
        {/* Top Branding Header */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141820] border border-[#222730] text-[11px] font-bold text-[#e8a064] tracking-widest uppercase mb-1">
            <span className="w-2 h-2 rounded-full bg-[#e8a064]" />
            <span>Axivon Technologies</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Secure Payment Disbursement
          </h1>
          <p className="text-xs text-[#7E8997]">
            256-Bit SSL Encrypted Online Settlement • Ref: <span className="font-mono text-zinc-300">{payment.token.slice(-8).toUpperCase()}</span>
          </p>
        </div>

        {/* ─── STATE 1: EXPIRED ─── */}
        {isExpired && !isPaid && (
          <div className="bg-[#141820] border border-amber-500/30 rounded-2xl p-6 sm:p-8 text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto">
              <Clock className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Link Expired
              </span>
              <h2 className="text-xl font-bold text-white">This Payment Link Has Expired</h2>
              <p className="text-xs sm:text-sm text-[#A7B0BC] leading-relaxed max-w-md mx-auto">
                For security reasons and financial audit controls, Axivon payment links expire automatically after their designated timeframe. No charges can be made from this link.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0e1217] border border-[#222730] text-xs text-[#7E8997] space-y-1">
              <div>Invoice / Request Reference: <span className="text-white font-mono">{payment.label}</span></div>
              <div>Expired At: <span className="text-zinc-300">{new Date(payment.expiresAt).toLocaleString("en-IN")}</span></div>
            </div>

            <div className="pt-2">
              <a
                href="mailto:billing@axivontech.in?subject=Requesting%20New%20Payment%20Link"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-[#e8a064] text-zinc-950 hover:bg-[#d69055] transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>Request Updated Payment Link</span>
              </a>
            </div>
          </div>
        )}

        {/* ─── STATE 2: CANCELLED ─── */}
        {isCancelled && !isPaid && (
          <div className="bg-[#141820] border border-red-500/30 rounded-2xl p-6 text-center space-y-4">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
            <h2 className="text-xl font-bold text-white">Payment Request Cancelled</h2>
            <p className="text-xs text-[#7E8997]">
              This payment invoice request has been retracted or cancelled by the accounts team.
            </p>
          </div>
        )}

        {/* ─── STATE 3: PAID & VERIFIED ─── */}
        {isPaid && (
          <div className="bg-[#141820] border border-emerald-500/30 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Payment Verified &amp; Settled
              </span>
              <h2 className="text-2xl font-extrabold text-white">Payment Received in Full</h2>
              <p className="text-xs text-[#A7B0BC]">
                Thank you for your prompt settlement. Your project milestone has been credited and recorded in your ledger.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0e1217] border border-[#222730] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#7E8997]">Project:</span>
                <span className="text-white font-medium">{payment.project.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7E8997]">Milestone:</span>
                <span className="text-white">{payment.label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7E8997]">Amount Settled:</span>
                <span className="text-emerald-400 font-bold font-mono">{formattedAmount}</span>
              </div>
              {payment.paidAt && (
                <div className="flex justify-between">
                  <span className="text-[#7E8997]">Settled On:</span>
                  <span className="text-zinc-300">{new Date(payment.paidAt).toLocaleString("en-IN")}</span>
                </div>
              )}
              {payment.invoice?.invoiceNumber && (
                <div className="flex justify-between pt-1 border-t border-[#1f2530]">
                  <span className="text-[#7E8997]">Official Invoice No:</span>
                  <span className="text-[#e8a064] font-mono font-bold">{payment.invoice.invoiceNumber}</span>
                </div>
              )}
            </div>

            {payment.invoice && (
              <div className="text-center">
                <a
                  href={getClientApiUrl(`/api/v1/public/invoices/${payment.invoice.id}/pdf`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 text-zinc-950 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Official Tax Invoice PDF</span>
                </a>
              </div>
            )}
          </div>
        )}

        {/* ─── STATE 4: ACTIVE & PENDING PAYMENT ─── */}
        {isPending && (
          <div className="space-y-6">
            {/* Expiry Countdown Bar */}
            <div className="bg-[#141820] border border-amber-500/20 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-amber-400 font-semibold">
                <Clock className="w-4 h-4 animate-pulse shrink-0" />
                <span>Link Expires In:</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-white">
                <span className="px-2 py-0.5 rounded bg-[#0e1217] border border-[#2a3340]">
                  {String(timeLeft.hours).padStart(2, "0")}h
                </span>
                <span>:</span>
                <span className="px-2 py-0.5 rounded bg-[#0e1217] border border-[#2a3340]">
                  {String(timeLeft.minutes).padStart(2, "0")}m
                </span>
                <span>:</span>
                <span className="px-2 py-0.5 rounded bg-[#0e1217] border border-[#2a3340]">
                  {String(timeLeft.seconds).padStart(2, "0")}s
                </span>
              </div>
            </div>

            {/* Bill Details Card */}
            <div className="bg-[#141820] border border-[#222730] rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#7E8997]">
                  <span>Customer: {payment.client?.fullName}</span>
                  <span className="font-mono">{payment.client?.companyName}</span>
                </div>
                <h2 className="text-xl font-bold text-white">{payment.label}</h2>
                <p className="text-xs text-[#A7B0BC]">{payment.project.title}</p>
              </div>

              {/* Amount Display */}
              <div className="p-6 rounded-2xl bg-[#0e1217] border border-[#222730] text-center space-y-1">
                <span className="text-xs uppercase tracking-wider text-[#7E8997] font-semibold">Total Amount Due</span>
                <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  <span className="text-[#e8a064]">{payment.currency}</span> {payment.amount.toLocaleString("en-IN")}
                </div>
                <p className="text-[11px] text-[#525E6F]">Zero transaction fees added at checkout.</p>
              </div>

              {/* Gateway Selection & Proceed */}
              <div className="space-y-3">
                <a
                  href={payment.gatewayLinkUrl || "#"}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-[#e8a064] text-zinc-950 hover:bg-[#d69055] transition-all shadow-lg shadow-[#e8a064]/20"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Proceed to Secure Payment ({payment.gateway})</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <div className="flex items-center justify-center gap-4 text-[11px] text-[#7E8997] pt-2">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>256-Bit SSL Encrypted</span>
                  </span>
                  <span>•</span>
                  <span>UPI, Cards, NetBanking</span>
                  <span>•</span>
                  <span>Instant Tax Invoice</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Security & Support Footer */}
        <div className="text-center space-y-1 text-xs text-[#525E6F] pt-4">
          <p>© {new Date().getFullYear()} Axivon Technologies Pvt. Ltd. • All Rights Reserved</p>
          <p>
            Need assistance or wire instructions? Contact <a href="mailto:billing@axivontech.in" className="text-[#7E8997] underline">billing@axivontech.in</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
