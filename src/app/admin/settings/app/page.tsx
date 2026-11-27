import { Metadata } from "next";
import { AppModeAdminSettings } from "@/features/app-mode/admin/AppModeAdminSettings";
import { SettingsTabs } from "@/components/admin/SettingsTabs";

export const metadata: Metadata = {
  title: "Android App Settings | Axivon Admin",
  description: "Configure Axivon mobile app releases, update gates, and download prompt modals.",
};

export default function AdminAppSettingsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24">
      <SettingsTabs />
      <AppModeAdminSettings />
    </div>
  );
}
