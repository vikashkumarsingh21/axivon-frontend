"use client";

import { InternCurriculumAdmin } from "@/components/admin/InternCurriculumAdmin";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  dayLabel,
  internApi,
  statusLabel,
  type Assignment,
  type InternProfile,
} from "@/lib/intern-api";
import styles from "@/components/intern/workspace.module.css";
import {
  OfferLetterModal,
  type OfferCandidate,
} from "@/components/admin/OfferLetterModal";

interface AdminInternRow extends InternProfile {
  portfolio?: { slug: string; published: boolean } | null;
  latestOfferLetter?: {
    certificateCode: string;
    issuedAt: string;
    fileUrl: string | null;
  } | null;
  metrics?: {
    totalPoints: number;
    verifiedTasks: number;
    totalTasks: number;
    completionPct: number;
    currentStreak: number;
    earnedBadgesCount: number;
  };
}

interface AdminShift {
  id: string;
  date: string;
  checkInAt: string;
  checkOutAt: string | null;
  status: string;
  notes: string | null;
}

interface AdminWorkReport {
  id: string;
  date: string;
  summary: string;
  workPerformed: string;
  tasksCompleted: string | null;
  challenges: string | null;
  nextSteps: string | null;
  hoursWorked: number | null;
  status: string;
}

function sequentialState(tasks: Assignment[], task: Assignment): string {
  const curriculum = tasks.filter((t) => t.position >= 1);
  const blocked = curriculum.some(
    (t) =>
      t.position < task.position &&
      !t.attempts.some((a) => a.kind === "WORK" && a.status === "VERIFIED"),
  );
  if (blocked) return "LOCKED";
  const work = task.attempts.find((a) => a.kind === "WORK")?.status;
  if (work) return work;
  return task.startedAt ? "IN_PROGRESS" : "AVAILABLE";
}

function GitHubRuleFields() {
  return <>
    <label>Required GitHub repository<input name="requiredRepoName" maxLength={100} required placeholder="intern-project" /></label>
    <label>Task path<input name="taskId" maxLength={80} required pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="task-01" /></label>
  </>;
}

