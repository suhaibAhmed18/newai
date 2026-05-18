export default function VariantC() {
  return (
    <div className="flex h-full bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-foreground">
      <aside className="w-72 border-r border-white/5 bg-white/[0.02] p-4 backdrop-blur">
        <div className="mb-3 text-sm font-medium text-zinc-300">Conversations</div>
        {["Daily standup", "Refactor sandbox", "Whisper benchmarks"].map((t, i) => (
          <button
            key={t}
            className={
              "mb-2 w-full rounded-xl px-3 py-2.5 text-left text-sm transition " +
              (i === 0 ? "bg-white/[0.06] ring-1 ring-white/10" : "hover:bg-white/[0.04]")
            }
          >
            {t}
          </button>
        ))}
      </aside>
      <main className="flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-8 py-10">
          <div className="space-y-4 overflow-y-auto">
            <Card role="user">Summarize the spec in 3 bullets.</Card>
            <Card role="assistant">
              {"• Local Windows desktop assistant\n• Offline LLM via Ollama + sandboxed tools\n• v1 ships file / transcribe / screen / shell"}
            </Card>
          </div>
          <div className="mt-6 rounded-2xl border border-white/5 bg-white/[0.03] p-2 shadow-2xl backdrop-blur">
            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                placeholder="Ask anything. Local, offline."
                className="flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-zinc-500"
              />
              <button className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                Send
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Card({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  return (
    <div className={role === "user" ? "ml-auto max-w-[78%]" : "max-w-[78%]"}>
      <div
        className={
          role === "user"
            ? "rounded-2xl bg-primary/95 px-4 py-3 text-primary-foreground shadow-lg"
            : "rounded-2xl border border-white/5 bg-white/[0.04] px-4 py-3 backdrop-blur"
        }
      >
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{children}</pre>
      </div>
    </div>
  );
}
