"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  dayLabel,
  type PortfolioAddition,
  type PortfolioData,
} from "@/lib/intern-api";
import styles from "./workspace.module.css";

const SECTION_LABELS: Array<{ key: string; label: string }> = [
  { key: "internship", label: "Axivon Internship Track & Dates" },
  { key: "featuredProject", label: "Featured Project Highlight" },
  { key: "internshipWork", label: "Verified Internship Work" },
  { key: "writing", label: "Writing & Community Posts" },
  { key: "badges", label: "Earned Badges" },
  { key: "skills", label: "Technical Skills" },
  { key: "education", label: "Additional Education" },
  { key: "ownProjects", label: "Own Projects (Self-reported)" },
  { key: "otherExperience", label: "Other Experience (Self-reported)" },
  { key: "certifications", label: "Certifications" },
  { key: "achievements", label: "Achievements" },
];

const ADDITION_CATEGORIES: Array<{
  value: PortfolioAddition["category"];
  label: string;
}> = [
  { value: "OWN_PROJECT", label: "Own Project" },
  { value: "OTHER_EXPERIENCE", label: "Other Experience" },
  { value: "EDUCATION", label: "Additional Education" },
  { value: "CERTIFICATION", label: "Certification" },
  { value: "ACHIEVEMENT", label: "Achievement" },
];

