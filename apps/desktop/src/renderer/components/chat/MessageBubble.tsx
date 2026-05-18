import { cn } from "../../lib/utils";

export function MessageBubble({
  role,
  content,
}: {
  role: "user" | "assistant" | "tool";
  content: string;
}) {
  return (
    <div className={cn(role === "user" ? "ml-auto max-w-[78%]" : "max-w-[78%]")}>
      <div
        className={cn(
          "rounded-2xl px-4 py-3",
          role === "user"
            ? "bg-primary/95 text-primary-foreground shadow-lg"
            : "border border-white/5 bg-white/[0.04] backdrop-blur",
        )}
      >
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{content}</pre>
      </div>
    </div>
  );
}
