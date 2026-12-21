import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Output stays in `build/` to match the existing Netlify publish directory.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "build",
    emptyOutDir: true,
  },
  server: {
    port: 3000,
  },
  preview: {
    port: 4173,
  },
});
