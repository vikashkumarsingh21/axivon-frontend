"use client";

import React, { useState, type FormEvent } from "react";
import { getClientApiUrl, invalidateApiCache } from "@/lib/public-api-cache";
import { uploadFileToVault } from "@/lib/vault";

export interface OnboardingStatusData {
  step1PasswordDone: boolean;
  step2KycDone: boolean;
  step3PaymentDone: boolean;
  isCompleted: boolean;
  welcomeDismissed: boolean;
  currentStep: "PASSWORD" | "KYC" | "PAYMENT" | "WELCOME_POPUP" | "COMPLETED";
  refundableRule: string;
  onboardingFeeAmount: number;
  profile: {
    name: string;
    email: string;
    phone: string;
    aadhaarImageUrl: string;
    aadhaarMasked?: string;
  };
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

async function loadRazorpayScript(): Promise<boolean> {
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

export function PartnerOnboardingGate({
  status,
  onUpdated,
}: {
  status: OnboardingStatusData;
  onUpdated: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1 state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Step 2 state
  const [name, setName] = useState(status.profile.name || "");
  const [phone, setPhone] = useState(status.profile.phone || "");
  const [email, setEmail] = useState(status.profile.email || "");
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [aadhaarImageUrl, setAadhaarImageUrl] = useState(
    status.profile.aadhaarImageUrl || "",
  );
  const [uploadingAadhaar, setUploadingAadhaar] = useState(false);
  const [agreementAccepted, setAgreementAccepted] = useState(false);

  // Step 3 simulated fallback state
  const [simOrderId, setSimOrderId] = useState<string | null>(null);

  const stepIndex =
    status.currentStep === "PASSWORD"
      ? 1
      : status.currentStep === "KYC"
        ? 2
        : status.currentStep === "PAYMENT"
          ? 3
          : 4;

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(
        getClientApiUrl("/api/v1/broker/onboarding/password"),
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...(currentPassword ? { currentPassword } : {}),
            newPassword,
          }),
        },
      );
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.message || "Failed to update password.");
      }
      invalidateApiCache("/api/v1/broker");
      await onUpdated();
    } catch (err: any) {
      setError(err?.message || "Could not update password.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAadhaarUpload(file?: File) {
    if (!file) return;
    setError(null);
    setUploadingAadhaar(true);
    try {
      const uploaded = await uploadFileToVault({
        file,
        category: "BROKER_AADHAAR",
      });
      setAadhaarImageUrl(uploaded.url);
    } catch (err: any) {
      setError(err?.message || "Failed to upload Aadhaar card image.");
    } finally {
      setUploadingAadhaar(false);
    }
  }

  async function handleKycSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!aadhaarImageUrl.trim()) {
      setError("Please upload your Aadhaar card image.");
      return;
    }
    if (!agreementAccepted) {
      setError("Please accept the Partner Agreement Checkout to continue.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(
        getClientApiUrl("/api/v1/broker/onboarding/kyc"),
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim(),
            ...(aadhaarNumber.trim()
              ? { aadhaarNumber: aadhaarNumber.trim() }
              : {}),
            aadhaarImageUrl: aadhaarImageUrl.trim(),
            agreementAccepted: true,
            agreementVersion: "1.0.0",
          }),
        },
      );
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.message || "Failed to submit KYC.");
      }
      invalidateApiCache("/api/v1/broker");
      await onUpdated();
    } catch (err: any) {
      setError(err?.message || "Failed to submit KYC.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyPayment(payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(
        getClientApiUrl("/api/v1/broker/onboarding/payment/verify"),
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.message || "Payment verification failed.");
      }
      invalidateApiCache("/api/v1/broker");
      await onUpdated();
    } catch (err: any) {
      setError(err?.message || "Payment verification failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleStartPayment() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(
        getClientApiUrl("/api/v1/broker/onboarding/payment/order"),
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        },
      );
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.message || "Could not create Razorpay order.");
      }
      const order = body?.data;
      if (body?.alreadyPaid) {
        await onUpdated();
        return;
      }

      if (order?.isSimulated || !order?.keyId) {
        setSimOrderId(order?.orderId || `order_sim_${Date.now()}`);
        setBusy(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Could not load Razorpay Checkout. Please retry.");
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "Axivon Technologies",
        description: "Partner Onboarding Fee (Refundable after 1st Project)",
        order_id: order.orderId,
        prefill: {
          name: status.profile.name,
          email: status.profile.email,
          contact: status.profile.phone,
        },
        handler: (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          void verifyPayment(response);
        },
        modal: {
          ondismiss: () => {
            setBusy(false);
          },
        },
      });
      rzp.open();
    } catch (err: any) {
      setError(err?.message || "Could not start payment.");
      setBusy(false);
    }
  }

  async function handleDismissWelcome() {
    setBusy(true);
    try {
      await fetch(
        getClientApiUrl("/api/v1/broker/onboarding/welcome-dismiss"),
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        },
      );
      invalidateApiCache("/api/v1/broker");
      await onUpdated();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F4EFE8",
        color: "#1C1B19",
        display: "grid",
        placeItems: "center",
        padding: 20,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Partner Onboarding Gate"
        style={{
          width: "100%",
          maxWidth: 620,
          background: "#FAF7F2",
          border: "1px solid #CFC6BA",
          borderRadius: 10,
          padding: 28,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 12,
            marginBottom: 16,
            borderBottom: "1px solid #DDD4C9",
            paddingBottom: 14,
          }}
        >
          <div>
            <small
              style={{
                color: "#A65336",
                fontWeight: 650,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                display: "block",
              }}
            >
              Axivon Partner Onboarding · Step {Math.min(stepIndex, 3)} of 3
            </small>
            <h1
              style={{
                margin: "4px 0 0",
                fontSize: "1.45rem",
                fontWeight: 700,
              }}
            >
              {status.currentStep === "PASSWORD"
                ? "Set Your Permanent Password"
                : status.currentStep === "KYC"
                  ? "Mandatory KYC & Agreement Checkout"
                  : status.currentStep === "PAYMENT"
                    ? "₹499 Partner Onboarding Fee (Refundable)"
                    : "Partner Registration Complete"}
            </h1>
          </div>

          {status.currentStep === "WELCOME_POPUP" && (
            <button
              type="button"
              aria-label="Close confirmation popup"
              disabled={busy}
              onClick={() => void handleDismissWelcome()}
              style={{
                background: "#EAE3D9",
                color: "#1C1B19",
                border: "1px solid #CFC6BA",
                borderRadius: 6,
                padding: "4px 10px",
                fontSize: "1.1rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              ×
            </button>
          )}
        </div>

        {error && (
          <p
            role="alert"
            style={{
              background: "#F6EBE4",
              border: "1px solid #D9B8A9",
              borderLeft: "4px solid #A65336",
              padding: "10px 14px",
              borderRadius: 6,
              marginBottom: 14,
              color: "#8B3F25",
              fontSize: "0.92rem",
            }}
          >
            {error}
          </p>
        )}

        {status.currentStep === "PASSWORD" && (
          <form
            onSubmit={handlePasswordSubmit}
            style={{ display: "grid", gap: 12 }}
          >
            <p style={{ margin: 0, color: "#4B423B", fontSize: "0.94rem" }}>
              For security, you must replace your temporary password with a
              permanent password before accessing KYC or the Partner Dashboard.
            </p>
            <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
              Temporary / Current Password (if issued)
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                style={{
                  background: "#FFFDFA",
                  border: "1px solid #A79A8C",
                  borderRadius: 5,
                  padding: 9,
                }}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
              New Permanent Password (min 8 characters)
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={{
                  background: "#FFFDFA",
                  border: "1px solid #A79A8C",
                  borderRadius: 5,
                  padding: 9,
                }}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
              Confirm Permanent Password
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{
                  background: "#FFFDFA",
                  border: "1px solid #A79A8C",
                  borderRadius: 5,
                  padding: 9,
                }}
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              style={{
                background: "#332923",
                color: "#FFFAF4",
                border: 0,
                borderRadius: 6,
                padding: "10px 18px",
                fontWeight: 600,
                cursor: "pointer",
                width: "fit-content",
              }}
            >
              {busy ? "Saving password…" : "Save Permanent Password & Continue"}
            </button>
          </form>
        )}

        {status.currentStep === "KYC" && (
          <form onSubmit={handleKycSubmit} style={{ display: "grid", gap: 12 }}>
            <p style={{ margin: 0, color: "#4B423B", fontSize: "0.94rem" }}>
              Complete your mandatory KYC verification and accept the Axivon
              Partner Agreement Checkout.
            </p>
            <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
              Full Name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  background: "#FFFDFA",
                  border: "1px solid #A79A8C",
                  borderRadius: 5,
                  padding: 9,
                }}
              />
            </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
              }}
            >
              <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
                Phone Number
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{
                    background: "#FFFDFA",
                    border: "1px solid #A79A8C",
                    borderRadius: 5,
                    padding: 9,
                  }}
                />
              </label>
              <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
                Email ID
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    background: "#FFFDFA",
                    border: "1px solid #A79A8C",
                    borderRadius: 5,
                    padding: 9,
                  }}
                />
              </label>
            </div>
            <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
              Aadhaar Number (12 digits, encrypted at rest)
              <input
                value={aadhaarNumber}
                onChange={(e) => setAadhaarNumber(e.target.value)}
                placeholder="12-digit Aadhaar number"
                maxLength={12}
                style={{
                  background: "#FFFDFA",
                  border: "1px solid #A79A8C",
                  borderRadius: 5,
                  padding: 9,
                }}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
              Aadhaar Card Image (JPG/PNG/WebP/PDF)
              <input
                type="file"
                accept="image/*,.pdf"
                disabled={uploadingAadhaar || busy}
                onChange={(e) => void handleAadhaarUpload(e.target.files?.[0])}
                style={{
                  background: "#FFFDFA",
                  border: "1px solid #A79A8C",
                  borderRadius: 5,
                  padding: 8,
                }}
              />
              {uploadingAadhaar && (
                <small style={{ color: "#65584E" }}>
                  Uploading Aadhaar card securely…
                </small>
              )}
              {aadhaarImageUrl && !uploadingAadhaar && (
                <small style={{ color: "#2E5E40", fontWeight: 600 }}>
                  ✓ Aadhaar card image uploaded
                </small>
              )}
            </label>

            <div
              style={{
                background: "#F4EFE8",
                border: "1px solid #D7CEC2",
                borderRadius: 8,
                padding: 12,
              }}
            >
              <strong style={{ display: "block", marginBottom: 6 }}>
                Agreement Checkout
              </strong>
              <label
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "flex-start",
                  fontSize: "0.9rem",
                }}
              >
                <input
                  type="checkbox"
                  checked={agreementAccepted}
                  onChange={(e) => setAgreementAccepted(e.target.checked)}
                />
                <span>
                  I accept the Axivon Business Partner Agreement, confidentiality
                  obligations, and commission terms (v1.0.0).
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={busy || uploadingAadhaar}
              style={{
                background: "#332923",
                color: "#FFFAF4",
                border: 0,
                borderRadius: 6,
                padding: "10px 18px",
                fontWeight: 600,
                cursor: "pointer",
                width: "fit-content",
              }}
            >
              {busy ? "Submitting KYC…" : "Submit KYC & Agreement"}
            </button>
          </form>
        )}

        {status.currentStep === "PAYMENT" && (
          <div style={{ display: "grid", gap: 14 }}>
            <div
              style={{
                background: "#F4EFE8",
                border: "1px solid #D7CEC2",
                borderLeft: "4px solid #A65336",
                borderRadius: 8,
                padding: 16,
              }}
            >
              <strong style={{ fontSize: "1.05rem", display: "block" }}>
                Mandatory ₹499 Partner Onboarding Fee (Razorpay)
              </strong>
              <p style={{ margin: "6px 0 0", color: "#4B423B", fontSize: "0.94rem" }}>
                All Axivon Brokers / Business Partners must complete a{" "}
                <strong>₹499</strong> onboarding payment via{" "}
                <strong>Razorpay</strong>. This ₹499 fee is{" "}
                <strong>
                  100% refundable after you bring and complete 1 successful
                  client/project
                </strong>{" "}
                with Axivon Technologies.
              </p>
            </div>

            {simOrderId ? (
              <div
                style={{
                  background: "#EAE3D9",
                  border: "1px solid #CFC6BA",
                  borderRadius: 8,
                  padding: 14,
                  display: "grid",
                  gap: 10,
                }}
              >
                <small style={{ color: "#4B423B" }}>
                  Razorpay Sandbox Order Created ({simOrderId})
                </small>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void verifyPayment({
                      razorpay_order_id: simOrderId,
                      razorpay_payment_id: `pay_sim_${Date.now()}`,
                      razorpay_signature: "simulated_local_test",
                    })
                  }
                  style={{
                    background: "#A65336",
                    color: "#FFFAF4",
                    border: 0,
                    borderRadius: 6,
                    padding: "10px 18px",
                    fontWeight: 600,
                    cursor: "pointer",
                    width: "fit-content",
                  }}
                >
                  {busy ? "Verifying…" : "Confirm ₹499 Sandbox Payment"}
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleStartPayment()}
                style={{
                  background: "#A65336",
                  color: "#FFFAF4",
                  border: 0,
                  borderRadius: 6,
                  padding: "11px 20px",
                  fontWeight: 650,
                  cursor: "pointer",
                  width: "fit-content",
                }}
              >
                {busy ? "Opening Razorpay…" : "Pay ₹499 via Razorpay"}
              </button>
            )}
          </div>
        )}

        {status.currentStep === "WELCOME_POPUP" && (
          <div style={{ display: "grid", gap: 14 }}>
            <p style={{ margin: 0, fontSize: "1.05rem", fontWeight: 600 }}>
              You are successfully registered and you are now our partner.
            </p>
            <p style={{ margin: 0, color: "#4B423B", fontSize: "0.94rem" }}>
              Your permanent password, KYC + Agreement Checkout, and ₹499
              refundable onboarding fee are all verified. Close this popup
              using the <strong>×</strong> button above or click below to enter
              your Partner Dashboard.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleDismissWelcome()}
              style={{
                background: "#332923",
                color: "#FFFAF4",
                border: 0,
                borderRadius: 6,
                padding: "10px 18px",
                fontWeight: 600,
                cursor: "pointer",
                width: "fit-content",
              }}
            >
              {busy ? "Opening Dashboard…" : "Enter Partner Dashboard"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
