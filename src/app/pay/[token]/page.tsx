"use client";

import { CONTACT_CONFIG } from "@/config/contact";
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
  Phone,
  User,
  Loader2,
  Printer,
  RefreshCw,
} from "lucide-react";

interface PaymentDetails {
  id: string;
  token: string;
  label: string;
  description?: string | null;
  amount: number;
  currency: string;
  status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED";
  expiresAt: string;
  gateway: "RAZORPAY" | "STRIPE";
  sandboxCheckoutEnabled?: boolean;
  gatewayLinkUrl?: string | null;
  gatewayPaymentId?: string | null;
  paidAt?: string | null;
  createdAt: string;
  payerName?: string | null;
  payerEmail?: string | null;
  payerPhone?: string | null;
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

  // Payer contact details required before Razorpay checkout
  const [payerName, setPayerName] = useState("");
  const [payerPhone, setPayerPhone] = useState("");
  const [payerEmail, setPayerEmail] = useState("");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [paymentFailed, setPaymentFailed] = useState(false);
  const [gatewayNotice, setGatewayNotice] = useState<string | null>(null);
  const [initiatingCheckout, setInitiatingCheckout] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [invoiceEmailStatus, setInvoiceEmailStatus] = useState<{
    sent?: boolean;
    provider?: string;
    error?: string | null;
  } | null>(null);

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState<{
    hours: number;
    minutes: number;
    seconds: number;
    isPast: boolean;
  }>({ hours: 0, minutes: 0, seconds: 0, isPast: false });

  const fetchPaymentDetails = async (options?: { silent?: boolean }) => {
    try {
      if (!options?.silent) setLoading(true);
      setError(null);

      const search = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
      const rzpLinkId = search?.get("razorpay_payment_link_id");
      const rzpPaymentId = search?.get("razorpay_payment_id");
      const rzpRefId = search?.get("razorpay_payment_link_reference_id");
      const rzpLinkStatus = search?.get("razorpay_payment_link_status");
      const rzpSig = search?.get("razorpay_signature");

      const callbackQs = new URLSearchParams();
      if (rzpPaymentId) callbackQs.set("razorpay_payment_id", rzpPaymentId);
      if (rzpLinkId) callbackQs.set("razorpay_payment_link_id", rzpLinkId);
      if (rzpRefId) callbackQs.set("razorpay_payment_link_reference_id", rzpRefId);
      if (rzpLinkStatus) callbackQs.set("razorpay_payment_link_status", rzpLinkStatus);
      if (rzpSig) callbackQs.set("razorpay_signature", rzpSig);

      const querySuffix = callbackQs.toString() ? `?${callbackQs.toString()}` : "";
      const res = await fetch(getClientApiUrl(`/api/v1/public/pay/${token}${querySuffix}`), {
        cache: "no-store",
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load payment link.");
      }

      let nextPayment: PaymentDetails = json.data;

      // If redirected back from a Razorpay Payment Link and still pending, verify explicitly once
      if (
        nextPayment.status === "PENDING" &&
        rzpLinkId &&
        rzpPaymentId &&
        rzpSig &&
        rzpLinkStatus === "paid"
      ) {
        setVerifyingPayment(true);
        try {
          const verifyRes = await fetch(
            getClientApiUrl(`/api/v1/public/pay/${token}/verify-razorpay`),
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: rzpPaymentId,
                razorpay_payment_link_id: rzpLinkId,
                razorpay_payment_link_reference_id: rzpRefId || token,
                razorpay_payment_link_status: rzpLinkStatus,
                razorpay_signature: rzpSig,
              }),
            }
          );
          const verifyJson = await verifyRes.json();
          if (verifyRes.ok && verifyJson.success) {
            setInvoiceEmailStatus({
              sent: verifyJson.invoiceEmailSent,
              provider: verifyJson.invoiceEmailProvider,
              error: verifyJson.invoiceEmailError,
            });
            const refreshed = await fetch(getClientApiUrl(`/api/v1/public/pay/${token}`), {
              cache: "no-store",
            });
            const refreshedJson = await refreshed.json();
            if (refreshed.ok && refreshedJson.success) {
              nextPayment = refreshedJson.data;
            }
          }
        } finally {
          setVerifyingPayment(false);
        }
      }

      if (nextPayment.status === "PAID" && callbackQs.toString() && typeof window !== "undefined") {
        window.history.replaceState({}, "", `/pay/${encodeURIComponent(token)}`);
      }

