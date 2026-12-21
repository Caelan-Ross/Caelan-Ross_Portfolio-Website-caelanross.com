import { describe, expect, it } from "vitest";
import { buildSiteHeadTags, CLOUDFLARE_BEACON_URL } from "./siteHeadTags";

describe("buildSiteHeadTags", () => {
  it("returns no tags when both env vars are unset or whitespace-only", () => {
    expect(buildSiteHeadTags({}, { isProductionBuild: true })).toEqual([]);
    expect(
      buildSiteHeadTags(
        {
          VITE_GOOGLE_SITE_VERIFICATION: "   ",
          VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN: "\t\n ",
        },
        { isProductionBuild: true },
      ),
    ).toEqual([]);
  });

  it("injects Google Search Console verification meta tag into head when configured", () => {
    const tags = buildSiteHeadTags(
      { VITE_GOOGLE_SITE_VERIFICATION: "  verify-token-123  " },
      { isProductionBuild: false },
    );

    expect(tags).toEqual([
      {
        tag: "meta",
        attrs: {
          name: "google-site-verification",
          content: "verify-token-123",
        },
        injectTo: "head",
      },
    ]);
  });

  it("omits Cloudflare Web Analytics beacon during dev builds even when token is set", () => {
    const tags = buildSiteHeadTags(
      { VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN: "cf-token-abc" },
      { isProductionBuild: false },
    );

    expect(tags).toEqual([]);
  });

  it("injects Cloudflare Web Analytics beacon into body on production builds", () => {
    const tags = buildSiteHeadTags(
      { VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN: "  cf-token-abc  " },
      { isProductionBuild: true },
    );

    expect(tags).toEqual([
      {
        tag: "script",
        attrs: {
          defer: true,
          src: CLOUDFLARE_BEACON_URL,
          "data-cf-beacon": JSON.stringify({ token: "cf-token-abc" }),
        },
        injectTo: "body",
      },
    ]);
  });

  it("injects both tags when both env vars are set in a production build", () => {
    const tags = buildSiteHeadTags(
      {
        VITE_GOOGLE_SITE_VERIFICATION: "gsc-xyz",
        VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN: "cf-789",
      },
      { isProductionBuild: true },
    );

    expect(tags).toHaveLength(2);
    expect(tags[0]).toMatchObject({
      tag: "meta",
      attrs: { name: "google-site-verification", content: "gsc-xyz" },
      injectTo: "head",
    });
    expect(tags[1]).toMatchObject({
      tag: "script",
      attrs: {
        defer: true,
        src: CLOUDFLARE_BEACON_URL,
        "data-cf-beacon": '{"token":"cf-789"}',
      },
      injectTo: "body",
    });
  });
});
