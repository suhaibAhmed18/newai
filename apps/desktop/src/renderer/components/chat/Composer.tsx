import { useState } from "react";
import { useChatStore } from "../../lib/store";

export function Composer() {
  const [text, setText] = useState("");
  const send = useChatStore((s) => s.sendMessage);
  const sending = useChatStore((s) => s.sending);

  async function submit() {
    const t = text.trim();
    if (!t || sending) return;
    setText("");
    await send(t);
  }

  return (
    <div className="px-8 pb-6">
      <div className="mx-auto max-w-4xl rounded-2xl border border-white/5 bg-white/[0.03] p-2 shadow-2xl backdrop-blur">
        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void submit();
              }
            }}
            placeholder="Ask anything. Local, offline."
            disabled={sending}
            className="flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-zinc-500 disabled:opacity-50"
          />
          <button
            onClick={submit}
            disabled={sending || !text.trim()}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition disabled:cursor-not-allowed disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
