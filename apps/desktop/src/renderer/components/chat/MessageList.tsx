import { useEffect, useRef } from "react";
import { MessageBubble } from "./MessageBubble";
import { useChatStore } from "../../lib/store";

export function MessageList() {
  const messages = useChatStore((s) => s.messages);
  const draft = useChatStore((s) => s.streamingDraft);
  const sending = useChatStore((s) => s.sending);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, draft]);

  const empty = messages.length === 0 && !draft && !sending;

  return (
    <div ref={ref} className="flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-8 py-10">
        {empty && (
          <div className="mt-24 text-center text-sm text-zinc-500">
            Start a new conversation. Local. Offline. Yours.
          </div>
        )}
        {messages.map((m) => (
          <MessageBubble key={m.id} role={m.role} content={m.content} />
        ))}
        {draft && <MessageBubble role="assistant" content={draft} />}
        {sending && !draft && (
          <div className="max-w-[78%]">
            <div className="rounded-2xl border border-white/5 bg-white/[0.04] px-4 py-3 backdrop-blur">
              <div className="flex items-center gap-1.5 text-zinc-500">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500" />
                <span
                  className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500"
                  style={{ animationDelay: "120ms" }}
                />
                <span
                  className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500"
                  style={{ animationDelay: "240ms" }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
