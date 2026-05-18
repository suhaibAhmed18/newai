import { useEffect, useState } from "react";
import type { SidecarStatus } from "@shared/ipc-contract";

export function StatusBanner() {
  const [status, setStatus] = useState<SidecarStatus | null>(null);

  useEffect(() => {
    if (!window.arekos) return;
    void window.arekos.getSidecarStatus().then(setStatus);
    return window.arekos.onSidecarStatus(setStatus);
  }, []);

  if (!status || status.state === "ready") return null;

  const text =
    status.state === "starting"
      ? "Starting local AI service..."
      : status.state === "crashed"
      ? `Sidecar crashed: ${status.error ?? "unknown"}`
      : "Sidecar stopped.";

  return (
    <div className="bg-amber-500/15 px-4 py-2 text-center text-xs text-amber-300">{text}</div>
  );
}
