import { contextBridge, ipcRenderer } from "electron";
import type { AreKosApi, SidecarStatus } from "../shared/ipc-contract";

const api: AreKosApi = {
  getSidecarStatus: () => ipcRenderer.invoke("sidecar:status"),
  onSidecarStatus: (cb) => {
    const listener = (_: unknown, s: SidecarStatus) => cb(s);
    ipcRenderer.on("sidecar:status:update", listener);
    return () => {
      ipcRenderer.off("sidecar:status:update", listener);
    };
  },
  openDataDir: () => ipcRenderer.invoke("app:open-data-dir"),
};

contextBridge.exposeInMainWorld("arekos", api);
