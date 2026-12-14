"use client";

import { useEffect, useState, type FormEvent } from "react";
import { getClientApiUrl } from "@/lib/public-api-cache";

export interface OfferCandidate {
  candidateName: string;
  candidateEmail: string;
  designation: string;
  startDate?: string;
  endDate?: string;
  applicationId?: string;
  userId?: string;
}

interface DispatchResult {
  candidateName: string;
  candidateEmail: string;
  referenceNumber: string;
  status: "SENT" | "FAILED";
  pdfUrl: string | null;
  error: string | null;
}

export function OfferLetterModal({
  candidates,
  onClose,
  onSent,
}: {
  candidates: OfferCandidate[];
  onClose: () => void;
  onSent?: (results: DispatchResult[]) => void;
}) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const defaultEnd = new Date(Date.now() + 60 * 86400000)
    .toISOString()
    .slice(0, 10);

  const [designation, setDesignation] = useState(
    candidates[0]?.designation || "Software Engineering Intern",
  );
  const [startDate, setStartDate] = useState(
    candidates[0]?.startDate?.slice(0, 10) || todayStr,
  );
  const [endDate, setEndDate] = useState(
    candidates[0]?.endDate?.slice(0, 10) || defaultEnd,
  );
  const [issueDate, setIssueDate] = useState(todayStr);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [reportingTo, setReportingTo] = useState("P. Rokhiya Khanam, Co-Founder");
  const [duration, setDuration] = useState("");
  const [workMode, setWorkMode] = useState("Remote");
  const [stipend, setStipend] = useState("Performance-Based");
  const [busy, setBusy] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<DispatchResult[] | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  async function handlePreview() {
    if (!candidates.length) return;
    setPreviewUrl(null);
    setPreviewing(true);
    setError(null);
    try {
      const first = candidates[0];
      const res = await fetch(
        getClientApiUrl("/api/v1/admin/internships/offer-letters/preview"),
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            candidateName: first.candidateName,
            candidateEmail: first.candidateEmail,
            designation: candidates.length === 1 ? designation : first.designation || designation,
            startDate: candidates.length === 1 ? startDate : first.startDate?.slice(0, 10) || startDate,
            endDate: candidates.length === 1 ? endDate : first.endDate?.slice(0, 10) || endDate,
            issueDate,
            ...(referenceNumber.trim()
              ? { referenceNumber: referenceNumber.trim() }
              : {}),
            reportingTo,
            ...(duration.trim() ? { duration: duration.trim() } : {}),
            workMode,
            stipend,
          }),
        },
      );
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || "Failed to generate PDF preview");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
    } catch (e: any) {
      setError(e?.message || "Preview failed");
    } finally {
      setPreviewing(false);
    }
  }

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const items = candidates.map((c) => ({
        candidateName: c.candidateName,
        candidateEmail: c.candidateEmail,
        designation: candidates.length === 1 ? designation : c.designation || designation,
        startDate: candidates.length === 1 ? startDate : c.startDate?.slice(0, 10) || startDate,
        endDate: candidates.length === 1 ? endDate : c.endDate?.slice(0, 10) || endDate,
        issueDate,
        ...(referenceNumber.trim() && candidates.length === 1
          ? { referenceNumber: referenceNumber.trim() }
          : {}),
        reportingTo,
        ...(duration.trim() ? { duration: duration.trim() } : {}),
        workMode,
        stipend,
        ...(c.applicationId ? { applicationId: c.applicationId } : {}),
        ...(c.userId ? { userId: c.userId } : {}),
      }));
      const res = await fetch(
        getClientApiUrl("/api/v1/admin/internships/offer-letters/send"),
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items }),
        },
      );
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.message || "Failed to send offer letters");
      }
      const list = (body?.results || []) as DispatchResult[];
      setResults(list);
      onSent?.(list);
    } catch (e: any) {
      setError(e?.message || "Failed to dispatch offer letters");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(28, 27, 25, 0.55)",
        display: "grid",
        placeItems: "center",
        padding: 16,
        zIndex: 60,
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Generate and Send Offer Letter"
    >
      <div
        style={{
          width: "100%",
          maxWidth: 620,
          maxHeight: "90vh",
          overflowY: "auto",
          background: "#FAF7F2",
          color: "#1C1B19",
          border: "1px solid #CFC6BA",
          borderRadius: 10,
          padding: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div>
            <small style={{ color: "#65584E", display: "block" }}>
              Axivon HR Automation · {candidates.length}{" "}
              {candidates.length === 1 ? "recipient" : "recipients"}
            </small>
            <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 650 }}>
              Generate &amp; Send Offer Letter
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#EAE3D9",
              color: "#1C1B19",
              border: "1px solid #CFC6BA",
              borderRadius: 6,
              padding: "6px 12px",
              cursor: "pointer",
            }}
          >
            Close
          </button>
        </div>

        <div
          style={{
            background: "#F4EFE8",
            border: "1px solid #D7CEC2",
            borderRadius: 8,
            padding: 10,
            marginBottom: 14,
            fontSize: "0.88rem",
          }}
        >
          <strong>Recipients:</strong>{" "}
          {candidates
            .map((c) => `${c.candidateName} (${c.candidateEmail})`)
            .join(", ")}
        </div>

        {error && (
          <p
            style={{
              background: "#F6EBE4",
              border: "1px solid #D9B8A9",
              color: "#8B3F25",
              padding: 10,
              borderRadius: 6,
              marginBottom: 12,
            }}
            role="alert"
          >
            {error}
          </p>
        )}

        {results ? (
          <div>
            <h3 style={{ margin: "0 0 8px", fontSize: "1rem" }}>
              Delivery Results
            </h3>
            {results.map((r) => (
              <div
                key={r.referenceNumber + r.candidateEmail}
                style={{
                  borderBottom: "1px solid #DDD4C9",
                  padding: "10px 0",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <div>
                  <strong>{r.candidateName}</strong> ({r.candidateEmail})
                  <div style={{ fontSize: "0.82rem", color: "#65584E" }}>
                    Ref: {r.referenceNumber}
                    {r.error ? ` · ${r.error}` : ""}
                  </div>
                </div>
                <span
                  style={{
                    fontWeight: 650,
                    color: r.status === "SENT" ? "#2E5E40" : "#8B3F25",
                  }}
                >
                  {r.status}
                </span>
              </div>
            ))}
            <div style={{ marginTop: 16 }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  background: "#332923",
                  color: "#FFFAF4",
                  border: 0,
                  borderRadius: 6,
                  padding: "9px 16px",
                  cursor: "pointer",
                }}
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSend}
            style={{ display: "grid", gap: 12 }}
          >
              <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
                Designation / Track
                <input
                  required
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  maxLength={160}
                  style={{
                    background: "#FFFDFA",
                    border: "1px solid #A79A8C",
                    borderRadius: 5,
                    padding: 8,
                  }}
                />
              </label>
              <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
                Reference Number (optional)
                <input
                  value={referenceNumber}
                  onChange={(e) => setReferenceNumber(e.target.value)}
                  placeholder="Auto: AXV/IOL/HR/..."
                  maxLength={80}
                  disabled={candidates.length > 1}
                  style={{
                    background: "#FFFDFA",
                    border: "1px solid #A79A8C",
                    borderRadius: 5,
                    padding: 8,
                  }}
                />
              </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 10,
              }}
            >
              <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
                Start Date
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={{
                    background: "#FFFDFA",
                    border: "1px solid #A79A8C",
                    borderRadius: 5,
                    padding: 8,
                  }}
                />
              </label>
              <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
                End Date
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={{
                    background: "#FFFDFA",
                    border: "1px solid #A79A8C",
                    borderRadius: 5,
                    padding: 8,
                  }}
                />
              </label>
              <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
                Issue Date
                <input
                  type="date"
                  required
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  style={{
                    background: "#FFFDFA",
                    border: "1px solid #A79A8C",
                    borderRadius: 5,
                    padding: 8,
                  }}
                />
              </label>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
              }}
            >
              <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
                Reporting To
                <input
                  value={reportingTo}
                  onChange={(e) => setReportingTo(e.target.value)}
                  maxLength={120}
                  style={{
                    background: "#FFFDFA",
                    border: "1px solid #A79A8C",
                    borderRadius: 5,
                    padding: 8,
                  }}
                />
              </label>
              <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
                Duration (optional override)
                <input
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="Auto from dates (e.g. 2 Months)"
                  maxLength={80}
                  style={{
                    background: "#FFFDFA",
                    border: "1px solid #A79A8C",
                    borderRadius: 5,
                    padding: 8,
                  }}
                />
              </label>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
              }}
            >
              <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
                Work Mode
                <input
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value)}
                  maxLength={80}
                  style={{
                    background: "#FFFDFA",
                    border: "1px solid #A79A8C",
                    borderRadius: 5,
                    padding: 8,
                  }}
                />
              </label>
              <label style={{ display: "grid", gap: 4, fontWeight: 550 }}>
                Stipend / Terms
                <input
                  value={stipend}
                  onChange={(e) => setStipend(e.target.value)}
                  maxLength={120}
                  style={{
                    background: "#FFFDFA",
                    border: "1px solid #A79A8C",
                    borderRadius: 5,
                    padding: 8,
                  }}
                />
              </label>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 10,
                marginTop: 8,
              }}
            >
              <button
                type="button"
                disabled={previewing || busy}
                onClick={() => void handlePreview()}
                style={{
                  background: "#EAE3D9",
                  color: "#1C1B19",
                  border: "1px solid #CFC6BA",
                  borderRadius: 6,
                  padding: "9px 15px",
                  cursor: "pointer",
                }}
              >
                {previewing ? "Generating preview…" : "Preview PDF"}
              </button>
              {previewUrl && <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="underline">Open generated PDF</a>}

              <button
                type="submit"
                disabled={busy || previewing}
                style={{
                  background: "#A65336",
                  color: "#FFFAF4",
                  border: 0,
                  borderRadius: 6,
                  padding: "9px 16px",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                {busy
                  ? "Sending…"
                  : `Send Offer Letter${candidates.length > 1 ? "s" : ""}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
