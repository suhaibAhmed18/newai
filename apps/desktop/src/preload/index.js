import { contextBridge, ipcRenderer } from "electron";
const api = {
    getSidecarStatus: () => ipcRenderer.invoke("sidecar:status"),
    onSidecarStatus: (cb) => {
        const listener = (_, s) => cb(s);
        ipcRenderer.on("sidecar:status:update", listener);
        return () => {
            ipcRenderer.off("sidecar:status:update", listener);
        };
    },
    openDataDir: () => ipcRenderer.invoke("app:open-data-dir"),
};
contextBridge.exposeInMainWorld("arekos", api);
