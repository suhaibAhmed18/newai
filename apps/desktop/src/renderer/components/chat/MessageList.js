import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { MessageBubble } from "./MessageBubble";
import { useChatStore } from "../../lib/store";
export function MessageList() {
    const messages = useChatStore((s) => s.messages);
    const draft = useChatStore((s) => s.streamingDraft);
    const sending = useChatStore((s) => s.sending);
    const ref = useRef(null);
    useEffect(() => {
        ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
    }, [messages.length, draft]);
    const empty = messages.length === 0 && !draft && !sending;
    return (_jsx("div", { ref: ref, className: "flex-1 overflow-y-auto", children: _jsxs("div", { className: "mx-auto flex w-full max-w-4xl flex-col gap-4 px-8 py-10", children: [empty && (_jsx("div", { className: "mt-24 text-center text-sm text-zinc-500", children: "Start a new conversation. Local. Offline. Yours." })), messages.map((m) => (_jsx(MessageBubble, { role: m.role, content: m.content }, m.id))), draft && _jsx(MessageBubble, { role: "assistant", content: draft }), sending && !draft && (_jsx("div", { className: "max-w-[78%]", children: _jsx("div", { className: "rounded-2xl border border-white/5 bg-white/[0.04] px-4 py-3 backdrop-blur", children: _jsxs("div", { className: "flex items-center gap-1.5 text-zinc-500", children: [_jsx("span", { className: "h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500" }), _jsx("span", { className: "h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500", style: { animationDelay: "120ms" } }), _jsx("span", { className: "h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500", style: { animationDelay: "240ms" } })] }) }) }))] }) }));
}
