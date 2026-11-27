import type { Metadata } from "next";
import { TeamChatWorkspace } from "@/components/chat/TeamChatWorkspace";
import { PageHeader } from "@/components/employee/PageHeader";
import { MessageSquare } from "lucide-react";

export const metadata: Metadata = {
  title: "Team Chat — Employee Portal",
  description: "Internal staff team chat and direct messaging",
};

export default function EmployeeChatPage() {
  return (
    <div className="h-full flex flex-col min-h-0">
      <TeamChatWorkspace />
    </div>
  );
}
