import { useState } from "react";
import { dayLabel, type InternProfile } from "@/lib/intern-api";
import { getClientApiUrl } from "@/lib/public-api-cache";
import styles from "./workspace.module.css";

export function InternSettlementCard({ profile, firstTaskId }: { profile: InternProfile; firstTaskId?: string }) {
  const [feedback, setFeedback] = useState("");
  const reference = profile.onboardingFeePaymentId;
  if (profile.onboardingState !== "S3_ACTIVE_UNLOCKED" || !profile.paid || !profile.paidAt || !reference) return null;

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference!);
      setFeedback("Reference copied.");
    } catch {
      setFeedback("Select and copy the reference above.");
    }
  }

  return (
    <section className={styles.verifiedFeeBar} aria-label="Onboarding confirmation">
      <div className={styles.verifiedFeeBody}>
        <strong className={styles.verifiedFeeBadge}>Paid · Payment Confirmed</strong>
        <h2 className={styles.verifiedFeeTitle}>Congratulations! Your intern workspace is active.</h2>
        <p>
          Your ₹499 maintenance &amp; onboarding fee was settled on{" "}
          <time dateTime={profile.paidAt}>{dayLabel(profile.paidAt)}</time>.
        </p>
        <p>
          Your assigned tasks are unlocked. Review Project Documents first, then complete Task 1 before the next task unlocks.
        </p>
        <p className={styles.metaText}>
          Payment reference · <span className={styles.receiptId}>{reference}</span>
        </p>
        <span className={styles.metaText} role="status">{feedback}</span>
      </div>
      <div className={styles.receiptActions}>
        <button type="button" className={styles.secondaryBtn} onClick={copyReference}>Copy reference</button>
        <a className={styles.linkBtn} href="/intern/project-documents">Project Documents</a>
        {firstTaskId
          ? <a className={styles.linkBtn} href={"/intern/tasks/" + encodeURIComponent(firstTaskId)}>Open Task 1</a>
          : <a className={styles.linkBtn} href="/intern/tasks">Check assigned tasks</a>}
        <a
          className={`${styles.linkBtn} ${styles.accentBtn}`}
          href={getClientApiUrl("/api/v1/intern/offer-letter?download=1")}
        >
          Download Offer Letter (PDF)
        </a>
      </div>
    </section>
  );
}
