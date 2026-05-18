import { create } from "zustand";
import type { Conversation, Message } from "../types";
import { api } from "./api";

interface State {
  conversations: Conversation[];
  activeId: string | null;
  messages: Message[];
  streamingDraft: string;
  loading: boolean;
  sending: boolean;

  loadConversations: () => Promise<void>;
  newConversation: () => Promise<string>;
  selectConversation: (id: string) => Promise<void>;
  sendMessage: (text: string) => Promise<void>;
}

export const useChatStore = create<State>((set, get) => ({
  conversations: [],
  activeId: null,
  messages: [],
  streamingDraft: "",
  loading: false,
  sending: false,

  async loadConversations() {
    const conversations = await api.listConversations();
    set({ conversations });
    if (!get().activeId && conversations.length) {
      await get().selectConversation(conversations[0]!.id);
    }
  },

  async newConversation() {
    const c = await api.createConversation("New chat");
    set((s) => ({ conversations: [c, ...s.conversations], activeId: c.id, messages: [] }));
    return c.id;
  },

  async selectConversation(id) {
    set({ activeId: id, loading: true, messages: [], streamingDraft: "" });
    const messages = await api.listMessages(id);
    set({ messages, loading: false });
  },

  async sendMessage(text) {
    let id = get().activeId;
    if (!id) id = await get().newConversation();

    const optimisticUser: Message = {
      id: `tmp-${Date.now()}`,
      conversation_id: id,
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
    };
    set((s) => ({
      messages: [...s.messages, optimisticUser],
      streamingDraft: "",
      sending: true,
    }));

    try {
      await api.streamChat(id, text, (token) => {
        set((s) => ({ streamingDraft: s.streamingDraft + token }));
      });
    } catch (e) {
      set((s) => ({ streamingDraft: s.streamingDraft + `\n[error: ${(e as Error).message}]` }));
    }

    const messages = await api.listMessages(id);
    const updatedConvs = await api.listConversations();
    set({ messages, streamingDraft: "", sending: false, conversations: updatedConvs });
  },
}));
