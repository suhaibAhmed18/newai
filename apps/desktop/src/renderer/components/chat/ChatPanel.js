import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { MessageList } from "./MessageList";
import { Composer } from "./Composer";
export function ChatPanel() {
    return (_jsxs("main", { className: "flex flex-1 flex-col", children: [_jsx(MessageList, {}), _jsx(Composer, {})] }));
}
