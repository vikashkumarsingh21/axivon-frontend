import { headers } from "next/headers";
import { ChangePasswordForm } from "@/components/onboarding/ChangePasswordForm";

export default async function ChangePasswordPage() {
  const request = await headers();
  const host = request.get("host")?.split(":")[0].toLowerCase();
  const internPortal =
    host === "intern.axivontech.in" || request.get("x-user-role") === "INTERN";
  return <ChangePasswordForm internPortal={internPortal} />;
}
