import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 3020,
    strictPort: true,
    fs: { allow: [".."] },
  },
  preview: { port: 3020, strictPort: true },
});
