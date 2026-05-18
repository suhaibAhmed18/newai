import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
    return (_jsxs("div", { className: "flex h-full flex-col bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-foreground", children: [_jsx(StatusBanner, {}), _jsxs("div", { className: "flex flex-1 overflow-hidden", children: [_jsx(Sidebar, {}), _jsx(ChatPanel, {})] })] }));
}
