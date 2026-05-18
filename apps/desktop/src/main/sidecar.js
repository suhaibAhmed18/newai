import { spawn } from "node:child_process";
import path from "node:path";
import { app } from "electron";
import http from "node:http";
const HOST = "127.0.0.1";
const PORT = 8765;
const BASE_URL = `http://${HOST}:${PORT}`;
export class SidecarManager {
    proc = null;
    status = { state: "stopped", baseUrl: null };
    listeners = new Set();
    healthTimer = null;
    getStatus() {
        return this.status;
    }
    onChange(cb) {
        this.listeners.add(cb);
        return () => this.listeners.delete(cb);
    }
    setStatus(next) {
        this.status = next;
        for (const l of this.listeners)
            l(next);
    }
    start() {
        if (this.proc)
            return;
        if (process.env.VITE_DEV_SERVER_URL) {
            // In dev mode, the developer runs the sidecar themselves via `npm run dev`.
            // Just poll for readiness.
            this.setStatus({ state: "starting", baseUrl: BASE_URL });
            this.startHealthCheck();
            return;
        }
        const cwd = path.join(process.resourcesPath, "sidecar");
        const exe = path.join(cwd, "arekos-sidecar.exe"); // packaged later
        this.proc = spawn(exe, [], { cwd, windowsHide: true });
        this.proc.on("exit", (code) => {
            this.setStatus({
                state: "crashed",
                baseUrl: null,
                error: `sidecar exited with code ${code}`,
            });
            this.proc = null;
        });
        this.setStatus({ state: "starting", baseUrl: BASE_URL });
        this.startHealthCheck();
    }
    startHealthCheck() {
        if (this.healthTimer)
            return;
        const tick = () => {
            const req = http.get(`${BASE_URL}/health`, (res) => {
                if (res.statusCode === 200) {
                    this.setStatus({ state: "ready", baseUrl: BASE_URL });
                    if (this.healthTimer)
                        clearInterval(this.healthTimer);
                    this.healthTimer = null;
                }
                res.resume();
            });
            req.on("error", () => {
                /* still starting */
            });
        };
        tick();
        this.healthTimer = setInterval(tick, 1000);
    }
    stop() {
        if (this.healthTimer)
            clearInterval(this.healthTimer);
        this.healthTimer = null;
        if (this.proc) {
            this.proc.kill();
            this.proc = null;
        }
        this.setStatus({ state: "stopped", baseUrl: null });
    }
}
export const sidecar = new SidecarManager();
app.on("before-quit", () => sidecar.stop());
