"use client";

import { InternOnboardingSteps } from "./InternOnboardingSteps";
import { getClientApiUrl } from "@/lib/public-api-cache";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Lock } from "lucide-react";
import {
  InternApiError,
  internApi,
  dayLabel,
  statusLabel,
  type Assignment,
  type DocumentsData,
  type InternMetrics,
  type InternOnboardingFeeStatus,
  type InternProfile,
  type LaunchpadProject,
  type OnlinePresenceResponse,
  type PortfolioData,
  type ReferralData,
} from "@/lib/intern-api";
import { InternPortfolioSection } from "./InternPortfolioSection";
import {
  BadgesSection,
  CertificateDocumentsSection,
  GoldReferralsSection,
  LaunchpadSection,
  OnlinePresenceSection,
} from "./InternCommunitySections";
import { RequiredProfileOnboardingCard } from "@/components/onboarding/RequiredProfileOnboardingCard";
import { InternSettlementCard } from "./InternSettlementCard";
import { InternFeeLockModal } from "./InternFeeLockModal";
import styles from "./workspace.module.css";

type Summary = {
  profile: InternProfile;
  tasks: Assignment[];
  metrics: InternMetrics;
};
type Shift = {
  id: string;
  date: string;
  checkInAt: string;
  checkOutAt: string | null;
};
type Report = {
  id: string;
  date: string;
  summary: string;
  workPerformed: string;
  status: string;
  tasksCompleted?: string;
  challenges?: string;
  nextSteps?: string;
  hoursWorked?: number;
};

const NAV_ITEMS: Array<[string, string]> = [
  ["dashboard", "Dashboard"],
  ["portfolio", "Portfolio"],
  ["tasks", "Tasks"],
  ["online-presence", "Online Presence"],
  ["project-documents", "Project Documents"],
  ["badges", "Badges"],
  ["launchpad", "My Projects"],
  ["gold", "Gold / Referrals"],
  ["certificate", "Certificates"],
  ["offer-letter", "Offer Letter"],
  ["attendance", "Attendance"],
  ["work-reports", "Work reports"],
  ["profile", "Profile"],
];

const PAGE_TITLES: Record<string, string> = Object.fromEntries(NAV_ITEMS);

const time = (s: string) =>
  new Date(s).toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  });

const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

