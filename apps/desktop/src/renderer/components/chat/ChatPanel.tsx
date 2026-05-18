import { MessageList } from "./MessageList";
import { Composer } from "./Composer";

export function ChatPanel() {
  return (
    <main className="flex flex-1 flex-col">
      <MessageList />
      <Composer />
    </main>
  );
}
