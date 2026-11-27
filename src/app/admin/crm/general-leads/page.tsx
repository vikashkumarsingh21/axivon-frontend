import { redirect } from "next/navigation";

export default function AdminGeneralLeadsPage() {
  redirect("/admin/crm/leads?source=WEBSITE_CONTACT");
}
