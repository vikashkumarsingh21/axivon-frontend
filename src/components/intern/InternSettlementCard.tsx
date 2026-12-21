import { useEffect, useState } from "react";
import { dayLabel, internApi, type InternOnboardingFeeStatus } from "@/lib/intern-api";
import { getClientApiUrl } from "@/lib/public-api-cache";
import styles from "./workspace.module.css";

export function InternSettlementCard() {
  const [status, setStatus] = useState<InternOnboardingFeeStatus>();
  const [reference, setReference] = useState("");
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setFailed(false);
      const state = await internApi<InternOnboardingFeeStatus>("intern/onboarding-fee/status");
      if (!active) return;
      setStatus(state);
      if (state.onboardingState !== "S3_ACTIVE_UNLOCKED") return;
      let id = state.paid ? state.paymentId : null;
      if (!id) {
        const letter = await internApi<{ referenceCode: string }>("intern/offer-letter?format=json");
        id = letter.referenceCode;
      }
      if (!id) throw new Error("Reference unavailable");
      if (active) setReference(id);
    }
    void load().catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt]);

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference);
      setFeedback("Reference copied.");
    } catch {
      setFeedback("Select and copy the reference above.");
    }
  }

  const unlocked = status?.onboardingState === "S3_ACTIVE_UNLOCKED";
  if (!unlocked && !failed) return null;
  const confirmation = status?.paid ? "Paid · Payment Confirmed" : "Workspace unlocked";

  return (
    <section className={styles.verifiedFeeBar} aria-label="Onboarding confirmation">
      <div>
        <strong>{unlocked ? confirmation : "Onboarding confirmation unavailable"}</strong>
        {status?.paid && status.paidAt && <p>Confirmed on {dayLabel(status.paidAt)}</p>}
        {reference && (
          <p>
            {status?.paid && status.paymentId ? "Payment receipt ID" : "Offer letter reference"} ·{" "}
            <span className={styles.receiptId}>{reference}</span>
          </p>
        )}
        {failed && (
          <button type="button" className={styles.secondaryBtn} onClick={() => setAttempt(n => n + 1)}>
            Retry loading reference
          </button>
        )}
        <span role="status">{feedback}</span>
      </div>
      <div className={styles.receiptActions}>
        {reference && (
          <button type="button" className={styles.secondaryBtn} onClick={copyReference}>Copy reference</button>
        )}
        {unlocked && (
          <a className={`${styles.linkBtn} ${styles.accentBtn}`} href={getClientApiUrl("/api/v1/intern/offer-letter?download=1")}>
            Download Offer Letter (PDF)
          </a>
        )}
      </div>
    </section>
  );
}
