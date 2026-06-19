import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  // WebGPU + top-level await (engine init) require a modern baseline.
  build: {
    target: "esnext",
  },
  server: {
    port: 5173,
    proxy: {
      // Phoenix Channels websocket — proxied to the Phoenix endpoint in dev.
      "/socket": {
        target: "ws://localhost:4000",
        ws: true,
      },
    },
  },
});
