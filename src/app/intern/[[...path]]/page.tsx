import { notFound } from "next/navigation";
import { InternWorkspace } from "@/components/intern/InternWorkspace";

const VALID_SECTIONS = [
  "dashboard",
  "portfolio",
  "tasks",
  "online-presence",
  "project-documents",
  "badges",
  "launchpad",
  "gold",
  "certificate",
  "offer-letter",
  "attendance",
  "work-reports",
  "profile",
];

export default async function InternPage({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path = [] } = await params;
  const [section = "dashboard", taskId] = path;
  if (
    !VALID_SECTIONS.includes(section) ||
    path.length > 2 ||
    (taskId && section !== "tasks")
  )
    notFound();
  return (
    <InternWorkspace key={path.join("/")} section={section} taskId={taskId} />
  );
}
