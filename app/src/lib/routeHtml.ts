import type { RouteMeta } from "../data/routes.ts";
import { SITE } from "../data/site.ts";

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeHtmlText(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function replaceRequired(html: string, pattern: RegExp, replacement: string, label: string): string {
  if (!pattern.test(html)) {
    throw new Error(`Expected ${label} in built index.html when generating route HTML.`);
  }
  return html.replace(pattern, () => replacement);
}

/**
 * Generates a route-specific static HTML document from the built `index.html`
 * so non-JS link unfurlers and crawlers see accurate per-route title,
 * description, canonical, Open Graph, Twitter, and robots metadata.
 */
export function renderRouteHtml(baseHtml: string, route: RouteMeta): string {
  const safeTitle = escapeHtmlText(route.fullTitle);
  const safeTitleAttr = escapeHtmlAttr(route.fullTitle);
  const safeDescription = escapeHtmlAttr(route.description);

  let html = baseHtml;

  const titleTag = `<title>${safeTitle}</title>`;
  html = replaceRequired(
    html,
    /<title>[\s\S]*?<\/title>/,
    route.noindex ? `${titleTag}\n    <meta name="robots" content="noindex" />` : titleTag,
    "<title>",
  );

  html = replaceRequired(
    html,
    /<meta\s+name="description"[^>]*>/,
    `<meta name="description" content="${safeDescription}" />`,
    'meta[name="description"]',
  );
  html = replaceRequired(
    html,
    /<meta\s+property="og:title"[^>]*>/,
    `<meta property="og:title" content="${safeTitleAttr}" />`,
    'meta[property="og:title"]',
  );
  html = replaceRequired(
    html,
    /<meta\s+property="og:description"[^>]*>/,
    `<meta property="og:description" content="${safeDescription}" />`,
    'meta[property="og:description"]',
  );
  html = replaceRequired(
    html,
    /<meta\s+name="twitter:title"[^>]*>/,
    `<meta name="twitter:title" content="${safeTitleAttr}" />`,
    'meta[name="twitter:title"]',
  );
  html = replaceRequired(
    html,
    /<meta\s+name="twitter:description"[^>]*>/,
    `<meta name="twitter:description" content="${safeDescription}" />`,
    'meta[name="twitter:description"]',
  );

  if (route.noindex) {
    html = html.replace(/\r?\n?[ \t]*<link\s+rel="canonical"[^>]*>/, "");
    html = html.replace(/\r?\n?[ \t]*<meta\s+property="og:url"[^>]*>/, "");
  } else {
    const normalizedPath =
      !route.path || route.path === "/"
        ? "/"
        : route.path.startsWith("/")
          ? route.path
          : `/${route.path}`;
    const canonicalUrl = escapeHtmlAttr(`${SITE.liveUrl}${normalizedPath}`);
    html = replaceRequired(
      html,
      /<link\s+rel="canonical"[^>]*>/,
      `<link rel="canonical" href="${canonicalUrl}" />`,
      'link[rel="canonical"]',
    );
    html = replaceRequired(
      html,
      /<meta\s+property="og:url"[^>]*>/,
      `<meta property="og:url" content="${canonicalUrl}" />`,
      'meta[property="og:url"]',
    );
  }

  return html;
}
