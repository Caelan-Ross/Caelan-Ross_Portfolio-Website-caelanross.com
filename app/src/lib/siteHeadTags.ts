import type { HtmlTagDescriptor } from "vite";

export const CLOUDFLARE_BEACON_URL =
  "https://static.cloudflareinsights.com/beacon.min.js";

export interface SiteHeadEnv {
  VITE_GOOGLE_SITE_VERIFICATION?: string;
  VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN?: string;
}

export interface SiteHeadOptions {
  /** Only inject analytics in production builds, never during `vite dev`. */
  isProductionBuild: boolean;
}

/**
 * Builds optional verification and analytics HTML tags from Vite env vars.
 * Both values are omitted cleanly when unset so local dev and tests stay
 * free of empty meta tags and external analytics requests.
 */
export function buildSiteHeadTags(
  env: SiteHeadEnv,
  options: SiteHeadOptions,
): HtmlTagDescriptor[] {
  const tags: HtmlTagDescriptor[] = [];

  const googleVerification = env.VITE_GOOGLE_SITE_VERIFICATION?.trim();
  if (googleVerification) {
    tags.push({
      tag: "meta",
      attrs: {
        name: "google-site-verification",
        content: googleVerification,
      },
      injectTo: "head",
    });
  }

  const cloudflareToken = env.VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN?.trim();
  if (options.isProductionBuild && cloudflareToken) {
    tags.push({
      tag: "script",
      attrs: {
        defer: true,
        src: CLOUDFLARE_BEACON_URL,
        "data-cf-beacon": JSON.stringify({ token: cloudflareToken }),
      },
      injectTo: "body",
    });
  }

  return tags;
}
