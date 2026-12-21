import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { STATIC_SUBPAGE_ROUTES } from "./src/data/routes.ts";
import { renderRouteHtml } from "./src/lib/routeHtml.ts";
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

function staticRouteHtmlPlugin(): Plugin {
  return {
    name: "static-route-html",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const indexAsset = bundle["index.html"];
      if (!indexAsset || indexAsset.type !== "asset" || typeof indexAsset.source !== "string") {
        throw new Error("Expected built index.html asset when generating static route HTML.");
      }

      for (const route of STATIC_SUBPAGE_ROUTES) {
        this.emitFile({
          type: "asset",
          fileName: route.fileName,
          source: renderRouteHtml(indexAsset.source, route),
        });
      }
    },
  };
}

// Output stays in `build/` to match the existing Netlify publish directory.
export default defineConfig(({ mode, command }) => ({
  plugins: [
    react(),
    siteHeadTagsPlugin(mode, command === "build"),
    staticRouteHtmlPlugin(),
  ],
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
