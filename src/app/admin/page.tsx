import type { Metadata } from "next";
import { AgentWorkspace } from "@/components/admin/agent-workspace";

export const metadata: Metadata = { title: "Agent workspace", robots: { index: false } };

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-[90rem] px-5 pt-12 md:px-10">
      <h1 className="mb-8 text-5xl">Agent workspace</h1>
      <AgentWorkspace />
    </div>
  );
}
