import { useEffect } from "react";
import { SITE } from "../data/site";

export interface PageMetaOptions {
  /** Route path starting with `/`, used to set canonical and og:url. */
  path?: string;
  /** Route-specific meta description. Falls back to the default site description. */
  description?: string;
  /** When true (e.g. 404), adds `<meta name="robots" content="noindex">` and omits canonical. */
  noindex?: boolean;
}

const DEFAULT_DESCRIPTION =
  "Caelan Ross is a Greenfield Full Stack Developer at Boeing in Richmond, BC, building reliable software across greenfield products, modernized legacy systems, and self-hosted infrastructure.";

function upsertMeta(selector: string, attrs: Record<string, string>, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    for (const [key, value] of Object.entries(attrs)) {
      element.setAttribute(key, value);
    }
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function removeHeadElement(selector: string) {
  document.head.querySelector(selector)?.remove();
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

/**
 * Sets document title, meta description, canonical URL, Open Graph/Twitter tags,
 * and robots directives for the current page.
 */
export function usePageTitle(title?: string, options?: PageMetaOptions) {
  const path = options?.path;
  const description = options?.description ?? DEFAULT_DESCRIPTION;
  const noindex = options?.noindex ?? false;

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE.name}` : `${SITE.name} | ${SITE.role}`;
    document.title = fullTitle;

    upsertMeta('meta[name="description"]', { name: "description" }, description);
    upsertMeta('meta[property="og:title"]', { property: "og:title" }, fullTitle);
    upsertMeta('meta[property="og:description"]', { property: "og:description" }, description);
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title" }, fullTitle);
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description" }, description);

    if (noindex) {
      upsertMeta('meta[name="robots"]', { name: "robots" }, "noindex");
      removeHeadElement('link[rel="canonical"]');
      removeHeadElement('meta[property="og:url"]');
    } else {
      removeHeadElement('meta[name="robots"]');
      const normalizedPath = !path || path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
      const canonicalUrl = `${SITE.liveUrl}${normalizedPath}`;
      upsertCanonical(canonicalUrl);
      upsertMeta('meta[property="og:url"]', { property: "og:url" }, canonicalUrl);
    }
  }, [title, path, description, noindex]);
}
