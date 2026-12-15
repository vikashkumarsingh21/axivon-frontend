import { redirect } from "next/navigation";

export default function LegacyContentBlogRedirect() {
  redirect("/admin/blog");
}
