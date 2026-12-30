import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const xboardTarget = process.env.VITE_XBOARD_TARGET;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: xboardTarget
    ? {
        proxy: {
          "/api": {
            target: xboardTarget,
            changeOrigin: true,
            secure: false,
          },
        },
      }
    : undefined,
});
