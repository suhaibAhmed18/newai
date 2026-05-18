import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useChatStore } from "../../lib/store";
import { ConversationItem } from "./ConversationItem";
export function Sidebar() {
    const conversations = useChatStore((s) => s.conversations);
    const activeId = useChatStore((s) => s.activeId);
    const select = useChatStore((s) => s.selectConversation);
    const create = useChatStore((s) => s.newConversation);
    return (_jsxs("aside", { className: "flex w-72 flex-col border-r border-white/5 bg-white/[0.02] p-4 backdrop-blur", children: [_jsxs("div", { className: "mb-4 flex items-center justify-between", children: [_jsx("span", { className: "text-sm font-semibold tracking-tight text-zinc-200", children: "AreKos" }), _jsx("span", { className: "rounded-md bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-400", children: "Local" })] }), _jsx("button", { onClick: () => create(), className: "mb-4 rounded-xl bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90", children: "+ New chat" }), _jsx("div", { className: "mb-2 px-1 text-xs font-medium uppercase tracking-wider text-zinc-500", children: "Conversations" }), _jsxs("div", { className: "flex-1 overflow-y-auto", children: [conversations.length === 0 && (_jsx("div", { className: "px-1 text-xs text-zinc-600", children: "No chats yet." })), conversations.map((c) => (_jsx(ConversationItem, { conv: c, active: c.id === activeId, onClick: () => select(c.id) }, c.id)))] })] }));
}
