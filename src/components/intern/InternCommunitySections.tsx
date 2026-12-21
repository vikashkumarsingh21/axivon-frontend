"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { zipSync, strToU8 } from "fflate";
import {
  dayLabel,
  statusLabel,
  type BadgeItem,
  type DocumentsData,
  type LaunchpadProject,
  type LeaderboardEntry,
  type OnlinePresenceResponse,
  type ReferralData,
} from "@/lib/intern-api";
import { getClientApiUrl } from "@/lib/public-api-cache";
import styles from "./workspace.module.css";

export function OnlinePresenceSection({
  data,
  readonly,
  busy,
  onSubmitMilestone,
}: {
  data: OnlinePresenceResponse | undefined;
  readonly: boolean;
  busy: boolean;
  onSubmitMilestone: (payload: {
    channel: string;
    url?: string;
    notes: string;
  }) => Promise<void>;
}) {
  const [tab, setTab] = useState<"boosters" | "milestones">("boosters");
  const [activeChannel, setActiveChannel] = useState<string | null>(null);

  if (!data) return <section><p>Loading online presence…</p></section>;

  const completedCount =
    data.boosters.filter((b) => b.status === "VERIFIED").length +
    data.milestones.filter((m) => m.status === "VERIFIED").length;
  const totalCount = data.boosters.length + data.milestones.length;

  return (
    <section>
      <div className={styles.row}>
        <div>
          <small>
            {completedCount} of {totalCount} verified
          </small>
          <h2>Online Presence & Community Proof</h2>
        </div>
      </div>

      <div className={styles.tabs}>
        <button
          type="button"
          className={tab === "boosters" ? styles.tabBtnActive : styles.tabBtn}
          onClick={() => setTab("boosters")}
        >
          Presence Boosters ({data.boosters.length})
        </button>
        <button
          type="button"
          className={tab === "milestones" ? styles.tabBtnActive : styles.tabBtn}
          onClick={() => setTab("milestones")}
        >
          Program Milestones ({data.milestones.length})
        </button>
      </div>

      {tab === "boosters" && (
        <div>
          {data.boosters.length === 0 && (
            <p>No task-linked presence boosters assigned yet.</p>
          )}
          {data.boosters.map((b) => (
            <div key={b.taskId} className={styles.entry}>
              <div className={styles.row}>
                <div>
                  <small>
                    Task {b.position} · +{b.points} pts · {statusLabel(b.status)}
                  </small>
                  <strong>{b.taskTitle}</strong>
                  {b.attempt?.feedback && (
                    <p>Reviewer feedback: {b.attempt.feedback}</p>
                  )}
                </div>
                <Link
                  href={`/intern/tasks/${b.taskId}`}
                  className={styles.linkBtn}
                >
                  {b.status === "VERIFIED" ? "View proof" : "Open & submit"}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "milestones" && (
        <div>
          {data.milestones.map((m) => {
            const canSubmit =
              !readonly &&
              ["REQUIRED", "CHANGES_REQUESTED"].includes(m.status);
            return (
              <div key={m.channel} className={styles.entry}>
                <div className={styles.row}>
                  <div>
                    <small>
                      {m.code} · +{m.points} pts · {statusLabel(m.status)}
                    </small>
                    <strong>{m.title}</strong>
                    <p>{m.description}</p>
                    {m.attempt?.feedback && (
                      <p>Reviewer feedback: {m.attempt.feedback}</p>
                    )}
                  </div>
                  {canSubmit && (
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() =>
                        setActiveChannel(
                          activeChannel === m.channel ? null : m.channel,
                        )
                      }
                    >
                      {activeChannel === m.channel ? "Cancel" : "Submit"}
                    </button>
                  )}
                </div>

                {canSubmit && activeChannel === m.channel && (
                  <form
                    onSubmit={(e: FormEvent<HTMLFormElement>) => {
                      e.preventDefault();
                      const fd = new FormData(e.currentTarget);
                      void onSubmitMilestone({
                        channel: m.channel,
                        url: String(fd.get("url") || "").trim() || undefined,
                        notes: String(fd.get("notes") || "").trim(),
                      }).then(() => setActiveChannel(null));
                    }}
                  >
                    <label>
                      Proof URL (optional HTTPS link)
                      <input name="url" type="url" placeholder="https://..." />
                    </label>
                    <label>
                      Notes (min 20 chars if no link)
                      <textarea name="notes" maxLength={2000} />
                    </label>
                    <button disabled={busy}>Submit milestone proof</button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function LeaderboardSection({
  data,
  currentUserId,
}: {
  data:
    | {
        ownRank: number | null;
        ownPoints: number;
        totalInterns: number;
        entries: LeaderboardEntry[];
      }
    | undefined;
  currentUserId: string;
}) {
  const [trackFilter, setTrackFilter] = useState("ALL");
  const [durationFilter, setDurationFilter] = useState("ALL");

  if (!data) return <section><p>Loading leaderboard…</p></section>;

  const tracks = Array.from(new Set(data.entries.map((e) => e.track)));
  const filtered = data.entries.filter((e) => {
    if (trackFilter !== "ALL" && e.track !== trackFilter) return false;
    if (
      durationFilter !== "ALL" &&
      String(e.durationMonths) !== durationFilter
    )
      return false;
    return true;
  });

  return (
    <>
      <section className={styles.banner}>
        <small>Your Current Standing</small>
        <h2>
          {data.ownRank ? `Rank #${data.ownRank}` : "Unranked"} of{" "}
          {data.totalInterns} interns · {data.ownPoints} pts
        </h2>
      </section>

      <section>
        <div className={styles.tabs}>
          <label style={{ minWidth: 180 }}>
            Track
            <select
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
            >
              <option value="ALL">All tracks</option>
              {tracks.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label style={{ minWidth: 160 }}>
            Duration
            <select
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value)}
            >
              <option value="ALL">All durations</option>
              {[1, 2, 3, 6].map((m) => (
                <option key={m} value={String(m)}>
                  {m} {m === 1 ? "month" : "months"}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Intern</th>
                <th>Track</th>
                <th>Tasks</th>
                <th>Badges</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr
                  key={row.userId}
                  style={
                    row.userId === currentUserId
                      ? { background: "#f6ebe4", fontWeight: 650 }
                      : undefined
                  }
                >
                  <td>#{row.rank}</td>
                  <td>
                    {row.name}
                    {row.userId === currentUserId ? " (You)" : ""}
                  </td>
                  <td>
                    {row.track} · {row.durationMonths}m
                  </td>
                  <td>
                    {row.verifiedTasks}/{row.totalTasks}
                  </td>
                  <td>{row.badgesCount}</td>
                  <td>{row.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export function BadgesSection({
  data,
}: {
  data:
    | { earnedCount: number; totalCount: number; badges: BadgeItem[] }
    | undefined;
}) {
  if (!data) return <section><p>Loading badges…</p></section>;

  return (
    <section>
      <small>
        {data.earnedCount} of {data.totalCount} earned
      </small>
      <h2>Program Badges</h2>
      <div className={styles.gridCards}>
        {data.badges.map((b) => (
          <div
            key={b.id}
            className={b.earned ? styles.miniCard : styles.miniCardMuted}
          >
            <span
              className={`${styles.badgePill} ${b.earned ? styles.badgePillAccent : ""}`}
            >
              {b.earned ? "Earned" : "Locked"}
            </span>
            <strong>{b.title}</strong>
            <p>{b.description}</p>
            <small>
              {b.earned && b.earnedAt
                ? `Earned ${dayLabel(b.earnedAt)}`
                : `Criteria: ${b.criteria}`}
            </small>
          </div>
        ))}
      </div>
    </section>
  );
}

export function LaunchpadSection({
  data,
  readonly,
  busy,
  onPublish,
  onVote,
  onView,
}: {
  data:
    | {
        items: LaunchpadProject[];
        publishableTasks: Array<{ id: string; title: string; liveUrl: string }>;
      }
    | undefined;
  readonly: boolean;
  busy: boolean;
  onPublish: (payload: {
    assignmentId: string;
    title: string;
    stack: string;
    liveUrl: string;
  }) => Promise<void>;
  onVote: (id: string) => Promise<void>;
  onView: (id: string) => Promise<void>;
}) {
  const [stackFilter, setStackFilter] = useState("all");
  const [sort, setSort] = useState<"newest" | "upvoted" | "viewed">("newest");

  if (!data) return <section><p>Loading Launchpad…</p></section>;

  const stacks = Array.from(
    new Set(
      data.items.flatMap((i) =>
        i.stack
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      ),
    ),
  );

  const visible = data.items
    .filter(
      (i) =>
        stackFilter === "all" ||
        i.stack.toLowerCase().includes(stackFilter.toLowerCase()),
    )
    .sort((a, b) => {
      if (sort === "upvoted") return b.votesCount - a.votesCount;
      if (sort === "viewed") return b.viewsCount - a.viewsCount;
      return b.createdAt.localeCompare(a.createdAt);
    });

  return (
    <>
      {!readonly && data.publishableTasks.length > 0 && (
        <section>
          <h2>Publish Verified Project to Launchpad</h2>
          <form
            onSubmit={(e: FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              const form = e.currentTarget;
              const fd = new FormData(form);
              void onPublish({
                assignmentId: String(fd.get("assignmentId")),
                title: String(fd.get("title")),
                stack: String(fd.get("stack")),
                liveUrl: String(fd.get("liveUrl")),
              }).then(() => form.reset());
            }}
          >
            <label>
              Verified Assignment
              <select name="assignmentId" required>
                {data.publishableTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Project Title
              <input name="title" required maxLength={160} />
            </label>
            <label>
              Tech Stack (comma separated)
              <input
                name="stack"
                required
                maxLength={120}
                placeholder="Next.js, TypeScript, Prisma"
              />
            </label>
            <label>
              Live Demo URL (HTTPS)
              <input name="liveUrl" type="url" required />
            </label>
            <button disabled={busy}>Publish to Launchpad</button>
          </form>
        </section>
      )}

      <section>
        <h2>Intern Project Showcase</h2>
        <div className={styles.tabs}>
          <select
            aria-label="Filter by stack"
            value={stackFilter}
            onChange={(e) => setStackFilter(e.target.value)}
            style={{ width: "auto" }}
          >
            <option value="all">All stacks</option>
            {stacks.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {(
            [
              ["newest", "Newest"],
              ["upvoted", "Most Upvoted"],
              ["viewed", "Most Viewed"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={sort === key ? styles.tabBtnActive : styles.tabBtn}
              onClick={() => setSort(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {visible.length === 0 && <p>No projects match this filter yet.</p>}
        <div className={styles.gridCards}>
          {visible.map((p) => (
            <div key={p.id} className={styles.miniCard}>
              <small>
                {p.authorName} · {p.authorTrack}
              </small>
              <strong>{p.title}</strong>
              <p className={styles.metaText}>{p.stack}</p>
              <div className={styles.inlineLinks}>
                <a
                  href={p.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => {
                    if (!readonly) void onView(p.id);
                  }}
                >
                  Open Live Project
                </a>
              </div>
              <div className={styles.sidebarMetaRow} style={{ marginTop: 6 }}>
                <span>{p.viewsCount} views</span>
                <button
                  type="button"
                  disabled={readonly || busy}
                  className={
                    p.viewerVoted ? styles.accentBtn : styles.secondaryBtn
                  }
                  onClick={() => void onVote(p.id)}
                >
                  ▲ {p.votesCount} {p.viewerVoted ? "Upvoted" : "Upvote"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export function GoldReferralsSection({
  data,
  readonly,
  busy,
  onSubmitReferral,
}: {
  data: ReferralData | undefined;
  readonly: boolean;
  busy: boolean;
  onSubmitReferral: (payload: {
    business: string;
    contact: string;
    service: string;
  }) => Promise<void>;
}) {
  if (!data) return <section><p>Loading Gold & Referrals…</p></section>;

  return (
    <>
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <small>Program Points</small>
          <div className={styles.statValue}>{data.points}</div>
        </div>
        <div className={styles.statCard}>
          <small>Open Referrals</small>
          <div className={styles.statValue}>{data.openReferrals}</div>
        </div>
        <div className={styles.statCard}>
          <small>Total Earnings</small>
          <div className={styles.statValue}>₹{data.totalEarningsRupees}</div>
        </div>
      </div>

      <section>
        <h2>How Gold / Referrals Work</h2>
        <p className={styles.metaText}>
          Optional partner referral opportunity — participation never affects
          task completion or internship grading.
        </p>
        <div className={styles.gridCards}>
          <div className={styles.miniCard}>
            <strong>1. Introduce a Lead</strong>
            <p>Submit a verified business contact looking for web, AI, or app delivery.</p>
          </div>
          <div className={styles.miniCard}>
            <strong>2. Axivon Scopes & Closes</strong>
            <p>Our commercial team handles discovery, proposals, and contract execution.</p>
          </div>
          <div className={styles.miniCard}>
            <strong>3. Earn Commission Tiers</strong>
            <p>Starter websites: ₹2,500 · Full-stack/AI systems: ₹5,000 – ₹15,000+.</p>
          </div>
        </div>
      </section>

      {!readonly && (
        <section>
          <h2>Submit a Referral</h2>
          <form
            onSubmit={(e: FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              const form = e.currentTarget;
              const fd = new FormData(form);
              void onSubmitReferral({
                business: String(fd.get("business")),
                contact: String(fd.get("contact")),
                service: String(fd.get("service")),
              }).then(() => form.reset());
            }}
          >
            <label>
              Business / Client Name
              <input name="business" required maxLength={160} />
            </label>
            <label>
              Contact Email or Phone
              <input name="contact" required maxLength={160} />
            </label>
            <label>
              Service Needed
              <select name="service" required>
                <option value="Website & Web App">Website & Web App</option>
                <option value="AI / RAG System">AI / RAG System</option>
                <option value="Mobile Application">Mobile Application</option>
                <option value="Cloud & Automation">Cloud & Automation</option>
              </select>
            </label>
            <button disabled={busy}>Submit Referral</button>
          </form>
        </section>
      )}

      <section>
        <h2>Your Referrals ({data.totalReferrals})</h2>
        {data.referrals.length === 0 && <p>No referrals submitted yet.</p>}
        {data.referrals.map((r) => (
          <div key={r.id} className={styles.row}>
            <div>
              <small>
                {r.service} · {dayLabel(r.createdAt)}
              </small>
              <strong>{r.business}</strong>
              <p>{r.contact}</p>
            </div>
            <div>
              <span className={styles.badgePill}>{r.status}</span>
              {r.paidRupees > 0 && <small>₹{r.paidRupees} paid</small>}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}

export function CertificateDocumentsSection({
  data,
}: {
  data: DocumentsData | undefined;
}) {
  if (!data) return <section><p>Loading documents center…</p></section>;

  function downloadTextFile(filename: string, content: string) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadCollegePack() {
    const offerText = `AXIVON TECHNOLOGIES - INTERNSHIP OFFER LETTER\nRef: ${data!.offerLetter.referenceCode}\nIntern: ${data!.profile.user.name} (${data!.profile.user.email})\nTrack: ${data!.profile.track}\nPeriod: ${dayLabel(data!.profile.startsAt)} - ${dayLabel(data!.profile.endsAt)}\n`;
    const reportCardText = `AXIVON TECHNOLOGIES - INTERN REPORT CARD\nIntern: ${data!.profile.user.name}\nTrack: ${data!.profile.track}\nTasks Verified: ${data!.reportCard.verifiedCount}/${data!.reportCard.totalTasks}\nAttendance Days: ${data!.reportCard.attendanceDays}\nWork Reports: ${data!.reportCard.workReportsCount}\nScore: ${data!.reportCard.score}/100 (${data!.reportCard.tier})\n`;
    const workbookText = data!.workbook.entries
      .map(
        (e) =>
          `${dayLabel(e.date)} | ${e.summary}\nWork: ${e.workPerformed}\nHours: ${e.hoursWorked ?? "-"}\n---`,
      )
      .join("\n");

    const zipped = zipSync({
      "01-offer-letter.txt": strToU8(offerText),
      "02-report-card.txt": strToU8(reportCardText),
      "03-internship-workbook.txt": strToU8(
        workbookText || "No work reports recorded yet.",
      ),
    });
    const copy = new Uint8Array(zipped.byteLength);
    copy.set(zipped);
    const blob = new Blob([copy], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `axivon-college-pack-${data!.profile.userId.slice(-6)}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <section>
        <div className={styles.row}>
          <div>
            <small>Official Internship Records</small>
            <h2>Certificate & Documents Center</h2>
          </div>
          <button
            type="button"
            className={styles.accentBtn}
            onClick={downloadCollegePack}
          >
            Download College Pack (.zip)
          </button>
        </div>

        <div className={styles.gridCards}>
          {(() => {
            const paidStamp = data.offerLetter.paidAt || data.paidAt || null;
            const officialOfferUrl = data.offerLetter.fileUrl
              ? getClientApiUrl(data.offerLetter.fileUrl)
              : getClientApiUrl("/api/v1/intern/offer-letter");
            const downloadOfferUrl = `${officialOfferUrl}${
              officialOfferUrl.includes("?") ? "&" : "?"
            }download=1`;
            return (
              <div className={styles.miniCard}>
                <span className={styles.badgePill}>
                  {data.offerLetter.ready ? "Verified PDF" : "Ready"}
                </span>
                <strong>Internship Offer Letter</strong>
                <small>Ref: {data.offerLetter.referenceCode}</small>
                <p>
                  {paidStamp
                    ? `Stamped on payment date ${dayLabel(paidStamp)}`
                    : `Issued ${dayLabel(data.offerLetter.issuedAt)}`}
                </p>
                {data.offerLetter.fileUrl && (
                  <a
                    href={officialOfferUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.linkBtn}
                  >
                    Open Official PDF
                  </a>
                )}
                {data.offerLetter.fileUrl ? (
                  <a
                    href={downloadOfferUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.secondaryBtn}
                  >
                    Download Offer Letter PDF
                  </a>
                ) : (
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() =>
                      downloadTextFile(
                        `offer-letter-${data.offerLetter.referenceCode}.txt`,
                        `AXIVON TECHNOLOGIES\nInternship Offer Letter (${data.offerLetter.referenceCode})\nName: ${data.profile.user.name}\nTrack: ${data.profile.track}\nDuration: ${dayLabel(data.profile.startsAt)} to ${dayLabel(data.profile.endsAt)}`,
                      )
                    }
                  >
                    Download Offer Letter
                  </button>
                )}
              </div>
            );
          })()}

          <div className={styles.miniCard}>
            <span className={styles.badgePill}>
              {data.workbook.ready ? "Ready" : "Empty"}
            </span>
            <strong>Internship Workbook</strong>
            <small>{data.workbook.entriesCount} daily report entries</small>
            <p>Compiled from your verified daily work reports.</p>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() =>
                downloadTextFile(
                  "internship-workbook.txt",
                  data.workbook.entries
                    .map((e) => `${dayLabel(e.date)}: ${e.summary}\n${e.workPerformed}`)
                    .join("\n\n") || "No entries yet.",
                )
              }
            >
              Download Workbook
            </button>
          </div>

          <div className={styles.miniCard}>
            <span className={styles.badgePill}>
              {data.completionCertificate.ready
                ? "Ready"
                : `${data.completionCertificate.completionPct}%`}
            </span>
            <strong>Certificates &amp; Credentials</strong>
            <p>
              {data.completionCertificate.issuedCertificates.length
                ? "Official verification documents stamped with your verified dates."
                : `Unlocks on program completion (${data.completionCertificate.completionPct}% tasks verified).`}
            </p>
            {data.completionCertificate.issuedCertificates.map((c) => {
              const certUrl = c.fileUrl ? getClientApiUrl(c.fileUrl) : null;
              const downloadUrl = certUrl
                ? `${certUrl}${certUrl.includes("?") ? "&" : "?"}download=1`
                : null;
              return (
                <div key={c.id} className={styles.entry}>
                  <strong>{c.title}</strong>
                  <small>
                    {c.certificateCode} · Stamped {dayLabel(c.issuedAt)}
                  </small>
                  {certUrl && (
                    <div className={styles.inlineLinks}>
                      <a href={certUrl} target="_blank" rel="noreferrer">
                        Open Official PDF
                      </a>
                      {downloadUrl && (
                        <a href={downloadUrl} target="_blank" rel="noreferrer">
                          Download PDF
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className={styles.miniCard}>
            <span className={styles.badgePill}>{data.reportCard.tier}</span>
            <strong>Report Card</strong>
            <small>Score: {data.reportCard.score}/100</small>
            <p>
              Tasks: {data.reportCard.verifiedCount}/{data.reportCard.totalTasks} ·
              Attendance: {data.reportCard.attendanceDays} days
            </p>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => window.print()}
            >
              Print / Save PDF
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
