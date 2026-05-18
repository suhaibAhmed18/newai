import type { Conversation, Message } from "../types";

const BASE = "http://127.0.0.1:8765";

async function jsonReq<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new Error(`${path} -> ${res.status}`);
  return res.json();
}

export const api = {
  listConversations: () => jsonReq<Conversation[]>("/conversations"),
  createConversation: (title: string) =>
    jsonReq<Conversation>("/conversations", {
      method: "POST",
      body: JSON.stringify({ title }),
    }),
  listMessages: (id: string) => jsonReq<Message[]>(`/conversations/${id}/messages`),

  async streamChat(
    conversationId: string,
    text: string,
    onToken: (t: string) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    const res = await fetch(`${BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversation_id: conversationId, text }),
      signal,
    });
    if (!res.body) throw new Error("no body");
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const events = buf.split("\n\n");
      buf = events.pop() ?? "";
      for (const ev of events) {
        const line = ev.trim();
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (payload === "[DONE]") return;
        try {
          const obj = JSON.parse(payload);
          if (typeof obj.token === "string") onToken(obj.token);
          if (obj.error) throw new Error(obj.error);
        } catch {
          /* ignore malformed line */
        }
      }
    }
  },
};
