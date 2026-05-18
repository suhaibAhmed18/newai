import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function VariantA() {
    return (_jsxs("div", { className: "flex h-full bg-background text-foreground", children: [_jsxs("aside", { className: "w-64 border-r border-border bg-accent/40 p-3", children: [_jsx("div", { className: "mb-3 px-2 text-xs uppercase tracking-wider text-muted-foreground", children: "Conversations" }), ["Daily standup", "Refactor sandbox", "Whisper benchmarks"].map((t) => (_jsx("button", { className: "mb-1 w-full rounded-md px-3 py-2 text-left text-sm hover:bg-muted", children: t }, t)))] }), _jsx("main", { className: "flex flex-1 flex-col", children: _jsxs("div", { className: "mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-8", children: [_jsxs("div", { className: "space-y-6 overflow-y-auto", children: [_jsx(Bubble, { role: "user", children: "Summarize the spec in 3 bullets." }), _jsx(Bubble, { role: "assistant", children: "• Local Windows desktop assistant.\n• Offline LLM via Ollama + sandboxed tools.\n• v1 focuses on file/transcribe/screen/shell tools." })] }), _jsx("div", { className: "mt-6", children: _jsx(ComposerStub, {}) })] }) })] }));
}
function Bubble({ role, children }) {
    return (_jsx("div", { className: role === "user" ? "ml-auto max-w-[80%]" : "max-w-[80%]", children: _jsx("div", { className: role === "user"
                ? "rounded-2xl bg-primary px-4 py-3 text-primary-foreground"
                : "rounded-2xl border border-border bg-accent px-4 py-3", children: _jsx("pre", { className: "whitespace-pre-wrap font-sans text-sm leading-relaxed", children: children }) }) }));
}
function ComposerStub() {
    return (_jsxs("div", { className: "flex items-end gap-2 rounded-2xl border border-border bg-accent p-2", children: [_jsx("textarea", { rows: 1, placeholder: "Ask AreKos...", className: "flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none" }), _jsx("button", { className: "rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground", children: "Send" })] }));
}
