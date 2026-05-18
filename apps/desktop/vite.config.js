import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import electron from "vite-plugin-electron/simple";
import path from "node:path";
const skipElectron = process.env.VITE_NO_ELECTRON === "1";
export default defineConfig({
    plugins: [
        react(),
        ...(skipElectron
            ? []
            : [
                electron({
                    main: { entry: "src/main/index.ts" },
                    preload: { input: "src/preload/index.ts" },
                    renderer: {},
                }),
            ]),
    ],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "src/renderer"),
            "@shared": path.resolve(__dirname, "src/shared"),
        },
    },
    server: { port: 5173 },
});
