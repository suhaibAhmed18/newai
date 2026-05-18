export type IpcChannels =
  | "sidecar:status"
  | "sidecar:get-base-url"
  | "app:open-data-dir";

export interface SidecarStatus {
  state: "starting" | "ready" | "crashed" | "stopped";
  baseUrl: string | null;
  error?: string;
}

export interface AreKosApi {
  getSidecarStatus(): Promise<SidecarStatus>;
  onSidecarStatus(cb: (s: SidecarStatus) => void): () => void;
  openDataDir(): Promise<void>;
}

declare global {
  interface Window {
    arekos: AreKosApi;
  }
}
