export default function VariantB() {
  return (
    <div className="flex h-full bg-zinc-950 font-mono text-sm text-zinc-100">
      <aside className="w-56 border-r border-zinc-800 p-2">
        <div className="mb-2 text-xs text-zinc-500">~/conversations</div>
        {["20260510-standup", "20260509-refactor", "20260508-whisper"].map((t) => (
          <button
            key={t}
            className="block w-full truncate rounded px-2 py-1 text-left text-xs hover:bg-zinc-900"
          >
            {t}
          </button>
        ))}
      </aside>
      <main className="flex flex-1 flex-col">
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <Line role="user" text="summarize the spec in 3 bullets" />
          <Line
            role="assistant"
            text="local windows assistant - offline llm + sandboxed tools - v1 = file/transcribe/screen/shell"
          />
        </div>
        <div className="border-t border-zinc-800 p-2">
          <div className="flex items-center gap-2 text-zinc-400">
            <span>{">"}</span>
            <input
              className="flex-1 bg-transparent outline-none"
              placeholder="type a message"
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function Line({ role, text }: { role: "user" | "assistant"; text: string }) {
  return (
    <div className="flex gap-3">
      <span className={role === "user" ? "text-emerald-400" : "text-amber-400"}>
        {role === "user" ? "you" : "ai "}
      </span>
      <span className="flex-1 whitespace-pre-wrap">{text}</span>
    </div>
  );
}
