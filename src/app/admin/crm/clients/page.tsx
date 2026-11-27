import { redirect } from "next/navigation";

export default function LegacyCrmClientsPage() {
  redirect("/admin/clients");
}
