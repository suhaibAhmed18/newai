import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "../../lib/utils";
export function ConversationItem({ conv, active, onClick, }) {
    return (_jsx("button", { onClick: onClick, className: cn("mb-2 w-full truncate rounded-xl px-3 py-2.5 text-left text-sm transition", active ? "bg-white/[0.06] ring-1 ring-white/10" : "hover:bg-white/[0.04]"), children: conv.title }));
}