export function InternWorkspace({
  section,
  taskId,
}: {
  section: string;
  taskId?: string;
}) {
  const [summary, setSummary] = useState<Summary>();
  const [detail, setDetail] = useState<Assignment>();
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [presence, setPresence] = useState<OnlinePresenceResponse>();
  const [projectDocuments, setProjectDocuments] = useState<Array<{id:string; title:string}>>([]);
  const [portfolio, setPortfolio] = useState<PortfolioData>();
  const [launchpad, setLaunchpad] = useState<{
    items: LaunchpadProject[];
    publishableTasks: Array<{ id: string; title: string; liveUrl: string }>;
  }>();
  const [referrals, setReferrals] = useState<ReferralData>();
  const [documents, setDocuments] = useState<DocumentsData>();
  const [feeProfile, setFeeProfile] = useState<InternProfile>();
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const [profileLocked, setProfileLocked] = useState(false);
  const [feeLocked, setFeeLocked] = useState(false);
  const [feeModalOpen, setFeeModalOpen] = useState(false);
  const [lockedTargetLabel, setLockedTargetLabel] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);
  const [filter, setFilter] = useState("ALL");
  const [menuOpen, setMenuOpen] = useState(false);

  const requestVersion = useRef(0);
  const refresh = useCallback(async () => {
    const version = ++requestVersion.current;
    try {
      const [
        result,
        attendance,
        history,
        selected,
        presenceData,
        projectFiles,
        portfolioData,
        launchpadData,
        referralData,
        documentsData,
      ] = await Promise.all([
        internApi<Summary>("intern/dashboard"),
        section === "attendance"
          ? internApi<Shift[]>("intern/attendance?offset=" + offset)
          : undefined,
        section === "work-reports"
          ? internApi<Report[]>("intern/work-reports?offset=" + offset)
          : undefined,
        taskId
          ? internApi<Assignment>("intern/tasks/" + encodeURIComponent(taskId)).catch(error => { if (error instanceof InternApiError && error.code === "TASK_LOCKED") return undefined; throw error; })
          : undefined,
        section === "online-presence"
          ? internApi<OnlinePresenceResponse>("intern/online-presence")
          : undefined,
        section === "project-documents"
          ? internApi<typeof projectDocuments>("intern/project-documents")
          : undefined,
        section === "portfolio"
          ? internApi<PortfolioData>("intern/portfolio")
          : undefined,
        section === "launchpad"
          ? internApi<typeof launchpad>("intern/launchpad")
          : undefined,
        section === "gold"
          ? internApi<ReferralData>("intern/referrals")
          : undefined,
        section === "certificate" || section === "offer-letter"
          ? internApi<DocumentsData>("intern/documents")
          : undefined,
      ]);
      if (version !== requestVersion.current) return;
      setSummary(result);
      setFeeModalOpen(false);
      setDetail(selected);
      if (attendance) setShifts(attendance);
      if (history) setReports(history);
      if (presenceData) setPresence(presenceData);
      if (projectFiles) setProjectDocuments(projectFiles);
      if (portfolioData) setPortfolio(portfolioData);
      if (launchpadData) setLaunchpad(launchpadData);
      if (referralData) setReferrals(referralData);
      if (documentsData) setDocuments(documentsData);
      setProfileLocked(false);
      setFeeLocked(false);
      setFeeProfile(undefined);
      setFailed(false);
    } catch (err) {
      if (version !== requestVersion.current) return;
      const msg = err instanceof Error ? err.message : "";
      const errCode = err instanceof InternApiError ? err.code : undefined;
      if (
        errCode === "PASSWORD_CHANGE_REQUIRED" ||
        (err instanceof InternApiError && err.onboardingState === "S0_PROVISIONED")
      ) {
        window.location.assign("/auth/change-password");
        return;
      }
      if (errCode === "PROFILE_INCOMPLETE" || /onboarding profile/i.test(msg)) {
        setSummary(undefined);
        setFeeProfile(undefined);
        setFeeModalOpen(false);
        setProfileLocked(true);
        setFeeLocked(false);
        setFailed(false);
        return;
      }
      if (
        errCode === "FEE_PAYMENT_REQUIRED" ||
        (err instanceof InternApiError && err.onboardingState === "S2_FEE_LOCKED") ||
        /onboarding system fee|fee payment required/i.test(msg)
      ) {
        setSummary(undefined);
        setFeeLocked(true);
        setProfileLocked(false);
        const lockedProfile = await internApi<InternProfile>("intern/profile");
        if (version !== requestVersion.current) return;
        setFeeProfile(lockedProfile);
        setFailed(false);
        return;
      }
      throw err;
    }
  }, [section, offset, taskId]);

  useEffect(() => {
    refresh().catch((e) => {
      setFailed(true);
      setNotice(e.message);
    });
    return () => { requestVersion.current++; };
  }, [refresh]);

  // Webhooks settle on the API. Visible locked tabs recheck that authoritative state.
  useEffect(() => {
    if (!feeLocked) return;
    let active = true;
    let checking = false;
    const check = async () => {
      if (!active || checking || document.visibilityState !== "visible") return;
      checking = true;
      try {
        const state = await internApi<InternOnboardingFeeStatus>("intern/onboarding-fee/status");
        if (active && state.onboardingState === "S3_ACTIVE_UNLOCKED") await refresh();
      } catch { /* Keep the lock and retry on the next foreground check. */ }
      finally { checking = false; }
    };
    const timer = window.setInterval(check, 15000);
    void check();
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [feeLocked, refresh]);

  async function act(
    path: string,
    data: object,
    message: string,
    method = "POST",
  ) {
    setBusy(true);
    setNotice("");
    try {
      await internApi(path, data, method);
      await refresh();
      setNotice(message);
    } catch (e) {
      const text = e instanceof Error ? e.message : "Please try again";
      setNotice(text);
      if (text === "Your internship is completed") setClosed(true);
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    try {
      await internApi("auth/logout", {});
      location.assign("/login?loggedOut=1");
    } catch (e) {
      setNotice((e as Error).message);
    }
  }

  const profile = summary?.profile || feeProfile;
  const tasks = summary?.tasks || [];
  const metrics = summary?.metrics;
  const readonly = closed || profile?.user.status === "COMPLETED";
  const done = tasks.filter((t) => t.state === "VERIFIED").length;
  const completionPct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const daysRemaining = profile
    ? Math.max(
        0,
        Math.round(
          (Date.parse(profile.endsAt) - Date.parse(today())) / 86400000,
        ),
      )
    : 0;
  const next = tasks.find((t) => t.state !== "VERIFIED" && t.state !== "LOCKED");
  const task = detail ?? tasks.find(row => row.id === taskId && row.state === "LOCKED");
  const currentShift = shifts.find((s) => s.date.slice(0, 10) === today());

  function submitForm(
    event: FormEvent<HTMLFormElement>,
    path: string,
    message: string,
    method = "POST",
  ) {
    event.preventDefault();
    const values: Record<string, string | number> = {};
    new FormData(event.currentTarget).forEach((val, key) => {
      if (val || ["bio", "headline", "notes"].includes(key))
        values[key] = key === "hoursWorked" ? Number(val) : String(val);
    });
    void act(path, values, message, method);
  }

  const taskRowList = (rows: Assignment[]) =>
    rows.map((t) => t.state === "LOCKED" ? (
      <div key={t.id} className={styles.row}><span><small>Task {t.position}</small><strong>{t.title}</strong></span><span className={styles.badgePill}><Lock size={14} aria-hidden="true" /> Locked</span></div>
    ) : (
      <Link className={styles.row} key={t.id} href={"/intern/tasks/" + t.id}>
        <span>
          <small>Task {t.position}</small>
          <strong>{t.title}</strong>
          {t.dueDate && <small>Due {dayLabel(t.dueDate)}</small>}
        </span>
        <span className={styles.badgePill}>{statusLabel(t.state)}</span>
      </Link>
    ));

  const filterCounts: Record<string, number> = {
    ALL: tasks.length,
    AVAILABLE: tasks.filter((t) => t.state === "AVAILABLE").length,
    IN_PROGRESS: tasks.filter((t) => t.state === "IN_PROGRESS").length,
    SUBMITTED: tasks.filter((t) => t.state === "SUBMITTED").length,
    CHANGES_REQUESTED: tasks.filter((t) => t.state === "CHANGES_REQUESTED").length,
    VERIFIED: tasks.filter((t) => t.state === "VERIFIED").length,
    LOCKED: tasks.filter((t) => t.state === "LOCKED").length,
  };

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div>
          <strong className={styles.brandTitle}>Axivon Technologies</strong>
          <p className={styles.brandSub}>Intern Hub</p>
          <nav aria-label="Intern navigation">
            {NAV_ITEMS.map(([key, label]) => {
              const isLockedNav = (profileLocked || feeLocked) && key !== "profile";
              return (
                <Link
                  key={key}
                  aria-current={section === key ? "page" : undefined}
                  className={isLockedNav ? styles.navItemLink : undefined}
                  href={profileLocked && isLockedNav ? "/intern/profile" : "/intern/" + key}
                  onClick={(e) => {
                    if (feeLocked && isLockedNav) {
                      e.preventDefault();
                      setLockedTargetLabel(label);
                      setFeeModalOpen(true);
                    }
                  }}
                >
                  <span>{label}</span>
                  {isLockedNav && (
                    <span className={styles.navLockTag}>
                      <Lock size={11} aria-hidden="true" />
                      {profileLocked ? "Profile required" : "Locked"}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {profile && (
          <div className={styles.sidebarCard}>
            <span className={styles.sidebarCardTitle}>Track Summary</span>
            <strong>{profile.track}</strong>
            <progress aria-label="Track completion" value={completionPct} max={100} />
            <div className={styles.sidebarMetaRow}>
              <span>{completionPct}% done</span>
              <span>{daysRemaining}d left</span>
            </div>
            <div className={styles.sidebarMetaRow}>
              <span>Points</span>
              <strong>{metrics?.totalPoints ?? 0} pts</strong>
            </div>
          </div>
        )}
      </aside>

      <div className={styles.mainCol}>
        <header className={styles.topBar}>
          <span className={styles.topBarTitle}>
            {taskId ? "Task Details" : PAGE_TITLES[section] || "Intern Portal"}
          </span>
          <div className={styles.topBarActions}>
            {next && !readonly && (
              <Link href={`/intern/tasks/${next.id}`} className={styles.badgePill}>
                Next: Task {next.position}
              </Link>
            )}
            <button
              type="button"
              className={styles.userMenuBtn}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {profile?.user.name || "Account"} ▾
            </button>
            {menuOpen && (
              <div className={styles.userMenuDropdown} role="menu">
                <Link
                  href="/intern/profile"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                >
                  Profile & Points History
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    void handleLogout();
                  }}
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        <article>
          <h1 id="intern-workspace-title" tabIndex={-1}>
            {taskId ? "Task details" : PAGE_TITLES[section] || "Intern Portal"}
          </h1>

          {readonly && (
            <div className={styles.banner} role="status">
              <strong>Your internship is completed</strong>
              <p>
                Your records, portfolio, and documents remain available here in
                read-only mode.
              </p>
            </div>
          )}

          {(profileLocked || feeLocked || summary) && <InternOnboardingSteps current={profileLocked ? 2 : feeLocked ? 3 : 4} />}
          {summary?.profile && !feeLocked && !profileLocked && (
            <InternSettlementCard key={summary.profile.userId} profile={summary.profile} firstTaskId={tasks.find(t => t.position === 1)?.id} />
          )}

          {notice && (
            <p className={styles.alertCard} role="status">
              {notice}
            </p>
          )}

          {failed && (
            <button
              type="button"
              onClick={() => refresh().catch((e) => setNotice(e.message))}
            >
              Retry
            </button>
          )}

          {!profile && !failed && !profileLocked && <p>Loading your workspace…</p>}

          {profileLocked && (
            <div style={{ display: "grid", gap: "16px" }}>
              <RequiredProfileOnboardingCard
                roleHint="INTERN"
                onCompleted={() => {
                  setProfileLocked(false);
                  void refresh().catch(() => {});
                }}
              />
            </div>
          )}

          {profile && (
            <>
              {feeLocked && section !== "profile" && (
                <>
                  <div className={styles.lockStage}>
                    <div className={styles.lockStageBody}>
                      <span className={`${styles.badgePill} ${styles.badgePillAccent}`}>
                        Locked · Onboarding Fee Required (₹499)
                      </span>
                      <strong>
                        {PAGE_TITLES[section] || "Workspace"} is locked pending
                        onboarding verification
                      </strong>
                      <p>
                        ₹499 is a small maintenance &amp; onboarding system fee so
                        genuinely interested students complete onboarding and start work.
                        Complete payment to unlock your tasks, dashboard, certificates,
                        and date-stamped Offer Letter.
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.accentBtn}
                      onClick={() => {
                        setLockedTargetLabel(PAGE_TITLES[section] || "Workspace");
                        setFeeModalOpen(true);
                      }}
                    >
                      Pay ₹499 &amp; Unlock
                    </button>
                  </div>

                  <div className={styles.lockedSurfaceWrap}>
                    <div className={styles.lockedContentBlur} aria-hidden="true">
                      <section>
                        <h2>{PAGE_TITLES[section] || "Intern Workspace"}</h2>
                        <p>
                          Complete your ₹499 onboarding system fee verification to view{" "}
                          {(PAGE_TITLES[section] || "workspace").toLowerCase()}, download your
                          official Offer Letter PDF, and access track milestones.
                        </p>
                      </section>
                      <div className={styles.statsGrid}>
                        <div className={styles.statCard}>
                          <small>Dashboard</small>
                          <div className={styles.statValue}>Locked</div>
                        </div>
                        <div className={styles.statCard}>
                          <small>Tasks</small>
                          <div className={styles.statValue}>Locked</div>
                        </div>
                        <div className={styles.statCard}>
                          <small>Certificates</small>
                          <div className={styles.statValue}>Locked</div>
                        </div>
                        <div className={styles.statCard}>
                          <small>Offer Letter</small>
                          <div className={styles.statValue}>Locked</div>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={styles.lockedOverlayCenter}
                      aria-haspopup="dialog"
                      onClick={() => {
                        setLockedTargetLabel(PAGE_TITLES[section] || "Workspace");
                        setFeeModalOpen(true);
                      }}
                    >
                      <span className={styles.lockedOverlayPill}>
                        <Lock size={14} aria-hidden="true" />
                        Locked · Click to pay ₹499 &amp; unlock
                      </span>
                    </button>
                  </div>
                </>
              )}

              {!feeLocked && (
                <>
                  {section === "dashboard" && (
                <>
                  <section>
                    <small>
                      {profile.track} · {dayLabel(profile.startsAt)} –{" "}
                      {dayLabel(profile.endsAt)} · {daysRemaining} days remaining
                    </small>
                    <h2>Welcome, {profile.user.name}</h2>
                    <progress
                      aria-label="Overall completion"
                      value={done}
                      max={tasks.length || 1}
                    />
                    <p>
                      {completionPct}% complete ({done} of {tasks.length} tasks
                      verified)
                    </p>
                  </section>

                  {next && (
                    <div className={styles.alertCard}>
                      <small>Next Step / Blocker</small>
                      <h2>
                        Task {next.position}: {next.title}
                      </h2>
                      <p>
                        {next.state === "SUBMITTED" && !next.template
                          ? "Your work is currently awaiting reviewer verification."
                          : !next.template && next.position === 3 &&
                              next.proofStatus !== "VERIFIED"
                            ? "Pre-submit gate: Complete and verify your community/online presence proof before GitHub submission unlocks."
                            : next.state === "CHANGES_REQUESTED"
                              ? `Changes requested: ${next.attempts[0]?.feedback || "Review feedback and resubmit."}`
                              : next.brief}
                      </p>
                      <div className={styles.inlineLinks}>
                        <Link
                          href={`/intern/tasks/${next.id}`}
                          className={styles.linkBtn}
                        >
                          Open Task {next.position}
                        </Link>
                        {!next.template && next.position === 3 &&
                          next.proofStatus !== "VERIFIED" && (
                            <Link href="/intern/online-presence">
                              Open Online Presence
                            </Link>
                          )}
                      </div>
                    </div>
                  )}

                  <div className={styles.statsGrid}>
                    <div className={styles.statCard}>
                      <small>Total Points</small>
                      <div className={styles.statValue}>
                        {metrics?.totalPoints ?? 0}
                      </div>
                    </div>
                    <div className={styles.statCard}>
                      <small>Tasks Done</small>
                      <div className={styles.statValue}>
                        {done}/{tasks.length}
                      </div>
                    </div>
                    <div className={styles.statCard}>
                      <small>Current Streak</small>
                      <div className={styles.statValue}>
                        {metrics?.currentStreak ?? 0}d
                      </div>
                    </div>
                    <div className={styles.statCard}>
                      <small>Badges Earned</small>
                      <div className={styles.statValue}>
                        {metrics?.earnedBadgesCount ?? 0}/
                        {metrics?.badges.length ?? 0}
                      </div>
                    </div>
                  </div>

                  <section>
                    <div className={styles.row}>
                      <h2>Badges Preview</h2>
                      <Link href="/intern/badges">View all</Link>
                    </div>
                    <div className={styles.inlineLinks}>
                      {(metrics?.badges || []).slice(0, 5).map((b) => (
                        <span
                          key={b.id}
                          className={`${styles.badgePill} ${b.earned ? styles.badgePillAccent : ""}`}
                        >
                          {b.earned ? "★ " : ""}
                          {b.title}
                        </span>
                      ))}
                    </div>
                  </section>

                  <section>
                    <div className={styles.row}>
                      <h2>Current Tasks</h2>
                      <Link href="/intern/tasks">View all</Link>
                    </div>
                    {!tasks.length && <p>No tasks assigned yet.</p>}
                    {taskRowList(tasks.slice(0, 5))}
                  </section>
                </>
              )}

              {section === "portfolio" && (
                <InternPortfolioSection
                  data={portfolio}
                  readonly={readonly}
                  busy={busy}
                  onSave={(payload, msg) =>
                    act("intern/portfolio", payload, msg, "PATCH")
                  }
                />
              )}

              {section === "tasks" && !taskId && (
                <section>
                  <small>
                    {done} of {tasks.length} verified ({completionPct}%)
                  </small>
                  <progress aria-label="Track completion" value={completionPct} max={100} />
                  <div className={styles.tabs}>
                    {[
                      ["ALL", "All"],
                      ["AVAILABLE", "Unlocked"],
                      ["IN_PROGRESS", "In Progress"],
                      ["SUBMITTED", "Submitted"],
                      ["CHANGES_REQUESTED", "Changes Requested"],
                      ["VERIFIED", "Done"],
                      ["LOCKED", "Locked"],
                    ].map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        className={
                          filter === key ? styles.tabBtnActive : styles.tabBtn
                        }
                        onClick={() => setFilter(key)}
                      >
                        {label} ({filterCounts[key] ?? 0})
                      </button>
                    ))}
                  </div>
                  {taskRowList(
                    tasks.filter((t) => filter === "ALL" || t.state === filter),
                  )}
                  {!tasks.some((t) => filter === "ALL" || t.state === filter) && (
                    <p>No tasks in this view.</p>
                  )}
                </section>
              )}

              {section === "tasks" && taskId && (
                <>
                  <Link href="/intern/tasks">← All tasks</Link>
                  {!task ? (
                    <p>Task unavailable.</p>
                  ) : (
                    <>
                      <section>
                        <small>
                          Task {task.position} · {statusLabel(task.state)} · +100
                          pts
                        </small>
                        <h2>{task.title}</h2>
                        <p className={styles.brief}>{task.brief}</p>
                        {task.template && <><p>Submit the path <code>{task.template.taskId}</code> in your <code>{task.template.requiredRepoName}</code> GitHub repository.</p>{task.template.expectedOutput && <p>Expected output: {task.template.expectedOutput}</p>}</>}
                        {task.dueDate && <p>Due {dayLabel(task.dueDate)}</p>}
                        {!readonly && task.state === "AVAILABLE" && (
                          <button
                            type="button"
                            disabled={busy}
                            style={{ marginTop: 10 }}
                            onClick={() =>
                              void act(
                                `intern/tasks/${task.id}/start`,
                                {},
                                "Task marked In Progress.",
                              )
                            }
                          >
                            Start task
                          </button>
                        )}
                      </section>

                      {task.state === "LOCKED" ? (
                        <section>
                          <strong>Sequential Lock Active</strong>
                          <p>
                            Verify Task {task.position - 1} to unlock this
                            assignment.
                          </p>
                        </section>
                      ) : (
                        <>
                          {!task.template && task.position === 3 && (
                            <section>
                              <h2>Pre-Submit Online Presence Gate</h2>
                              <p>
                                Status: <strong>{statusLabel(task.proofStatus)}</strong>{" "}
                                · Complete and verify your community/marketing
                                proof before GitHub repository submission opens.
                              </p>
                              {!readonly &&
                                ["REQUIRED", "CHANGES_REQUESTED"].includes(
                                  task.proofStatus,
                                ) && (
                                  <form
                                    onSubmit={(e) =>
                                      submitForm(
                                        e,
                                        "intern/tasks/" + task.id + "/proof",
                                        "Community proof submitted for review.",
                                      )
                                    }
                                  >
                                    <label>
                                      Presence / Marketing Activity
                                      <select name="channel">
                                        <option value="LINKEDIN">
                                          LinkedIn post tagging Axivon
                                        </option>
                                        <option value="BLOG_POST">
                                          Technical blog post
                                        </option>
                                        <option value="BACKLINK">
                                          External backlink / article
                                        </option>
                                        <option value="MAPS_AUDIT">
                                          Google Maps listing accuracy audit
                                        </option>
                                        <option value="OUTREACH">
                                          Directory review / consent-based outreach
                                        </option>
                                      </select>
                                    </label>
                                    <label>
                                      Evidence link (optional HTTPS)
                                      <input name="url" type="url" />
                                    </label>
                                    <label>
                                      Private notes
                                      <textarea
                                        name="notes"
                                        maxLength={2000}
                                        placeholder="Without a link, describe your activity in at least 20 characters."
                                      />
                                    </label>
                                    <button disabled={busy}>
                                      Submit presence proof
                                    </button>
                                  </form>
                                )}
                            </section>
                          )}

                          {!readonly &&
                            [
                              "AVAILABLE",
                              "IN_PROGRESS",
                              "CHANGES_REQUESTED",
                            ].concat(task.template ? ["SUBMITTED"] : []).includes(task.state) &&
                            (task.template || task.position !== 3 ||
                              task.proofStatus === "VERIFIED") && (
                              <section>
                                <h2>Submit your work</h2>
                                <form
                                  onSubmit={(e) =>
                                    submitForm(
                                      e,
                                      "intern/tasks/" +
                                        task.id +
                                        "/submissions",
                                      task.template ? "GitHub verified your task. Your progress is up to date." : "Work submitted for review.",
                                    )
                                  }
                                >
                                  <label>
                                    {task.template ? "GitHub task URL" : task.position === 3
                                      ? "GitHub repository URL"
                                      : "GitHub / Work URL"}
                                    <input type="url" name="url" required />
                                  </label>
                                  {!task.template && <><label>
                                    Live URL (optional)
                                    <input type="url" name="liveUrl" />
                                  </label>
                                  <label>
                                    Documentation URL (optional)
                                    <input type="url" name="documentUrl" />
                                  </label>
                                  <label>
                                    Submission notes
                                    <textarea name="notes" maxLength={2000} />
                                  </label>
                                  </>}
                                  <button disabled={busy}>
                                    {task.template ? "Verify on GitHub" : "Submit for review"}
                                  </button>
                                </form>
                              </section>
                            )}
                        </>
                      )}

                      <section>
                        <h2>Submission history</h2>
                        {!task.attempts.length && <p>No submissions yet.</p>}
                        {task.attempts.map((a) => (
                          <div key={a.id} className={styles.entry}>
                            <strong>
                              {a.kind === "PROOF"
                                ? "Presence proof"
                                : "Technical work"}{" "}
                              · {statusLabel(a.status)}
                            </strong>
                            <small>{dayLabel(a.submittedAt)}</small>
                            <div className={styles.inlineLinks}>
                              {a.url && (
                                <a href={a.url} rel="noreferrer" target="_blank">
                                  Primary Evidence
                                </a>
                              )}
                              {a.liveUrl && (
                                <a
                                  href={a.liveUrl}
                                  rel="noreferrer"
                                  target="_blank"
                                >
                                  Live URL
                                </a>
                              )}
                              {a.documentUrl && (
                                <a
                                  href={a.documentUrl}
                                  rel="noreferrer"
                                  target="_blank"
                                >
                                  Doc URL
                                </a>
                              )}
                            </div>
                            <p>{a.notes}</p>
                            {a.feedback && (
                              <p>Reviewer feedback · {a.feedback}</p>
                            )}
                          </div>
                        ))}
                      </section>
                    </>
                  )}
                </>
              )}

              {section === "online-presence" && (
                <OnlinePresenceSection
                  data={presence}
                  readonly={readonly}
                  busy={busy}
                  onSubmitMilestone={(payload) =>
                    act(
                      "intern/online-presence/milestones",
                      payload,
                      "Milestone proof submitted for review.",
                    )
                  }
                />
              )}

              {section === "project-documents" && <section>
                <h2>Project Documents</h2>
                {projectDocuments.length === 0 && <p>Your project documents will appear here when assigned.</p>}
                {projectDocuments.map(doc => <a className={styles.row} key={doc.id} href={getClientApiUrl("/api/v1/intern/project-documents/"+encodeURIComponent(doc.id))}>{doc.title} · Download PDF</a>)}
              </section>}

              {section === "badges" && (
                <BadgesSection
                  data={
                    metrics
                      ? {
                          earnedCount: metrics.earnedBadgesCount,
                          totalCount: metrics.badges.length,
                          badges: metrics.badges,
                        }
                      : undefined
                  }
                />
              )}

              {section === "launchpad" && (
                <LaunchpadSection
                  data={launchpad}
                  readonly={readonly}
                  busy={busy}
                  onPublish={(payload) =>
                    act(
                      "intern/launchpad",
                      payload,
                      "Project saved.",
                    )
                  }
                />
              )}

              {section === "gold" && (
                <GoldReferralsSection
                  data={referrals}
                  readonly={readonly}
                  busy={busy}
                  onSubmitReferral={(payload) =>
                    act(
                      "intern/referrals",
                      payload,
                      "Referral submitted to Axivon team.",
                    )
                  }
                />
              )}

              {(section === "certificate" || section === "offer-letter") && (
                <CertificateDocumentsSection data={documents} />
              )}

              {section === "attendance" && (
                <section>
                  <h2>Attendance history</h2>
                  {!readonly && offset === 0 && !currentShift?.checkOutAt && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        act(
                          "intern/attendance",
                          { action: currentShift ? "check-out" : "check-in" },
                          "Attendance recorded.",
                        )
                      }
                    >
                      {currentShift ? "Check out" : "Check in"}
                    </button>
                  )}
                  {!shifts.length && <p>No attendance records here.</p>}
                  {shifts.map((s) => (
                    <div key={s.id} className={styles.row}>
                      <strong>{dayLabel(s.date)}</strong>
                      <span>
                        {time(s.checkInAt)} –{" "}
                        {s.checkOutAt ? time(s.checkOutAt) : "Open shift"}
                      </span>
                    </div>
                  ))}
                </section>
              )}

              {section === "work-reports" && (
                <>
                  {!readonly && (
                    <section>
                      <h2>Daily report</h2>
                      <form
                        onSubmit={(e) =>
                          submitForm(
                            e,
                            "intern/work-reports",
                            "Daily report recorded.",
                          )
                        }
                      >
                        <label>
                          Date
                          <input
                            type="date"
                            name="date"
                            required
                            defaultValue={today()}
                            max={today()}
                            min={profile.startsAt.slice(0, 10)}
                          />
                        </label>
                        {Object.entries({
                          summary: "Summary",
                          workPerformed: "Work performed",
                          tasksCompleted: "Tasks completed",
                          challenges: "Challenges",
                          nextSteps: "Next steps",
                        }).map(([key, label]) => (
                          <label key={key}>
                            {label}
                            <textarea
                              name={key}
                              required={["summary", "workPerformed"].includes(
                                key,
                              )}
                              maxLength={3000}
                            />
                          </label>
                        ))}
                        <label>
                          Hours worked
                          <input
                            type="number"
                            name="hoursWorked"
                            min="0"
                            max="24"
                            step="0.1"
                          />
                        </label>
                        <button disabled={busy}>Submit report</button>
                      </form>
                    </section>
                  )}
                  <section>
                    <h2>Past reports</h2>
                    {!reports.length && <p>No reports here.</p>}
                    {reports.map((r) => (
                      <details key={r.id}>
                        <summary>
                          {dayLabel(r.date)} · {r.summary}
                        </summary>
                        <p>{r.workPerformed}</p>
                        <p>
                          {[r.tasksCompleted, r.challenges, r.nextSteps]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                        <small>
                          {r.status}{" "}
                          {r.hoursWorked != null &&
                            " · " + r.hoursWorked + " hours"}
                        </small>
                      </details>
                    ))}
                  </section>
                </>
              )}

              {["attendance", "work-reports"].includes(section) && (
                <div className={styles.inlineLinks}>
                  {offset > 0 && (
                    <button
                      type="button"
                      onClick={() => setOffset(offset - 60)}
                    >
                      Newer records
                    </button>
                  )}
                  {Math.max(shifts.length, reports.length) === 60 && (
                    <button
                      type="button"
                      onClick={() => setOffset(offset + 60)}
                    >
                      Older records
                    </button>
                  )}
                </div>
              )}
                </>
              )}

              {section === "profile" && (
                <>
                  {feeLocked ? (
                    <div className={styles.lockStage} style={{ marginBottom: "16px" }}>
                      <div className={styles.lockStageBody}>
                        <span className={`${styles.badgePill} ${styles.badgePillAccent}`}>
                          Action Required · Onboarding Fee Pending (₹499)
                        </span>
                        <strong>Profile unlocked · Workspace locked until fee settlement</strong>
                        <p>
                          ₹499 is a small maintenance &amp; onboarding system fee so genuinely
                          interested students complete onboarding and start work. Pay once to
                          unlock tasks, certificates, and your date-stamped Offer Letter.
                        </p>
                      </div>
                      <button
                        type="button"
                        className={styles.accentBtn}
                        onClick={() => {
                          setLockedTargetLabel("Intern Workspace");
                          setFeeModalOpen(true);
                        }}
                      >
                        Pay ₹499 &amp; Unlock
                      </button>
                    </div>
                  ) : null}

                  <RequiredProfileOnboardingCard
                    roleHint="INTERN"
                    unlockRedirectOnComplete={false}
                    onCompleted={() => {
                      void refresh().catch(() => {});
                    }}
                  />
                  <section>
                    <div className={styles.row}>
                      <div>
                        <h2>{profile.user.name}</h2>
                        <p>{profile.user.email}</p>
                        <p>
                          {profile.track} · {dayLabel(profile.startsAt)} –{" "}
                          {dayLabel(profile.endsAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        className={styles.secondaryBtn}
                        onClick={() => void handleLogout()}
                      >
                        Sign out
                      </button>
                    </div>

                    <div className={styles.statsGrid}>
                      <div className={styles.statCard}>
                        <small>Points</small>
                        <div className={styles.statValue}>
                          {metrics?.totalPoints ?? 0}
                        </div>
                      </div>
                      <div className={styles.statCard}>
                        <small>Current / Best Streak</small>
                        <div className={styles.statValue}>
                          {metrics?.currentStreak ?? 0}d /{" "}
                          {metrics?.bestStreak ?? 0}d
                        </div>
                      </div>
                      <div className={styles.statCard}>
                        <small>Badges</small>
                        <div className={styles.statValue}>
                          {metrics?.earnedBadgesCount ?? 0}
                        </div>
                      </div>
                    </div>

                    {readonly ? (
                      <>
                        <strong>{profile.headline}</strong>
                        <p>{profile.bio}</p>
                      </>
                    ) : (
                      <form
                        onSubmit={(e) =>
                          submitForm(
                            e,
                            "intern/profile",
                            "Profile saved.",
                            "PATCH",
                          )
                        }
                      >
                        <label>
                          Headline
                          <input
                            name="headline"
                            maxLength={160}
                            defaultValue={profile.headline}
                          />
                        </label>
                        <label>
                          About you
                          <textarea
                            name="bio"
                            maxLength={1200}
                            defaultValue={profile.bio}
                          />
                        </label>
                        <button disabled={busy}>Save profile</button>
                      </form>
                    )}
                  </section>

                  <section>
                    <h2>Points History</h2>
                    {!(metrics?.pointsHistory.length ?? 0) && (
                      <p>No points earned yet. Complete tasks or presence proofs to earn points.</p>
                    )}
                    {(metrics?.pointsHistory || []).map((entry) => (
                      <div key={entry.id} className={styles.row}>
                        <div>
                          <small>
                            {entry.source} · {dayLabel(entry.date)}
                          </small>
                          <strong>{entry.title}</strong>
                        </div>
                        <span className={`${styles.badgePill} ${styles.badgePillAccent}`}>
                          +{entry.delta} pts
                        </span>
                      </div>
                    ))}
                  </section>
                </>
              )}
            </>
          )}
        </article>
      </div>

      <InternFeeLockModal
        open={feeModalOpen}
        lockedSectionLabel={lockedTargetLabel}
        onClose={() => setFeeModalOpen(false)}
        onUnlocked={async () => {
          await refresh();
        }}
      />
    </div>
  );
}
