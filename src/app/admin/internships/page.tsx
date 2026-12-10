"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  dayLabel,
  internApi,
  statusLabel,
  type Assignment,
  type InternProfile,
} from "@/lib/intern-api";
import styles from "@/components/intern/workspace.module.css";

interface AdminInternRow extends InternProfile {
  metrics?: {
    totalPoints: number;
    verifiedTasks: number;
    totalTasks: number;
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

export default function Internships() {
  const [people, setPeople] = useState<AdminInternRow[]>([]);
  const [id, setId] = useState("");
  const [tasks, setTasks] = useState<Assignment[]>([]);
  const [attendance, setAttendance] = useState<AdminShift[]>([]);
  const [reports, setReports] = useState<AdminWorkReport[]>([]);
  const [tab, setTab] = useState<
    "tasks" | "presence" | "attendance" | "reports" | "completion"
  >("tasks");
  const [page, setPage] = useState(0);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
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
    if (!id) {
      return { tasks: [], attendance: [], reports: [] };
    }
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

  return (
    <main className={styles.admin}>
      <h1>Internships Admin</h1>
      {notice && (
        <p className={styles.alertCard} role="status">
          {notice}
        </p>
      )}

      <section>
        <h2>Enroll a workforce account</h2>
        <p>
          Enrollment assigns the intern role in place of ordinary employee
          access and signs the account out of existing sessions.
        </p>
        <form onSubmit={(e) => void submitForm(e, base, "Intern enrolled.")}>
          <label>
            Account email
            <input name="email" type="email" required />
          </label>
          <label>
            Program or track
            <input name="track" required maxLength={120} />
          </label>
          <label>
            Start date
            <input name="startsAt" type="date" required />
          </label>
          <label>
            End date
            <input name="endsAt" type="date" required />
          </label>
          <button disabled={busy}>Enroll intern</button>
        </form>
      </section>

      <section>
        <h2>Select Intern & Review Queue</h2>
        <label>
          Intern
          <select
            disabled={busy}
            value={id}
            onChange={(e) => setId(e.target.value)}
          >
            {!people.length && (
              <option value="">No enrollments on this page</option>
            )}
            {people.map((p) => (
              <option key={p.userId} value={p.userId}>
                {p.user.name} · {p.track} · {p.user.status} (
                {p.metrics?.verifiedTasks ?? 0}/{p.metrics?.totalTasks ?? 0}{" "}
                tasks · {p.metrics?.totalPoints ?? 0} pts)
              </option>
            ))}
          </select>
        </label>
        <div className={styles.inlineLinks} style={{ marginTop: 10 }}>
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

      {person && ready && (
        <>
          <section>
            <div className={styles.row}>
              <div>
                <small>
                  {person.track} · {dayLabel(person.startsAt)} –{" "}
                  {dayLabel(person.endsAt)}
                </small>
                <h2>
                  {person.user.name} ({person.user.email})
                </h2>
              </div>
              <span
                className={`${styles.badgePill} ${person.user.status === "COMPLETED" ? styles.badgePillAccent : ""}`}
              >
                {person.user.status}
              </span>
            </div>

            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <small>Points</small>
                <div className={styles.statValue}>
                  {person.metrics?.totalPoints ?? 0}
                </div>
              </div>
              <div className={styles.statCard}>
                <small>Tasks Verified</small>
                <div className={styles.statValue}>
                  {person.metrics?.verifiedTasks ?? 0}/
                  {person.metrics?.totalTasks ?? 0}
                </div>
              </div>
              <div className={styles.statCard}>
                <small>Streak</small>
                <div className={styles.statValue}>
                  {person.metrics?.currentStreak ?? 0}d
                </div>
              </div>
              <div className={styles.statCard}>
                <small>Attendance / Reports</small>
                <div className={styles.statValue}>
                  {attendance.length} / {reports.length}
                </div>
              </div>
            </div>

            <div className={styles.tabs}>
              {(
                [
                  ["tasks", "Tasks & Submissions"],
                  ["presence", "Presence & Milestones"],
                  ["attendance", "Attendance"],
                  ["reports", "Work Reports"],
                  ["completion", "Status & Completion"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={tab === key ? styles.tabBtnActive : styles.tabBtn}
                  onClick={() => setTab(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          {tab === "tasks" && (
            <>
              <section>
                <h2>Ordered Curriculum Tasks ({curriculumTasks.length})</h2>
                {!curriculumTasks.length && <p>No tasks assigned yet.</p>}
                {curriculumTasks.map((t) => (
                  <div key={t.id} className={styles.entry}>
                    <h3>
                      Task {t.position} · {t.title}
                    </h3>
                    <p className={styles.brief}>{t.brief}</p>
                    {t.dueDate && <small>Due {dayLabel(t.dueDate)}</small>}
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
                            <a
                              href={a.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                            >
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

              {person.user.status === "ACTIVE" && (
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
                      Brief, requirements and resources
                      <textarea required name="brief" maxLength={8000} />
                    </label>
                    <label>
                      Due date (optional)
                      <input type="date" name="dueDate" />
                    </label>
                    <button disabled={busy}>Append task</button>
                  </form>
                </section>
              )}
            </>
          )}

          {tab === "presence" && (
            <section>
              <h2>Program Milestones & Presence Proofs</h2>
              {!milestoneContainer?.attempts.length && (
                <p>No standalone milestone submissions yet.</p>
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

          {tab === "attendance" && (
            <section>
              <h2>Attendance Records ({attendance.length})</h2>
              {!attendance.length && <p>No attendance records yet.</p>}
              {attendance.map((s) => (
                <div key={s.id} className={styles.entry}>
                  <div className={styles.row}>
                    <div>
                      <strong>{dayLabel(s.date)}</strong>
                      <small>
                        Status: {s.status} ·{" "}
                        {s.checkOutAt ? "Checked out" : "Open shift"}
                      </small>
                      {s.notes && <p>Notes: {s.notes}</p>}
                    </div>
                  </div>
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

          {tab === "reports" && (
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
                      {(r.tasksCompleted || r.challenges || r.nextSteps) && (
                        <small>
                          {[r.tasksCompleted, r.challenges, r.nextSteps]
                            .filter(Boolean)
                            .join(" · ")}
                        </small>
                      )}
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

          {tab === "completion" && (
            <section>
              <h2>Internship Status & Completion Control</h2>
              <p>
                Current status: <strong>{person.user.status}</strong>. When
                marked <strong>COMPLETED</strong>, the intern keeps read-only
                access to records, portfolio, and documents, while all write
                actions return HTTP 403 (&quot;Your internship is
                completed&quot;).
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
                      Complete internship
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
                  Reopen internship to ACTIVE
                </button>
              )}
            </section>
          )}
        </>
      )}
    </main>
  );
}