      setPayment(nextPayment);
      setPayerName((prev) => prev || nextPayment?.payerName || nextPayment?.client?.fullName || "");
      setPayerEmail((prev) => prev || nextPayment?.payerEmail || nextPayment?.client?.email || "");
      setPayerPhone((prev) => prev || nextPayment?.payerPhone || nextPayment?.client?.phone || "");
    } catch (err: any) {
      setError(err.message || "Failed to load payment link.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentDetails();
  }, [token]);

  // Re-check persisted/gateway payment status when returning from an external Razorpay tab or resuming visibility
  useEffect(() => {
    if (payment?.status !== "PENDING") return;
    const onFocusOrVisible = () => {
      if (document.visibilityState && document.visibilityState !== "visible") return;
      void fetchPaymentDetails({ silent: true });
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    return () => {
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [payment?.status, token]);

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

  const loadRazorpayScript = () =>
    new Promise<boolean>((resolve) => {
      if (typeof window !== "undefined" && (window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleProceedToRazorpay = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);
    setPaymentFailed(false);
    setGatewayNotice(null);

    const cleanPhone = payerPhone.trim();
    const cleanEmail = payerEmail.trim().toLowerCase();
    const cleanName = payerName.trim();

    if (!cleanPhone || !/^[+]?[\d\s().-]{7,20}$/.test(cleanPhone)) {
      setCheckoutError("Please enter a valid phone number.");
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setCheckoutError("Please enter a valid email address.");
      return;
    }

    setInitiatingCheckout(true);
    try {
      const orderRes = await fetch(getClientApiUrl(`/api/v1/public/pay/${token}/razorpay-order`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payerPhone: cleanPhone,
          payerEmail: cleanEmail,
          payerName: cleanName || undefined,
        }),
      });
      const orderJson = await orderRes.json();
      if (!orderRes.ok || !orderJson.success) {
        throw new Error(orderJson.error || orderJson.message || "Unable to initialize payment order.");
      }

      const order = orderJson.data;
      if (!order?.keyId || order?.isSimulated) {
        setGatewayNotice(
          orderJson.message ||
            "Razorpay keys (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured yet on the server."
        );
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !(window as any).Razorpay) {
        throw new Error("Could not load Razorpay Checkout. Please check your connection and retry.");
      }

      const rzp = new (window as any).Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Axivon Technologies",
        description: payment?.label || "Direct Payment",
        order_id: order.orderId,
        prefill: {
          name: cleanName || undefined,
          email: cleanEmail,
          contact: cleanPhone,
        },
        theme: { color: "#e8a064" },
        modal: {
          ondismiss: () => {
            setPaymentFailed(true);
            setCheckoutError("Payment was cancelled before completion. No invoice was generated. You can retry anytime.");
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setVerifyingPayment(true);
          try {
            const verifyRes = await fetch(
              getClientApiUrl(`/api/v1/public/pay/${token}/verify-razorpay`),
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(response),
              }
            );
            const verifyJson = await verifyRes.json();
            if (!verifyRes.ok || !verifyJson.success) {
              throw new Error(verifyJson.error || "Payment signature verification failed.");
            }
            setInvoiceEmailStatus({
              sent: verifyJson.invoiceEmailSent,
              provider: verifyJson.invoiceEmailProvider,
              error: verifyJson.invoiceEmailError,
            });
            setPaymentFailed(false);
            setCheckoutError(null);
            await fetchPaymentDetails();
          } catch (verifyErr: any) {
            setPaymentFailed(true);
            setCheckoutError(verifyErr?.message || "Payment verification failed.");
          } finally {
            setVerifyingPayment(false);
          }
        },
      });
      rzp.on("payment.failed", (resp: any) => {
        const desc = resp?.error?.description || resp?.error?.reason || "Payment failed at Razorpay.";
        setPaymentFailed(true);
        setCheckoutError(`${desc} No invoice was generated. Please retry payment.`);
      });
      rzp.open();
    } catch (err: any) {
      setPaymentFailed(true);
      setCheckoutError(err?.message || "Failed to initiate Razorpay payment.");
    } finally {
      setInitiatingCheckout(false);
    }
  };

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
            Contact Axivon Finance at <a href={`mailto:${CONTACT_CONFIG.email}`} className="text-[#e8a064] underline">{CONTACT_CONFIG.email}</a>.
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
                href={`mailto:${CONTACT_CONFIG.email}?subject=Requesting%20New%20Payment%20Link`}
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

        {/* ─── STATE 3: PAID & VERIFIED (ON-PAGE INVOICE) ─── */}
        {isPaid && (
          <div className="bg-[#141820] border border-emerald-500/30 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Paid · Payment Confirmed &amp; Invoice Issued
              </span>
              <h2 className="text-2xl font-extrabold text-white">Payment Confirmed</h2>
              <p className="text-xs text-[#A7B0BC]">
                Your payment has been settled and confirmed. Your official tax invoice is available below.
              </p>
            </div>

            {invoiceEmailStatus && (
              <div
                className={`p-3 rounded-xl border text-xs ${
                  invoiceEmailStatus.sent
                    ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                    : "bg-amber-500/10 border-amber-500/25 text-amber-200"
                }`}
              >
                {invoiceEmailStatus.sent
                  ? `Invoice emailed to ${payerEmail || payment.payerEmail || payment.client?.email} via ${invoiceEmailStatus.provider}.`
                  : `Invoice generated on-page, but email delivery failed: ${
                      invoiceEmailStatus.error || "Configure RESEND_API_KEY or BREVO_API_KEY"
                    }`}
              </div>
            )}

            <div className="p-5 rounded-xl bg-[#0e1217] border border-[#222730] space-y-2.5 text-xs">
              <div className="flex justify-between pb-2 border-b border-[#1f2530]">
                <span className="text-[#7E8997] font-semibold uppercase tracking-wider">Official Invoice</span>
                <span className="text-[#e8a064] font-mono font-bold">
                  {payment.invoice?.invoiceNumber || `AXV-PAY-${payment.token.slice(-6).toUpperCase()}`}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#7E8997]">Title / Purpose:</span>
                <span className="text-white font-medium text-right">{payment.label}</span>
              </div>
              {(payment.description || (payment.project.id !== "direct" && payment.project.title)) && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#7E8997]">Details:</span>
                  <span className="text-zinc-300 text-right">{payment.description || payment.project.title}</span>
                </div>
              )}
              {(payment.payerName || payment.client?.fullName) && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#7E8997]">Payer Name:</span>
                  <span className="text-white text-right">{payment.payerName || payment.client?.fullName}</span>
                </div>
              )}
              {(payment.payerEmail || payment.client?.email) && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#7E8997]">Email ID:</span>
                  <span className="text-zinc-300 text-right">{payment.payerEmail || payment.client?.email}</span>
                </div>
              )}
              {(payment.payerPhone || payment.client?.phone) && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#7E8997]">Phone Number:</span>
                  <span className="text-zinc-300 font-mono text-right">{payment.payerPhone || payment.client?.phone}</span>
                </div>
              )}
              {payment.gatewayPaymentId && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#7E8997]">Payment Reference:</span>
                  <span className="text-zinc-300 font-mono text-right">{payment.gatewayPaymentId}</span>
                </div>
              )}
              <div className="flex justify-between gap-4 pt-2 border-t border-[#1f2530]">
                <span className="text-[#7E8997]">Amount Paid:</span>
                <span className="text-emerald-400 font-bold font-mono text-sm">{formattedAmount}</span>
              </div>
              {payment.paidAt && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#7E8997]">Paid On:</span>
                  <span className="text-zinc-300">{new Date(payment.paidAt).toLocaleString("en-IN")}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-white transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Invoice</span>
              </button>
              {payment.invoice && (
                <a
                  href={getClientApiUrl(
                    `/api/v1/public/invoices/${payment.invoice.id}/pdf?token=${encodeURIComponent(payment.token)}`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 text-zinc-950 hover:bg-emerald-400 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Invoice PDF</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* ─── STATE 4: ACTIVE & PENDING PAYMENT ─── */}
        {isPending && (
          <div className="space-y-6">
            {/* Expiry Countdown Bar */}
            <div className="bg-[#141820] border border-amber-500/20 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-amber-400 font-semibold">
                <Clock className="w-4 h-4 shrink-0" />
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
                {(payment.client?.fullName || payment.client?.companyName) && (
                  <div className="flex items-center justify-between text-xs text-[#7E8997]">
                    <span>Customer: {payment.client?.fullName}</span>
                    <span className="font-mono">{payment.client?.companyName}</span>
                  </div>
                )}
                <h2 className="text-xl font-bold text-white">{payment.label}</h2>
                <p className="text-xs text-[#A7B0BC]">
                  {payment.description || payment.project.title}
                </p>
              </div>

              {/* Amount Display */}
              <div className="p-6 rounded-2xl bg-[#0e1217] border border-[#222730] text-center space-y-1">
                <span className="text-xs uppercase tracking-wider text-[#7E8997] font-semibold">Total Amount Due</span>
                <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  <span className="text-[#e8a064]">{payment.currency}</span> {payment.amount.toLocaleString("en-IN")}
                </div>
                <p className="text-[11px] text-[#525E6F]">Zero transaction fees added at checkout.</p>
              </div>

              {/* Payer Details -> Razorpay Checkout */}
              {payment.gateway === "STRIPE" ? (
                payment.gatewayLinkUrl && /^https:\/\/checkout\.stripe\.com\//i.test(payment.gatewayLinkUrl)
                  ? <a className="block rounded-xl bg-white p-4 text-center font-semibold text-black" href={payment.gatewayLinkUrl}>Pay with Stripe</a>
                  : payment.sandboxCheckoutEnabled
                    ? <a href={`/pay/${encodeURIComponent(payment.token)}/checkout?gateway=STRIPE`}>Open sandbox checkout</a>
                    : <p role="status">Stripe checkout is unavailable. Please contact the billing team for a new payment link.</p>
              ) : <form onSubmit={handleProceedToRazorpay} className="space-y-4">
                {checkoutError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{checkoutError}</span>
                  </div>
                )}

                {gatewayNotice && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 space-y-2">
                    <div className="font-semibold text-amber-300">Razorpay Gateway Notice</div>
                    <p>{gatewayNotice}</p>
                    {payment.sandboxCheckoutEnabled && payment.gatewayLinkUrl && payment.gatewayLinkUrl.includes("/checkout") && (
                      <a
                        href={payment.gatewayLinkUrl}
                        className="inline-flex items-center gap-1 text-[#e8a064] underline font-medium"
                      >
                        <span>Open Sandbox Checkout</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label htmlFor="payer-phone" className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                      Phone Number <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#525E6F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="payer-phone"
                        type="tel"
                        required
                        value={payerPhone}
                        onChange={(e) => setPayerPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0e1217] border border-[#222730] text-sm text-white placeholder-[#525E6F] focus:outline-none focus:border-[#e8a064]/60"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="payer-email" className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                      Email ID <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#525E6F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="payer-email"
                        type="email"
                        required
                        value={payerEmail}
                        onChange={(e) => setPayerEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0e1217] border border-[#222730] text-sm text-white placeholder-[#525E6F] focus:outline-none focus:border-[#e8a064]/60"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="payer-name" className="block text-xs font-medium text-[#A7B0BC] mb-1.5">
                      Full Name (Optional)
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#525E6F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="payer-name"
                        type="text"
                        value={payerName}
                        onChange={(e) => setPayerName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0e1217] border border-[#222730] text-sm text-white placeholder-[#525E6F] focus:outline-none focus:border-[#e8a064]/60"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={initiatingCheckout || verifyingPayment}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-[#e8a064] text-zinc-950 hover:bg-[#d69055] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {verifyingPayment ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying Payment &amp; Generating Invoice...</span>
                    </>
                  ) : initiatingCheckout ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Preparing Razorpay Checkout...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      <span>{paymentFailed ? "Retry Payment via Razorpay" : "Pay Advance Now via Razorpay"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => fetchPaymentDetails()}
                  disabled={loading || verifyingPayment}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium bg-[#0e1217] hover:bg-[#181e26] text-[#A7B0BC] hover:text-white border border-[#222730] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Already paid via Razorpay link? Check Payment Status</span>
                </button>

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
              </form>}
            </div>
          </div>
        )}

        {/* Security & Support Footer */}
        <div className="text-center space-y-1 text-xs text-[#525E6F] pt-4">
          <p>© {new Date().getFullYear()} Axivon Technologies Pvt. Ltd. • All Rights Reserved</p>
          <p>
            Need assistance or wire instructions? Contact <a href={`mailto:${CONTACT_CONFIG.email}`} className="text-[#7E8997] underline">{CONTACT_CONFIG.email}</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
