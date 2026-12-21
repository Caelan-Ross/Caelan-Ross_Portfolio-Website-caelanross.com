import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import stripTrailingSlash from "../../netlify/edge-functions/strip-trailing-slash";
import { ROUTE_META, STATIC_SUBPAGE_ROUTES } from "../data/routes";
import { renderRouteHtml } from "./routeHtml";

const BASE_HTML = readFileSync(resolve(process.cwd(), "index.html"), "utf8");

describe("renderRouteHtml", () => {
  it.each([
    ROUTE_META.projects,
    ROUTE_META.skills,
    ROUTE_META.contact,
    ROUTE_META.privacy,
  ])("rewrites static metadata for $fileName", (route) => {
    const html = renderRouteHtml(BASE_HTML, route);
    const expectedUrl = `https://caelanross.netlify.app${route.path}`;

    expect(html).toContain(`<title>${route.fullTitle}</title>`);
    expect(html).toContain(`<meta name="description" content="${route.description}" />`);
    expect(html).toContain(`<link rel="canonical" href="${expectedUrl}" />`);
    expect(html).toContain(`<meta property="og:title" content="${route.fullTitle}" />`);
    expect(html).toContain(`<meta property="og:description" content="${route.description}" />`);
    expect(html).toContain(`<meta property="og:url" content="${expectedUrl}" />`);
    expect(html).toContain(`<meta name="twitter:title" content="${route.fullTitle}" />`);
    expect(html).toContain(
      `<meta name="twitter:description" content="${route.description}" />`,
    );
    expect(html).not.toContain('meta name="robots"');
  });

  it("emits noindex and strips canonical and og:url for 404.html", () => {
    const html = renderRouteHtml(BASE_HTML, ROUTE_META.notFound);

    expect(html).toContain(`<title>${ROUTE_META.notFound.fullTitle}</title>`);
    expect(html).toContain('<meta name="robots" content="noindex" />');
    expect(html).not.toContain('rel="canonical"');
    expect(html).not.toContain('property="og:url"');
  });

  it("covers every static subpage route without em dashes or semicolons in titles or descriptions", () => {
    expect(STATIC_SUBPAGE_ROUTES.map((route) => route.fileName)).toEqual([
      "projects.html",
      "skills.html",
      "contact.html",
      "privacy.html",
      "404.html",
    ]);

    for (const route of STATIC_SUBPAGE_ROUTES) {
      expect(route.fullTitle).not.toMatch(/[\u2014;]/);
      expect(route.description).not.toMatch(/[\u2014;]/);
    }
  });

  it("escapes HTML special characters in titles and descriptions", () => {
    const html = renderRouteHtml(BASE_HTML, {
      fileName: "custom.html",
      path: "/custom",
      fullTitle: 'R&D "Notes" <Test>',
      description: 'Notes & "quotes" <safe>',
    });

    expect(html).toContain("<title>R&amp;D \"Notes\" &lt;Test&gt;</title>");
    expect(html).toContain(
      '<meta name="description" content="Notes &amp; &quot;quotes&quot; &lt;safe&gt;" />',
    );
  });
});

describe("stripTrailingSlash Netlify edge function", () => {
  it("301-redirects trailing-slash paths while preserving query strings", () => {
    const response = stripTrailingSlash(
      new Request("https://caelanross.netlify.app/projects/?tab=personal"),
    );

    expect(response).toBeInstanceOf(Response);
    expect(response?.status).toBe(301);
    expect(response?.headers.get("location")).toBe(
      "https://caelanross.netlify.app/projects?tab=personal",
    );
  });

  it("passes through root and non-trailing-slash paths untouched", () => {
    expect(stripTrailingSlash(new Request("https://caelanross.netlify.app/"))).toBeUndefined();
    expect(
      stripTrailingSlash(new Request("https://caelanross.netlify.app/projects")),
    ).toBeUndefined();
  });
});