export default function Internships() {
  const [people, setPeople] = useState<AdminInternRow[]>([]);
  const [id, setId] = useState("");
  const [tasks, setTasks] = useState<Assignment[]>([]);
  const [attendance, setAttendance] = useState<AdminShift[]>([]);
  const [reports, setReports] = useState<AdminWorkReport[]>([]);
  const [section, setSection] = useState<
    "overview" | "curriculum" | "tasks" | "verify" | "offers"
  >("overview");
  const [verifySub, setVerifySub] = useState<
    "submissions" | "milestones" | "attendance" | "reports" | "completion"
  >("submissions");
  const [showEnroll, setShowEnroll] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedOfferIds, setSelectedOfferIds] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [offerCandidates, setOfferCandidates] = useState<
    OfferCandidate[] | null
  >(null);
  const base = "admin/internships";

  const refresh = useCallback(async () => {
    const rows = await internApi<AdminInternRow[]>(base + "?offset=" + page);
    setPeople(rows);
    setId((old) =>
      rows.some((p) => p.userId === old) ? old : rows[0]?.userId || "",
    );
  }, [page]);

  useEffect(() => {
    refresh().catch((e) => setNotice(e.message));
  }, [refresh]);

  const fetchInternDetails = useCallback(async () => {
    if (!id) return { tasks: [], attendance: [], reports: [] };
    const [t, a, r] = await Promise.all([
      internApi<Assignment[]>(`${base}/${id}/submissions`),
      internApi<AdminShift[]>(`${base}/${id}/attendance`),
      internApi<AdminWorkReport[]>(`${base}/${id}/work-reports`),
    ]);
    return { tasks: t, attendance: a, reports: r };
  }, [id]);

  useEffect(() => {
    let active = true;
    setReady(false);
    setTasks([]);
    fetchInternDetails()
      .then((res) => {
        if (active) {
          setTasks(res.tasks);
          setAttendance(res.attendance);
          setReports(res.reports);
          setReady(true);
        }
      })
      .catch((e) => {
        if (active) setNotice(e.message);
      });
    return () => {
      active = false;
    };
  }, [fetchInternDetails]);

  async function submitAction(
    path: string,
    values: object,
    message = "Saved.",
    method = "POST",
  ) {
    setBusy(true);
    setNotice("");
    try {
      await internApi(path, values, method);
      await refresh();
      const details = await fetchInternDetails();
      setTasks(details.tasks);
      setAttendance(details.attendance);
      setReports(details.reports);
      setNotice(message);
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function submitForm(
    event: FormEvent<HTMLFormElement>,
    path: string,
    message = "Saved.",
    method = "POST",
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (values.dueDate === "") delete values.dueDate;
    await submitAction(path, values, message, method);
    form.reset();
  }

  const person = people.find((p) => p.userId === id);
  const curriculumTasks = tasks.filter((t) => t.position >= 1);
  const milestoneContainer = tasks.find((t) => t.position === 0);
  const allTasksVerified =
    curriculumTasks.length > 0 &&
    curriculumTasks.every((t) =>
      t.attempts.some((a) => a.kind === "WORK" && a.status === "VERIFIED"),
    );

  const filteredPeople = people.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${p.user.name} ${p.user.email} ${p.track} ${p.user.status}`
      .toLowerCase()
      .includes(q);
  });

  const pendingSubmissionsCount = curriculumTasks.reduce(
    (sum, t) =>
      sum + t.attempts.filter((a) => a.status === "SUBMITTED").length,
    0,
  );
  const pendingMilestonesCount = (milestoneContainer?.attempts || []).filter(
    (a) => a.status === "SUBMITTED",
  ).length;

  return (
    <main className={styles.admin}>
      <div className={styles.row} style={{ borderBottom: 0, paddingTop: 0 }}>
        <div>
          <small className={styles.kicker}>Axivon Admin Console</small>
          <h1 style={{ marginBottom: 4 }}>Intern Management</h1>
          <p className={styles.metaText}>
            Unified workspace for intern overview, sequential tasks &amp; gate
            rules, verification queues, completion lock, and offer letters.
          </p>
        </div>
        <button
          type="button"
          className={showEnroll ? styles.secondaryBtn : styles.accentBtn}
          onClick={() => setShowEnroll((v) => !v)}
        >
          {showEnroll ? "Close Enroll Form" : "+ Enroll Intern"}
        </button>
      </div>

      {notice && (
        <p className={styles.alertCard} role="status">
          {notice}
        </p>
      )}

      <div className={styles.tabs}>
        {(
          [
            ["overview", `1. Interns & Work Overview (${people.length})`],
            ["tasks", "2. Assign Tasks & Gate Rules"],
            [
              "verify",
              `3. Verify Work & Proofs (${pendingSubmissionsCount + pendingMilestonesCount})`,
            ],
            ["offers", "4. Offer Letters"],
            ["curriculum", "Curriculum & documents"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={section === key ? styles.tabBtnActive : styles.tabBtn}
            onClick={() => setSection(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {section === "curriculum" && <InternCurriculumAdmin people={people} onRefresh={refresh} />}
      {showEnroll && (
        <section>
          <h2>Enroll a Workforce Account as Intern</h2>
          <p className={styles.metaText}>
            Enrollment assigns the INTERN role and signs the account out of
            existing sessions.
          </p>
          <form
            onSubmit={(e) =>
              void submitForm(e, base, "Intern enrolled.").then(() =>
                setShowEnroll(false),
              )
            }
          >
            <label>
              Account email
              <input name="email" type="email" required />
            </label>
            <label>
              Program or track
              <input name="track" required maxLength={120} />
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <label>
                Start date
                <input name="startsAt" type="date" required />
              </label>
              <label>
                End date
                <input name="endsAt" type="date" required />
              </label>
            </div>
            <button disabled={busy}>Enroll intern</button>
          </form>
        </section>
      )}

      {section === "overview" && (
        <section>
          <div className={styles.row}>
            <h2>All Enrolled Interns ({filteredPeople.length})</h2>
            <input
              type="search"
              placeholder="Search name, email, track, or status…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ maxWidth: 320 }}
            />
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Intern</th>
                  <th>Track &amp; Dates</th>
                  <th>Progress</th>
                  <th>Points / Streak</th>
                  <th>Portfolio</th>
                  <th>Offer Letter</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPeople.map((p) => (
                  <tr
                    key={p.userId}
                    style={
                      p.userId === id ? { background: "#F6EBE4" } : undefined
                    }
                  >
                    <td>
                      <strong>{p.user.name}</strong>
                      <small>{p.user.email}</small>
                    </td>
                    <td>
                      <div>{p.track}</div>
                      <small>
                        {dayLabel(p.startsAt)} – {dayLabel(p.endsAt)}
                      </small>
                    </td>
                    <td>
                      <strong>{p.metrics?.completionPct ?? 0}%</strong>
                      <small>
                        {p.metrics?.verifiedTasks ?? 0}/
                        {p.metrics?.totalTasks ?? 0} tasks
                      </small>
                    </td>
                    <td>
                      <strong>{p.metrics?.totalPoints ?? 0} pts</strong>
                      <small>{p.metrics?.currentStreak ?? 0}d streak</small>
                    </td>
                    <td>
                      {p.portfolio?.published ? (
                        <Link
                          href={`/portfolio/intern/${p.portfolio.slug}`}
                          target="_blank"
                        >
                          Published ↗
                        </Link>
                      ) : (
                        <small>Draft</small>
                      )}
                    </td>
                    <td>
                      {p.latestOfferLetter ? (
                        <small>{p.latestOfferLetter.certificateCode}</small>
                      ) : (
                        <small>Not sent</small>
                      )}
                    </td>
                    <td>
                      <span
                        className={`${styles.badgePill} ${p.user.status === "COMPLETED" ? styles.badgePillAccent : ""}`}
                      >
                        {p.user.status}
                      </span>
                    </td>
                    <td>
                      <div className={styles.inlineLinks}>
                        <button
                          type="button"
                          className={styles.secondaryBtn}
                          onClick={() => {
                            setId(p.userId);
                            setSection("verify");
                          }}
                        >
                          Inspect &amp; Verify
                        </button>
                        <button
                          type="button"
                          className={styles.accentBtn}
                          onClick={() =>
                            setOfferCandidates([
                              {
                                candidateName: p.user.name,
                                candidateEmail: p.user.email,
                                designation: p.track,
                                startDate: p.startsAt,
                                endDate: p.endsAt,
                                userId: p.userId,
                              },
                            ])
                          }
                        >
                          Offer Letter
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.inlineLinks} style={{ marginTop: 12 }}>
            {page > 0 && (
              <button type="button" onClick={() => setPage(page - 60)}>
                Previous page
              </button>
            )}
            {people.length === 60 && (
              <button type="button" onClick={() => setPage(page + 60)}>
                Next page
              </button>
            )}
          </div>
        </section>
      )}

      {section !== "overview" && section !== "offers" && (
        <section>
          <div className={styles.row}>
            <label style={{ minWidth: 320, flex: 1 }}>
              Active Intern
              <select
                disabled={busy}
                value={id}
                onChange={(e) => setId(e.target.value)}
              >
                {!people.length && (
                  <option value="">No enrollments found</option>
                )}
                {people.map((p) => (
                  <option key={p.userId} value={p.userId}>
                    {p.user.name} · {p.track} · {p.user.status} (
                    {p.metrics?.verifiedTasks ?? 0}/
                    {p.metrics?.totalTasks ?? 0} tasks ·{" "}
                    {p.metrics?.totalPoints ?? 0} pts)
                  </option>
                ))}
              </select>
            </label>
            {person && (
              <div className={styles.inlineLinks}>
                <span
                  className={`${styles.badgePill} ${person.user.status === "COMPLETED" ? styles.badgePillAccent : ""}`}
                >
                  {person.user.status}
                </span>
                <button
                  type="button"
                  className={styles.accentBtn}
                  onClick={() =>
                    setOfferCandidates([
                      {
                        candidateName: person.user.name,
                        candidateEmail: person.user.email,
                        designation: person.track,
                        startDate: person.startsAt,
                        endDate: person.endsAt,
                        userId: person.userId,
                      },
                    ])
                  }
                >
                  Generate &amp; Send Offer Letter
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {section === "tasks" && person && ready && (
        <>
          <section>
            <h2>Sequential Curriculum &amp; Gate Rules</h2>
            <p className={styles.metaText}>
              Each verified task opens the next assignment. Enter a GitHub repository
              and task path for individual assignments, or import a sequence in Curriculum &amp; documents.
            </p>
            {!curriculumTasks.length && <p>No tasks assigned yet.</p>}
            {curriculumTasks.map((t) => {
              const seq = sequentialState(tasks, t);
              const proofStatus =
                t.attempts.find((a) => a.kind === "PROOF")?.status ||
                "REQUIRED";
              return (
                <div key={t.id} className={styles.entry}>
                  <div className={styles.row}>
                    <div>
                      <small>
                        Task {t.position} ·{" "}
                        {t.dueDate ? `Due ${dayLabel(t.dueDate)}` : "No due date"}
                        {!t.template && t.position === 3
                          ? ` · Presence Gate: ${statusLabel(proofStatus)}`
                          : ""}
                      </small>
                      <strong>{t.title}</strong>
                      <p className={styles.brief}>{t.brief}</p>
                    </div>
                    <span className={styles.badgePill}>{statusLabel(seq)}</span>
                  </div>
                  {t.template ? <small>GitHub verification · {t.template.requiredRepoName}/{t.template.taskId}</small> :
                    person.user.status === "ACTIVE" && seq !== "VERIFIED" && <form onSubmit={e=>void submitForm(e,base+"/"+id+"/tasks/"+t.id+"/verification","GitHub verification enabled.","PATCH")}>
                      <GitHubRuleFields />
                      <button disabled={busy}>Enable GitHub verification</button>
                    </form>}

                </div>
              );
            })}
          </section>

          {person.user.status === "ACTIVE" ? (
            <section>
              <h2>Assign Task {curriculumTasks.length + 1}</h2>
              <form
                onSubmit={(e) =>
                  void submitForm(
                    e,
                    `${base}/${id}/tasks`,
                    "Task assigned.",
                  )
                }
              >
                <label>
                  Title
                  <input required name="title" maxLength={160} />
                </label>
                <label>
                  Brief, deliverables, requirements &amp; reference links
                  <textarea required name="brief" maxLength={8000} />
                </label>
                <GitHubRuleFields />
                <label>
                  Due date (optional)
                  <input type="date" name="dueDate" />
                </label>
                <button disabled={busy}>
                  Assign Task {curriculumTasks.length + 1}
                </button>
              </form>
            </section>
          ) : (
            <section className={styles.banner}>
              <strong>Internship Completed</strong>
              <p>
                Reopen the internship to ACTIVE in the Verify tab to assign new
                tasks.
              </p>
            </section>
          )}
        </>
      )}

      {section === "verify" && person && ready && (
        <>
          <div className={styles.tabs}>
            {(
              [
                ["submissions", `Task & Gate Submissions (${pendingSubmissionsCount})`],
                ["milestones", `Program Milestones F0-F3 (${pendingMilestonesCount})`],
                ["attendance", `Attendance (${attendance.length})`],
                ["reports", `Work Reports (${reports.length})`],
                ["completion", `Status (${person.user.status})`],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className={verifySub === k ? styles.tabBtnActive : styles.tabBtn}
                onClick={() => setVerifySub(k)}
              >
                {lbl}
              </button>
            ))}
          </div>

          {verifySub === "submissions" && (
            <section>
              <h2>Verify Task Submissions &amp; Task 3 Gate Proofs</h2>
              {!curriculumTasks.length && <p>No tasks assigned yet.</p>}
              {curriculumTasks.map((t) => (
                <div key={t.id} className={styles.entry}>
                  <h3>
                    Task {t.position} · {t.title}
                  </h3>
                  {!t.attempts.length && <small>No submissions yet.</small>}
                  {t.attempts.map((a) => (
                    <div key={a.id} className={styles.entry}>
                      <strong>
                        {a.kind === "PROOF"
                          ? "Presence Proof Gate"
                          : "Technical Work"}{" "}
                        · {statusLabel(a.status)}
                      </strong>
                      <small>{dayLabel(a.submittedAt)}</small>
                      <p>
                        {a.channel ? `[${a.channel}] ` : ""}
                        {a.notes}
                      </p>
                      <div className={styles.inlineLinks}>
                        {a.url && (
                          <a href={a.url} target="_blank" rel="noreferrer">
                            Primary URL
                          </a>
                        )}
                        {a.liveUrl && (
                          <a href={a.liveUrl} target="_blank" rel="noreferrer">
                            Live URL
                          </a>
                        )}
                        {a.documentUrl && (
                          <a
                            href={a.documentUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Doc URL
                          </a>
                        )}
                      </div>
                      {a.feedback && <p>Feedback: {a.feedback}</p>}
                      {a.status === "SUBMITTED" &&
                        person.user.status === "ACTIVE" && (
                          <form
                            onSubmit={(e) =>
                              void submitForm(
                                e,
                                `${base}/${id}/submissions/${a.id}/review`,
                                "Review saved.",
                              )
                            }
                          >
                            <label>
                              Decision
                              <select name="status">
                                <option value="VERIFIED">
                                  Verify submission
                                </option>
                                <option value="CHANGES_REQUESTED">
                                  Request changes
                                </option>
                              </select>
                            </label>
                            <label>
                              Feedback (required for changes requested)
                              <textarea name="feedback" maxLength={2000} />
                            </label>
                            <button disabled={busy}>Save review</button>
                          </form>
                        )}
                    </div>
                  ))}
                </div>
              ))}
            </section>
          )}

          {verifySub === "milestones" && (
            <section>
              <h2>Program Milestones (F0–F3)</h2>
              {!milestoneContainer?.attempts.length && (
                <p>No milestone submissions yet.</p>
              )}
              {(milestoneContainer?.attempts || []).map((a) => (
                <div key={a.id} className={styles.entry}>
                  <strong>
                    {a.channel} · {statusLabel(a.status)}
                  </strong>
                  <small>{dayLabel(a.submittedAt)}</small>
                  <p>{a.notes}</p>
                  {a.url && (
                    <a href={a.url} target="_blank" rel="noreferrer">
                      Open proof link
                    </a>
                  )}
                  {a.feedback && <p>Feedback: {a.feedback}</p>}
                  {a.status === "SUBMITTED" &&
                    person.user.status === "ACTIVE" && (
                      <form
                        onSubmit={(e) =>
                          void submitForm(
                            e,
                            `${base}/${id}/submissions/${a.id}/review`,
                            "Milestone review saved.",
                          )
                        }
                      >
                        <label>
                          Decision
                          <select name="status">
                            <option value="VERIFIED">Verify milestone</option>
                            <option value="CHANGES_REQUESTED">
                              Request changes
                            </option>
                          </select>
                        </label>
                        <label>
                          Feedback
                          <textarea name="feedback" maxLength={2000} />
                        </label>
                        <button disabled={busy}>Save review</button>
                      </form>
                    )}
                </div>
              ))}
            </section>
          )}

          {verifySub === "attendance" && (
            <section>
              <h2>Attendance Records ({attendance.length})</h2>
              {!attendance.length && <p>No attendance records yet.</p>}
              {attendance.map((s) => (
                <div key={s.id} className={styles.entry}>
                  <strong>{dayLabel(s.date)}</strong>
                  <small>
                    Status: {s.status} ·{" "}
                    {s.checkOutAt ? "Checked out" : "Open shift"}
                  </small>
                  <form
                    onSubmit={(e) =>
                      void submitForm(
                        e,
                        `${base}/${id}/attendance/${s.id}`,
                        "Attendance updated.",
                        "PATCH",
                      )
                    }
                  >
                    <label>
                      Status
                      <select name="status" defaultValue={s.status}>
                        {[
                          "PRESENT",
                          "HALF_DAY",
                          "LATE",
                          "ABSENT",
                          "ON_LEAVE",
                          "COMPLETE",
                          "INCOMPLETE",
                        ].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Admin note
                      <input
                        name="notes"
                        defaultValue={s.notes || ""}
                        maxLength={1000}
                      />
                    </label>
                    <button disabled={busy} className={styles.secondaryBtn}>
                      Update attendance
                    </button>
                  </form>
                </div>
              ))}
            </section>
          )}

          {verifySub === "reports" && (
            <section>
              <h2>Daily Work Reports ({reports.length})</h2>
              {!reports.length && <p>No work reports submitted yet.</p>}
              {reports.map((r) => (
                <div key={r.id} className={styles.entry}>
                  <div className={styles.row}>
                    <div>
                      <small>
                        {dayLabel(r.date)} · {r.status}
                        {r.hoursWorked != null ? ` · ${r.hoursWorked} hrs` : ""}
                      </small>
                      <strong>{r.summary}</strong>
                      <p>{r.workPerformed}</p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      className={
                        r.status === "REVIEWED"
                          ? styles.secondaryBtn
                          : styles.accentBtn
                      }
                      onClick={() =>
                        void submitAction(
                          `${base}/${id}/work-reports/${r.id}/review`,
                          {
                            status:
                              r.status === "REVIEWED"
                                ? "SUBMITTED"
                                : "REVIEWED",
                          },
                          "Work report status updated.",
                        )
                      }
                    >
                      {r.status === "REVIEWED"
                        ? "Mark Submitted"
                        : "Mark Reviewed"}
                    </button>
                  </div>
                </div>
              ))}
            </section>
          )}

          {verifySub === "completion" && (
            <section>
              <h2>Internship Status &amp; Completion Lock</h2>
              <p>
                Current status: <strong>{person.user.status}</strong>. Marking{" "}
                <strong>COMPLETED</strong> enforces read-only access (&quot;Your
                internship is completed&quot;) on all intern write APIs.
              </p>
              {person.user.status === "ACTIVE" ? (
                allTasksVerified ? (
                  <form
                    onSubmit={(e) =>
                      void submitForm(
                        e,
                        `${base}/${id}/complete`,
                        "Internship marked COMPLETED.",
                      )
                    }
                  >
                    <label>
                      <input type="checkbox" required /> I confirm all work is
                      verified and the internship is complete.
                    </label>
                    <button disabled={busy} className={styles.accentBtn}>
                      Mark Internship COMPLETED
                    </button>
                  </form>
                ) : (
                  <p className={styles.alertCard}>
                    Verify all assigned curriculum tasks before marking this
                    internship as completed.
                  </p>
                )
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  className={styles.secondaryBtn}
                  onClick={() =>
                    void submitAction(
                      `${base}/${id}/reopen`,
                      {},
                      "Internship reopened to ACTIVE.",
                    )
                  }
                >
                  Reopen Internship to ACTIVE
                </button>
              )}
            </section>
          )}
        </>
      )}

      {section === "offers" && (
        <section>
          <div className={styles.row}>
            <div>
              <h2>Offer Letters Center</h2>
              <p className={styles.metaText}>
                Select one or more interns to preview and send official Axivon
                Technologies Offer Letter PDFs directly via company email.
              </p>
            </div>
            <button
              type="button"
              disabled={!selectedOfferIds.length}
              className={styles.accentBtn}
              onClick={() => {
                const chosen = people
                  .filter((p) => selectedOfferIds.includes(p.userId))
                  .map((p) => ({
                    candidateName: p.user.name,
                    candidateEmail: p.user.email,
                    designation: p.track,
                    startDate: p.startsAt,
                    endDate: p.endsAt,
                    userId: p.userId,
                  }));
                if (chosen.length) setOfferCandidates(chosen);
              }}
            >
              Generate &amp; Send Offer Letter ({selectedOfferIds.length})
            </button>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      aria-label="Select all interns"
                      checked={
                        people.length > 0 &&
                        selectedOfferIds.length === people.length
                      }
                      onChange={(e) =>
                        setSelectedOfferIds(
                          e.target.checked ? people.map((p) => p.userId) : [],
                        )
                      }
                    />
                  </th>
                  <th>Intern</th>
                  <th>Track / Designation</th>
                  <th>Tenure</th>
                  <th>Latest Offer Letter</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {people.map((p) => (
                  <tr key={p.userId}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select ${p.user.name}`}
                        checked={selectedOfferIds.includes(p.userId)}
                        onChange={(e) =>
                          setSelectedOfferIds((prev) =>
                            e.target.checked
                              ? [...prev, p.userId]
                              : prev.filter((x) => x !== p.userId),
                          )
                        }
                      />
                    </td>
                    <td>
                      <strong>{p.user.name}</strong>
                      <small>{p.user.email}</small>
                    </td>
                    <td>{p.track}</td>
                    <td>
                      {dayLabel(p.startsAt)} – {dayLabel(p.endsAt)}
                    </td>
                    <td>
                      {p.latestOfferLetter ? (
                        <div>
                          <strong>{p.latestOfferLetter.certificateCode}</strong>
                          <small>
                            Sent {dayLabel(p.latestOfferLetter.issuedAt)}
                          </small>
                        </div>
                      ) : (
                        <small>Not sent yet</small>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={styles.secondaryBtn}
                        onClick={() =>
                          setOfferCandidates([
                            {
                              candidateName: p.user.name,
                              candidateEmail: p.user.email,
                              designation: p.track,
                              startDate: p.startsAt,
                              endDate: p.endsAt,
                              userId: p.userId,
                            },
                          ])
                        }
                      >
                        Preview &amp; Send
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {offerCandidates && (
        <OfferLetterModal
          candidates={offerCandidates}
          onClose={() => setOfferCandidates(null)}
          onSent={(res) => {
            const sentCount = res.filter((r) => r.status === "SENT").length;
            setNotice(
              `Offer letter dispatch: ${sentCount}/${res.length} sent.`,
            );
            setSelectedOfferIds([]);
            void refresh();
          }}
        />
      )}
    </main>
  );
}
