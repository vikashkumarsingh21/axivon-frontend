"use client";

import { useState } from "react";
import { internApi } from "@/lib/intern-api";
import { getClientApiUrl } from "@/lib/public-api-cache";
import styles from "@/components/intern/workspace.module.css";

const base = "admin/internships/curriculum/";
const columns = [
  "orderIndex",
  "taskId",
  "title",
  "description",
  "requiredRepoName",
  "dueDays",
  "expectedOutput",
] as const;
type Preview = {
  previewId: string;
  rows: Array<Record<(typeof columns)[number], string | number>>;
};

function readFile(file: File, limit: number): Promise<string> {
  if (file.size > limit)
    throw new Error("The selected file exceeds the upload limit.");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () =>
      reject(new Error("Could not read the selected file."));
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.readAsDataURL(file);
  });
}

export function InternCurriculumAdmin({
  people,
  onRefresh,
}: {
  people: Array<{
    userId: string;
    user: { name: string };
    batch?: string | null;
  }>;
  onRefresh: () => Promise<void>;
}) {
  const [scopeType, setType] = useState("ROLE");
  const [scopeValue, setValue] = useState("");
  const [file, setFile] = useState<File>();
  const [caseSensitive, setCase] = useState(false);
  const [preview, setPreview] = useState<Preview>();
  const [pdf, setPdf] = useState<File>();
  const [title, setTitle] = useState("");
  const [member, setMember] = useState("");
  const [batch, setBatch] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const scope = { scopeType, scopeValue: scopeValue.trim() };
  async function run(action: () => Promise<string>) {
    setBusy(true);
    setMessage("");
    try {
      setMessage(await action());
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Please retry.");
    } finally {
      setBusy(false);
    }
  }
  async function importTasks(commit: boolean) {
    if (!file) throw new Error("Choose a task file.");
    const data = {
      ...scope,
      filename: file.name,
      content: await readFile(file, 256 * 1024),
      caseSensitive,
    };
    if (!commit) {
      setPreview(await internApi<Preview>(base + "preview", data));
      return "Review all rows and the assignment target before importing.";
    }
    const result = await internApi<{ added: number; interns: number }>(
      base + "import",
      { ...data, previewId: preview?.previewId },
    );
    setPreview(undefined);
    return (
      "Imported " +
      result.added +
      " new tasks. Matching active interns: " +
      result.interns +
      "."
    );
  }
  return (
    <section>
      <h2>Curriculum and project documents</h2>
      <fieldset disabled={busy} className="grid gap-4">
        <legend>Assignment target</legend>
        <label>
          Scope
          <select
            value={scopeType}
            onChange={(e) => {
              setType(e.target.value);
              setPreview(undefined);
            }}
          >
            <option value="ROLE">Role (enrollment track)</option>
            <option value="BATCH">Batch</option>
            <option value="DEPARTMENT">Department</option>
          </select>
        </label>
        <label>
          Exact target name
          <input
            value={scopeValue}
            maxLength={120}
            onChange={(e) => {
              setValue(e.target.value);
              setPreview(undefined);
            }}
          />
        </label>
        <h3>Task import</h3>
        <a href={getClientApiUrl("/api/v1/" + base + "sample.csv")}>
          Download sample CSV
        </a>
        <label>
          Task file (CSV or XLSX, up to 256 KiB)
          <input
            type="file"
            accept=".csv,.xlsx"
            onChange={(e) => {
              setFile(e.target.files?.[0]);
              setPreview(undefined);
            }}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={caseSensitive}
            onChange={(e) => {
              setCase(e.target.checked);
              setPreview(undefined);
            }}
          />{" "}
          Match repository name case exactly
        </label>
        <button
          type="button"
          disabled={!file || !scope.scopeValue}
          onClick={() => void run(() => importTasks(false))}
        >
          Preview tasks
        </button>
        {preview && (
          <>
            <h3>Preview for {scopeValue}</h3>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <caption>{preview.rows.length} tasks</caption>
                <thead>
                  <tr>
                    {columns.map((c) => (
                      <th key={c} scope="col">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.map((r) => (
                    <tr key={r.taskId}>
                      {columns.map((c) => (
                        <td key={c}>{r[c]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={() => void run(() => importTasks(true))}
            >
              Confirm task import
            </button>
          </>
        )}
        <h3>Project document</h3>
        <label>
          Document title
          <input
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label>
          PDF (up to 1 MiB)
          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={(e) => setPdf(e.target.files?.[0])}
          />
        </label>
        <button
          type="button"
          disabled={!pdf || !scope.scopeValue || !title.trim()}
          onClick={() =>
            void run(async () => {
              await internApi(base + "documents", {
                ...scope,
                title,
                content: await readFile(pdf!, 1024 * 1024),
              });
              return "Published the private document to " + scopeValue + ".";
            })
          }
        >
          Publish PDF
        </button>
        <h3>Batch membership</h3>
        <label>
          Intern
          <select
            value={member}
            onChange={(e) => {
              setMember(e.target.value);
              setBatch(
                people.find((p) => p.userId === e.target.value)?.batch || "",
              );
            }}
          >
            <option value="">Choose an intern</option>
            {people.map((p) => (
              <option key={p.userId} value={p.userId}>
                {p.user.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Batch name
          <input
            value={batch}
            maxLength={120}
            onChange={(e) => setBatch(e.target.value)}
          />
        </label>
        <button
          type="button"
          disabled={!member}
          onClick={() =>
            void run(async () => {
              await internApi(
                "admin/internships/" + encodeURIComponent(member) + "/batch",
                { batch: batch.trim() || null },
                "PATCH",
              );
              await onRefresh();
              return "Batch membership updated.";
            })
          }
        >
          Save membership
        </button>
      </fieldset>
      <p role="status">{busy ? "Working…" : message}</p>
    </section>
  );
}
