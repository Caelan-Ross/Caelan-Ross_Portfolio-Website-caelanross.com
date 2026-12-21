import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { buildSiteHeadTags } from "./src/lib/siteHeadTags.ts";

function siteHeadTagsPlugin(mode: string, isProductionBuild: boolean): Plugin {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  return {
    name: "site-head-tags",
    transformIndexHtml() {
      return buildSiteHeadTags(env, { isProductionBuild });
    },
  };
}

// Output stays in `build/` to match the existing Netlify publish directory.
export default defineConfig(({ mode, command }) => ({
  plugins: [react(), siteHeadTagsPlugin(mode, command === "build")],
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
}));
