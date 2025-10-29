import { Sidebar } from "@/components/layouts/Sidebar";
import { AaskAI } from "@/components/aask/AaskAI";

export default function ChatPage() {
  return (
    <div className="flex h-screen bg-slate-900">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <AaskAI />
      </main>
    </div>
  );
}
