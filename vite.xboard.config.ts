import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "/theme/Forma/",
  build: {
    outDir: "dist-xboard/Forma",
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: resolve(__dirname, "xboard.html"),
      output: {
        entryFileNames: "assets/forma-xboard.js",
        chunkFileNames: "assets/chunk-[name].js",
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith(".css")) {
            return "assets/forma-xboard.css";
          }
          return "assets/[name][extname]";
        },
      },
    },
  },
});
