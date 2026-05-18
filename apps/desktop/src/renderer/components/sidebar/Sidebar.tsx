import { useChatStore } from "../../lib/store";
import { ConversationItem } from "./ConversationItem";

export function Sidebar() {
  const conversations = useChatStore((s) => s.conversations);
  const activeId = useChatStore((s) => s.activeId);
  const select = useChatStore((s) => s.selectConversation);
  const create = useChatStore((s) => s.newConversation);

  return (
    <aside className="flex w-72 flex-col border-r border-white/5 bg-white/[0.02] p-4 backdrop-blur">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-semibold tracking-tight text-zinc-200">AreKos</span>
        <span className="rounded-md bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
          Local
        </span>
      </div>
      <button
        onClick={() => create()}
        className="mb-4 rounded-xl bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
      >
        + New chat
      </button>
      <div className="mb-2 px-1 text-xs font-medium uppercase tracking-wider text-zinc-500">
        Conversations
      </div>
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 && (
          <div className="px-1 text-xs text-zinc-600">No chats yet.</div>
        )}
        {conversations.map((c) => (
          <ConversationItem
            key={c.id}
            conv={c}
            active={c.id === activeId}
            onClick={() => select(c.id)}
          />
        ))}
      </div>
    </aside>
  );
}
