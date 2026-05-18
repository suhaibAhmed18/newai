import { useEffect } from "react";
import { Sidebar } from "../components/sidebar/Sidebar";
import { ChatPanel } from "../components/chat/ChatPanel";
import { StatusBanner } from "../components/chat/StatusBanner";
import { useChatStore } from "../lib/store";

export default function Chat() {
  const load = useChatStore((s) => s.loadConversations);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="flex h-full flex-col bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-foreground">
      <StatusBanner />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <ChatPanel />
      </div>
    </div>
  );
}
