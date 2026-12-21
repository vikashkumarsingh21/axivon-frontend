"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import Link from "next/link";
import { Lock, ShieldCheck, X } from "lucide-react";
import { internApi } from "@/lib/intern-api";
import { getErrorMessage } from "@/lib/errors/client";
import styles from "./workspace.module.css";

async function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (window.Razorpay) return true;
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface OrderResponse {
  success: boolean;
  orderId: string;
  amount: number;
  amountInPaise: number;
  currency: string;
  keyId: string | null;
  isSimulated: boolean;
  prefill?: {
    name?: string;
    email?: string;
  };
}

export interface InternFeeLockModalProps {
  open: boolean;
  lockedSectionLabel?: string | null;
  onClose: () => void;
  onUnlocked: () => Promise<void> | void;
}

export function InternFeeLockModal({ open, ...props }: InternFeeLockModalProps) {
  return open ? <FeeDialog {...props} /> : null;
}

function FeeDialog({ lockedSectionLabel, onClose, onUnlocked }: Omit<InternFeeLockModalProps, "open">) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const checkout = useRef<{ close?: () => void } | null>(null);
  const mounted = useRef(false);
  const dismiss = useEffectEvent(() => { if (!busy) onClose(); });

  useEffect(() => {
    mounted.current = true;
    const opener = document.activeElement;
    const card = dialog.current!;
    const controls = () => Array.from(card.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]"));
    card.focus();
    function onKey(event: KeyboardEvent) {
      if (checkout.current) return; // The gateway owns focus until its dialog closes.
      if (event.key === "Escape") { event.preventDefault(); dismiss(); return; }
      if (event.key !== "Tab") return;
      const items = controls();
      const index = items.indexOf(document.activeElement as HTMLElement);
      if (index < 0 || (event.shiftKey ? index === 0 : index === items.length - 1)) {
        event.preventDefault();
        (items[event.shiftKey ? items.length - 1 : 0] || card).focus();
      }
    }
    function onFocus(event: FocusEvent) {
      if (!checkout.current && event.target instanceof Node && !card.contains(event.target)) card.focus();
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    return () => {
      mounted.current = false;
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
      checkout.current?.close?.();
      checkout.current = null;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
      else document.getElementById("intern-workspace-title")?.focus();
    };
  }, []);

  async function verifyPayment(response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) {
    try {
      checkout.current = null;
      dialog.current?.focus();
      const result = await internApi<{ paid: boolean }>("intern/onboarding-fee/verify", response, "POST");
      if (!result.paid) {
        for (let attempt = 0; attempt < 5; attempt++) {
          await new Promise((resolve) => setTimeout(resolve, 2000));
          if (!mounted.current) return;
          const status = await internApi<{ paid: boolean }>("intern/onboarding-fee/status");
          if (status.paid) { if (mounted.current) await onUnlocked(); return; }
        }
        setError("Payment confirmation is pending. This workspace will check again automatically.");
        return;
      }
      if (mounted.current) await onUnlocked();
    } catch (err: unknown) {
      setError(
        getErrorMessage(err) || "Payment verification failed. Contact info@axivontech.in."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleStartPayment() {
    setBusy(true);
    setError(null);
    try {
      const order = await internApi<OrderResponse>("intern/onboarding-fee/order", {}, "POST");
      if (!order?.orderId || !order?.keyId || order.isSimulated) {
        throw new Error(
          "Online Razorpay checkout is not active in this environment. Please verify payment configuration or contact info@axivontech.in."
        );
      }

      const loaded = await loadRazorpayCheckoutScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Could not load Razorpay Checkout. Check your network and retry.");
      }

      if (!mounted.current) return;
      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amountInPaise,
        currency: order.currency || "INR",
        name: "Axivon Technologies",
        description: "Intern Onboarding & Maintenance System Fee (₹499)",
        order_id: order.orderId,
        prefill: {
          name: order.prefill?.name || "",
          email: order.prefill?.email || "",
        },
        theme: {
          color: "#a65336",
        },
        handler: (rzpResp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          void verifyPayment(rzpResp);
        },
        modal: {
          ondismiss: () => {
            checkout.current = null;
            dialog.current?.focus();
            setBusy(false);
          },
        },
      });

      checkout.current = rzp;
      rzp.open();
    } catch (err: unknown) {
      checkout.current = null;
      setError(getErrorMessage(err) || "Could not start ₹499 onboarding fee payment.");
      setBusy(false);
    }
  }

  return (
    <div
      className={styles.modalBackdrop}
      role="presentation"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className={styles.modalCard}
        ref={dialog}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="intern-fee-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <div className={styles.lockTitleRow}>
            <span className={styles.lockIconBox} aria-hidden="true">
              <Lock size={16} />
            </span>
            <div>
              <span className={`${styles.badgePill} ${styles.badgePillAccent}`}>
                Workspace Locked · ₹499 Verification
              </span>
              <h2 id="intern-fee-modal-title" className={styles.modalHeading}>
                {lockedSectionLabel
                  ? `Unlock ${lockedSectionLabel}`
                  : "Complete Intern Onboarding Verification"}
              </h2>
            </div>
          </div>
          <button
            type="button"
            className={styles.modalCloseBtn}
            aria-label="Close modal"
            disabled={busy}
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <p className={styles.modalLead}>
          ₹499 is a small maintenance &amp; onboarding system fee so genuinely
          interested students complete onboarding and start work.
        </p>

        <div className={styles.modalInfoBox}>
          <div className={styles.lockBenefitRow}>
            <ShieldCheck size={15} aria-hidden="true" />
            <span>
              Unlocks Dashboard, Curriculum Tasks, Submissions, Attendance &amp;
              Work Reports immediately.
            </span>
          </div>
          <div className={styles.lockBenefitRow}>
            <ShieldCheck size={15} aria-hidden="true" />
            <span>
              Issues your official Offer Letter PDF &amp; Enrollment Certificate
              stamped with your verified payment date.
            </span>
          </div>
          <p className={styles.metaText}>
            Your Profile stays accessible right now so you can review or update
            your details anytime.
          </p>
        </div>

        {error && (
          <div className={styles.alertCard} role="alert">
            {error}
          </div>
        )}

        <div className={styles.modalActions}>
          {!busy && <Link
            href="/intern/profile"
            className={styles.secondaryBtn}
            onClick={onClose}
          >
            View Profile
          </Link>}
          <button
            type="button"
            className={styles.accentBtn}
            disabled={busy}
            onClick={() => void handleStartPayment()}
          >
            {busy ? "Processing Payment…" : "Pay ₹499 & Unlock Portal"}
          </button>
        </div>
      </div>
    </div>
  );
}
