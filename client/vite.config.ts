import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// In production the Node server serves this build from the same origin
// as /api and /blobs. In development (`npm run dev`), Vite serves the
// client and proxies the API and blob requests to the shop server.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3000",
      "/blobs": "http://localhost:3000",
    },
  },
});
