import { redirect } from "next/navigation";

export default function AdminPartnerProjectsPage() {
  redirect("/admin/projects?type=PARTNER");
}
