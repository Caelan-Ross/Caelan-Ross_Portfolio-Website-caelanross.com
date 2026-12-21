import { SITE } from "./site.ts";

export interface RouteMeta {
  /** Output filename relative to `build/` (e.g. `projects.html`, `404.html`). */
  readonly fileName: string;
  /** Canonical route path starting with `/`, omitted for `404`. */
  readonly path?: string;
  /** Optional short page title passed to `usePageTitle` (omitted on home). */
  readonly pageTitle?: string;
  /** Full rendered document `<title>`. */
  readonly fullTitle: string;
  /** Route-specific meta, Open Graph, and Twitter description. */
  readonly description: string;
  /** When true, marks the page `noindex` and omits canonical and `og:url`. */
  readonly noindex?: boolean;
}

export const DEFAULT_DESCRIPTION =
  "Caelan Ross is a Greenfield Full Stack Developer at Boeing in Richmond, BC, building reliable software across greenfield products, modernized legacy systems, and self-hosted infrastructure.";

function formatTitle(pageTitle?: string): string {
  return pageTitle ? `${pageTitle} | ${SITE.name}` : `${SITE.name} | ${SITE.role}`;
}

export const ROUTE_META = {
  home: {
    fileName: "index.html",
    path: "/",
    fullTitle: formatTitle(),
    description: DEFAULT_DESCRIPTION,
  },
  projects: {
    fileName: "projects.html",
    path: "/projects",
    pageTitle: "Projects",
    fullTitle: formatTitle("Projects"),
    description:
      "Professional products, legacy modernizations, and personal self-hosted software projects built by Caelan Ross.",
  },
  skills: {
    fileName: "skills.html",
    path: "/skills",
    pageTitle: "Skills",
    fullTitle: formatTitle("Skills"),
    description:
      "Frontend, backend, database, infrastructure, and delivery skills used by Caelan Ross with explicit years of hands-on experience.",
  },
  contact: {
    fileName: "contact.html",
    path: "/contact",
    pageTitle: "Contact",
    fullTitle: formatTitle("Contact"),
    description:
      "Get in touch with Caelan Ross regarding full-stack engineering roles, legacy modernization, or self-hosted infrastructure.",
  },
  privacy: {
    fileName: "privacy.html",
    path: "/privacy",
    pageTitle: "Privacy",
    fullTitle: formatTitle("Privacy"),
    description:
      "How caelanross.netlify.app handles cookieless analytics, contact form submissions, hosting logs, and visitor privacy.",
  },
  notFound: {
    fileName: "404.html",
    pageTitle: "Page not found",
    fullTitle: formatTitle("Page not found"),
    description: "The requested page could not be found on caelanross.netlify.app.",
    noindex: true,
  },
} as const satisfies Record<string, RouteMeta>;

export const STATIC_SUBPAGE_ROUTES: readonly RouteMeta[] = [
  ROUTE_META.projects,
  ROUTE_META.skills,
  ROUTE_META.contact,
  ROUTE_META.privacy,
  ROUTE_META.notFound,
];