export function InternPortfolioSection({
  data,
  readonly,
  busy,
  onSave,
}: {
  data: PortfolioData | undefined;
  readonly: boolean;
  busy: boolean;
  onSave: (payload: object, message: string) => Promise<void>;
}) {
  const [tab, setTab] = useState<
    "overview" | "about" | "additions" | "visibility"
  >("overview");
  const [previewMode, setPreviewMode] = useState<"owner" | "recruiter">(
    "owner",
  );
  const [copied, setCopied] = useState(false);
  const [headline, setHeadline] = useState(data?.profile.headline || "");
  const [bio, setBio] = useState(data?.profile.bio || "");
  const [photo, setPhoto] = useState(data?.portfolio.photo || "");

  if (!data) {
    return (
      <section>
        <p>Loading portfolio builder…</p>
      </section>
    );
  }

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/portfolio/intern/${data.portfolio.slug}`
      : `/portfolio/intern/${data.portfolio.slug}`;
  const hiddenSet = new Set(data.portfolio.hidden);

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return;
    }
    if (file.size > 5 * 1024 * 1024) return;
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      const maxDim = 400;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setPhoto(canvas.toDataURL("image/webp", 0.85));
      }
      URL.revokeObjectURL(objectUrl);
    };
    img.src = objectUrl;
  }

  function handleAddEntry(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const nextItem: PortfolioAddition = {
      id: crypto.randomUUID(),
      category: String(fd.get("category")) as PortfolioAddition["category"],
      title: String(fd.get("title") || "").trim(),
      subtitle: String(fd.get("subtitle") || "").trim(),
      url: String(fd.get("url") || "").trim(),
      date: String(fd.get("date") || "").trim(),
      description: String(fd.get("description") || "").trim(),
      visible: true,
    };
    void onSave(
      { additions: [...data!.portfolio.additions, nextItem] },
      "Addition saved to portfolio.",
    ).then(() => form.reset());
  }

  function toggleHidden(key: string) {
    const next = hiddenSet.has(key)
      ? data!.portfolio.hidden.filter((k) => k !== key)
      : [...data!.portfolio.hidden, key];
    void onSave({ hidden: next }, "Visibility preferences updated.");
  }

  return (
    <>
      <section>
        <div className={styles.row}>
          <div>
            <small>
              {data.portfolio.published ? "Published Live" : "Private Draft"} ·{" "}
              {data.completeness}% complete
            </small>
            <h2>Portfolio Builder & Shareable View</h2>
          </div>
          <div className={styles.inlineLinks}>
            <button
              type="button"
              className={
                previewMode === "owner" ? styles.tabBtnActive : styles.tabBtn
              }
              onClick={() => setPreviewMode("owner")}
            >
              Your view
            </button>
            <button
              type="button"
              className={
                previewMode === "recruiter"
                  ? styles.tabBtnActive
                  : styles.tabBtn
              }
              onClick={() => setPreviewMode("recruiter")}
            >
              Recruiter view
            </button>
            {!readonly && (
              <button
                type="button"
                disabled={busy}
                className={
                  data.portfolio.published ? styles.secondaryBtn : styles.accentBtn
                }
                onClick={() =>
                  void onSave(
                    { published: !data.portfolio.published },
                    data.portfolio.published
                      ? "Portfolio unpublished."
                      : "Portfolio published live!",
                  )
                }
              >
                {data.portfolio.published ? "Unpublish" : "Publish live"}
              </button>
            )}
          </div>
        </div>

        <progress value={data.completeness} max={100} />

        <div className={styles.tabs}>
          {(
            [
              ["overview", "Overview"],
              ["about", "About you"],
              ["additions", "Your additions"],
              ["visibility", "What's shown"],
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

        {tab === "overview" && (
          <div className={styles.gridCards}>
            <div className={styles.miniCard}>
              <h3>Completion Checklist</h3>
              {data.checklist.map((item) => (
                <div key={item.key} className={styles.sidebarMetaRow}>
                  <span>{item.done ? "✓" : "○"} {item.label}</span>
                  <small>{item.done ? "Done" : "Pending"}</small>
                </div>
              ))}
            </div>
            <div className={styles.miniCard}>
              <h3>Shareable Link & QR</h3>
              <p className={styles.metaText}>{shareUrl}</p>
              <div className={styles.inlineLinks}>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => {
                    void navigator.clipboard.writeText(shareUrl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  {copied ? "Copied link" : "Copy link"}
                </button>
                {data.portfolio.published && (
                  <a href={shareUrl} target="_blank" rel="noreferrer">
                    Open public view
                  </a>
                )}
              </div>
              <div style={{ marginTop: 8 }}>
                <QRCodeSVG value={shareUrl} size={112} bgColor="#fffdfa" fgColor="#1c1b19" />
              </div>
              <small>
                Sharing guide: Add this URL to your LinkedIn Featured section,
                resume header, and GitHub profile README.
              </small>
            </div>
          </div>
        )}

        {tab === "about" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void onSave(
                { headline, bio, photo: photo || null },
                "Portfolio profile updated.",
              );
            }}
          >
            <label>
              Profile photo (JPG, PNG, WebP up to 5 MB — resized & metadata stripped)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={readonly || busy}
                onChange={handlePhotoUpload}
              />
            </label>
            <label>
              Or HTTPS photo URL
              <input
                type="url"
                value={photo.startsWith("data:") ? "" : photo}
                disabled={readonly || busy}
                onChange={(e) => setPhoto(e.target.value)}
                placeholder="https://..."
              />
            </label>
            <label>
              Headline ({headline.length}/160)
              <input
                value={headline}
                maxLength={160}
                disabled={readonly || busy}
                onChange={(e) => setHeadline(e.target.value)}
              />
            </label>
            <label>
              About you ({bio.length}/1200)
              <textarea
                value={bio}
                maxLength={1200}
                disabled={readonly || busy}
                onChange={(e) => setBio(e.target.value)}
              />
            </label>
            {!readonly && <button disabled={busy}>Save About You</button>}
          </form>
        )}

        {tab === "additions" && (
          <>
            <p className={styles.metaText}>
              Items added here display a <strong>Self-reported</strong> label.
              Verified internship work remains controlled by Axivon records.
            </p>
            {!readonly && (
              <form onSubmit={handleAddEntry}>
                <label>
                  Category
                  <select name="category" required>
                    {ADDITION_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Title
                  <input name="title" required maxLength={160} />
                </label>
                <label>
                  Organization / Subtitle
                  <input name="subtitle" maxLength={160} />
                </label>
                <label>
                  Link (optional HTTPS)
                  <input name="url" type="url" />
                </label>
                <label>
                  Date / Period
                  <input name="date" maxLength={40} placeholder="e.g. Dec 2026" />
                </label>
                <label>
                  Description
                  <textarea name="description" maxLength={600} />
                </label>
                <button disabled={busy}>Add Self-Reported Entry</button>
              </form>
            )}
            <div style={{ marginTop: 18 }}>
              {data.portfolio.additions.length === 0 && (
                <p>No self-reported additions yet.</p>
              )}
              {data.portfolio.additions.map((item) => (
                <div key={item.id} className={styles.row}>
                  <div>
                    <small>Self-reported · {item.category.replace("_", " ")}</small>
                    <strong>{item.title}</strong>
                    {item.subtitle && <p>{item.subtitle}</p>}
                  </div>
                  {!readonly && (
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      disabled={busy}
                      onClick={() =>
                        void onSave(
                          {
                            additions: data.portfolio.additions.filter(
                              (a) => a.id !== item.id,
                            ),
                          },
                          "Entry removed.",
                        )
                      }
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "visibility" && (
          <div>
            <p className={styles.metaText}>
              Hidden sections are omitted from your public portfolio API and
              recruiter view. Verified records cannot be edited.
            </p>
            {SECTION_LABELS.map((sec) => {
              const isHidden = hiddenSet.has(sec.key);
              return (
                <div key={sec.key} className={styles.toggleRow}>
                  <span>{sec.label}</span>
                  <button
                    type="button"
                    disabled={readonly || busy}
                    className={
                      isHidden ? styles.secondaryBtn : styles.tabBtnActive
                    }
                    onClick={() => toggleHidden(sec.key)}
                  >
                    {isHidden ? "Hidden" : "Visible"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <small className={styles.kicker}>
          Live Preview ({previewMode === "recruiter" ? "Recruiter view" : "Your view"})
        </small>
        <div className={styles.profileHeader} style={{ marginTop: 10 }}>
          {data.portfolio.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={data.portfolio.photo}
              alt={data.profile.user.name}
              className={styles.avatarLg}
            />
          ) : (
            <div className={styles.avatarPlaceholder}>
              {data.profile.user.name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <h2>{data.profile.user.name}</h2>
            <p className={styles.lead}>
              {data.profile.headline || "Add your headline in About you"}
            </p>
            {!hiddenSet.has("internship") && (
              <small>
                {data.profile.track} · {dayLabel(data.profile.startsAt)} –{" "}
                {dayLabel(data.profile.endsAt)}
              </small>
            )}
          </div>
        </div>
        {data.profile.bio && <p className={styles.brief}>{data.profile.bio}</p>}

        {!hiddenSet.has("internshipWork") && data.verifiedWork.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <h3>Verified Internship Work</h3>
            {data.verifiedWork.map((w) => (
              <div key={w.id} className={styles.entry}>
                <small>Task {w.position} · Verified by Axivon</small>
                <strong>{w.title}</strong>
              </div>
            ))}
          </div>
        )}

        {!hiddenSet.has("badges") && data.badges.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <h3>Earned Badges</h3>
            <div className={styles.inlineLinks}>
              {data.badges.map((b) => (
                <span key={b.id} className={styles.badgePill}>
                  {b.title}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
