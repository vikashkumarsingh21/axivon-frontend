import { redirect } from "next/navigation";

export default function AdminContractsRedirect() {
  redirect("/admin/clients");
}
