import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useState } from "react";
export function StatusBanner() {
    const [status, setStatus] = useState(null);
    useEffect(() => {
        if (!window.arekos)
            return;
        void window.arekos.getSidecarStatus().then(setStatus);
        return window.arekos.onSidecarStatus(setStatus);
    }, []);
    if (!status || status.state === "ready")
        return null;
    const text = status.state === "starting"
        ? "Starting local AI service..."
        : status.state === "crashed"
            ? `Sidecar crashed: ${status.error ?? "unknown"}`
            : "Sidecar stopped.";
    return (_jsx("div", { className: "bg-amber-500/15 px-4 py-2 text-center text-xs text-amber-300", children: text }));
}
