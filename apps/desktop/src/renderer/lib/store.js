import { create } from "zustand";
import { api } from "./api";
export const useChatStore = create((set, get) => ({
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
            await get().selectConversation(conversations[0].id);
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
        if (!id)
            id = await get().newConversation();
        const optimisticUser = {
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
        }
        catch (e) {
            set((s) => ({ streamingDraft: s.streamingDraft + `\n[error: ${e.message}]` }));
        }
        const messages = await api.listMessages(id);
        const updatedConvs = await api.listConversations();
        set({ messages, streamingDraft: "", sending: false, conversations: updatedConvs });
    },
}));
