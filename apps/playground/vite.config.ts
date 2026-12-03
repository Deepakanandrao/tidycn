import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

const registry = path.resolve(__dirname, "../../registry");

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Registry files import hooks and lib files the way an installed project
    // does. The shadcn CLI rewrites these two aliases on install; here they
    // point at the registry's own copies.
    alias: [
      { find: /^@\/hooks\//, replacement: `${registry}/hooks/` },
      { find: /^@\/lib\//, replacement: `${registry}/lib/` },
    ],
  },
  server: {
    fs: {
      allow: [path.resolve(__dirname, "../..")],
    },
  },
});
