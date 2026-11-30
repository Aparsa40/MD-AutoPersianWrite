import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync("./package.json", "utf-8")) as {
  version: string;
};

export default defineConfig({
  plugins: [react()],
  base: process.env.ELECTRON_BUILD === "1" ? "./" : "/",
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    // Mermaid is intentionally lazy-loaded because its renderer is a large,
    // optional feature. Keep the normal application chunks on the default
    // 500 kB budget while allowing the isolated Mermaid async chunk.
    chunkSizeWarningLimit: 1500,
  },
});
