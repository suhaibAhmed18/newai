import { app, ipcMain, shell, BrowserWindow } from "electron";
import path from "node:path";
import { sidecar } from "./sidecar";
export function registerIpc() {
    ipcMain.handle("sidecar:status", () => sidecar.getStatus());
    ipcMain.handle("app:open-data-dir", async () => {
        const dir = path.join(app.getPath("appData"), "AreKosAI");
        await shell.openPath(dir);
    });
    sidecar.onChange((s) => {
        for (const w of BrowserWindow.getAllWindows()) {
            w.webContents.send("sidecar:status:update", s);
        }
    });
}
