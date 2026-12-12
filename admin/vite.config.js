import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    // Dev proxy: routes /api calls to the local backend so CORS is not needed during development.
    // In production the built admin is served from its own host and uses VITE_API_BASE_URL directly.
    proxy: {
      "/api": {
        target: "http://localhost:5001",
        changeOrigin: true
      }
    }
  }
});
