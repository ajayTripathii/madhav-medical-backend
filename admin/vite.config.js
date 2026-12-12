import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/admin/",
  build: {
    outDir: "../backend/admin-dist",
    emptyOutDir: true
  },
  server: {
    port: 5174,
    proxy: {
      "/api": {
        target: "http://localhost:5001",
        changeOrigin: true
      },
      "/qr": {
        target: "http://localhost:5001",
        changeOrigin: true
      }
    }
  }
});
