import type { Metadata } from "next";
import { TeamChatWorkspace } from "@/components/chat/TeamChatWorkspace";

export const metadata: Metadata = {
  title: "Team Chat — Admin Portal",
  description: "Internal staff team chat and direct messaging",
};

export default function AdminChatPage() {
  return (
    <div className="h-full flex flex-col min-h-0">
      <TeamChatWorkspace />
    </div>
  );
}
