export default function VariantA() {
  return (
    <div className="flex h-full bg-background text-foreground">
      <aside className="w-64 border-r border-border bg-accent/40 p-3">
        <div className="mb-3 px-2 text-xs uppercase tracking-wider text-muted-foreground">
          Conversations
        </div>
        {["Daily standup", "Refactor sandbox", "Whisper benchmarks"].map((t) => (
          <button
            key={t}
            className="mb-1 w-full rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
          >
            {t}
          </button>
        ))}
      </aside>
      <main className="flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-8">
          <div className="space-y-6 overflow-y-auto">
            <Bubble role="user">Summarize the spec in 3 bullets.</Bubble>
            <Bubble role="assistant">
              {"• Local Windows desktop assistant.\n• Offline LLM via Ollama + sandboxed tools.\n• v1 focuses on file/transcribe/screen/shell tools."}
            </Bubble>
          </div>
          <div className="mt-6">
            <ComposerStub />
          </div>
        </div>
      </main>
    </div>
  );
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  return (
    <div className={role === "user" ? "ml-auto max-w-[80%]" : "max-w-[80%]"}>
      <div
        className={
          role === "user"
            ? "rounded-2xl bg-primary px-4 py-3 text-primary-foreground"
            : "rounded-2xl border border-border bg-accent px-4 py-3"
        }
      >
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{children}</pre>
      </div>
    </div>
  );
}

function ComposerStub() {
  return (
    <div className="flex items-end gap-2 rounded-2xl border border-border bg-accent p-2">
      <textarea
        rows={1}
        placeholder="Ask AreKos..."
        className="flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none"
      />
      <button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
        Send
      </button>
    </div>
  );
}
