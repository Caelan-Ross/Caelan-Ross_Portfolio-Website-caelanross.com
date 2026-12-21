import { expect, test } from "@playwright/test";
import { waitForFonts } from "./helpers";

const NAV_SECTIONS = [
  { path: "/projects", label: "Projects", heading: /selected work/i, title: "Projects | Caelan Ross" },
  { path: "/skills", label: "Skills", heading: /skills & tools/i, title: "Skills | Caelan Ross" },
  { path: "/contact", label: "Contact", heading: /let's talk/i, title: "Contact | Caelan Ross" },
  {
    path: "/",
    label: "Home",
    heading: /caelan ross/i,
    title: "Caelan Ross | Greenfield Full Stack Developer",
  },
] as const;

test.describe("site navigation and pages", () => {
  test("home presents the hero, about, featured work, all experience, and core skills", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page).toHaveTitle("Caelan Ross | Greenfield Full Stack Developer");
    await expect(
      page.getByRole("heading", { level: 1, name: /caelan ross/i }),
    ).toBeVisible();
    await expect(page.getByText("Greenfield Full Stack Developer · Richmond, BC")).toBeVisible();

    for (const section of ["About", "Selected work", "Experience", "Core skills"]) {
      await expect(page.getByRole("heading", { level: 2, name: section })).toBeVisible();
    }

    // Featured work: two projects pulled from the shared project data.
    const featured = page.getByRole("article");
    await expect(featured).toHaveCount(2);
    await expect(
      page.getByRole("heading", { level: 3, name: "Job Application Status AI Classifier" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 3, name: "Pre-Authorized Credit Modernization" }),
    ).toBeVisible();

    // All three experience entries stay visible on the home page.
    const experience = page.locator(".experience-row");
    await expect(experience).toHaveCount(3);
    await expect(experience.filter({ hasText: "Boeing" })).toContainText(
      "Greenfield Full Stack Developer",
    );
    await expect(experience.filter({ hasText: "Boeing" })).toContainText("Current");
    await expect(experience.filter({ hasText: "First Canadian Insurance Group" })).toContainText(
      "Full Stack Developer",
    );
    await expect(experience.filter({ hasText: "CreativeMITE" })).toContainText(
      "Junior Full Stack Developer",
    );

    // The five core skills remain previewed with a link to the full list.
    await expect(page.locator(".core-skills > li")).toHaveCount(5);
    await expect(page.locator(".core-skills")).toContainText("TypeScript / JavaScript");
    await expect(page.locator(".core-skills")).toContainText("SQL & Databases");
    await expect(page.getByRole("link", { name: /all skills/i })).toHaveAttribute(
      "href",
      "/skills",
    );
  });

  test("primary navigation moves between every page and marks the active link", async ({
    page,
  }) => {
    await page.goto("/");
    const primary = page.getByRole("navigation", { name: "Primary" });

    for (const { path, label, heading, title } of NAV_SECTIONS) {
      await primary.getByRole("link", { name: label, exact: true }).click();

      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page).toHaveTitle(title);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();

      await expect(
        primary.getByRole("link", { name: label, exact: true }),
      ).toHaveAttribute("aria-current", "page");
      await expect(
        primary.getByRole("link", { name: label === "Home" ? "Projects" : "Home", exact: true }),
      ).not.toHaveAttribute("aria-current", "page");
    }

    await page.goBack();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page).toHaveTitle("Contact | Caelan Ross");
  });

  test("exposes document metadata, footer links, and a served resume", async ({ page }) => {
    await page.goto("/");
    await waitForFonts(page);

    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /Greenfield Full Stack Developer at Boeing in Richmond, BC/,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://caelanross.netlify.app/",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "Caelan Ross | Greenfield Full Stack Developer",
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      "https://caelanross.netlify.app/og.png",
    );

    const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
    expect(jsonLd).toBeTruthy();
    expect(JSON.parse(jsonLd ?? "")).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Caelan Ross",
      jobTitle: "Greenfield Full Stack Developer",
      worksFor: { "@type": "Organization", name: "Boeing" },
    });

    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("link", { name: /caelan\.ross@gmail\.com/i })).toHaveAttribute(
      "href",
      "mailto:caelan.ross@gmail.com",
    );
    await expect(footer.getByRole("link", { name: /github/i })).toHaveAttribute(
      "href",
      "https://github.com/Caelan-Ross",
    );
    await expect(footer.getByRole("link", { name: /résumé/i })).toHaveAttribute(
      "href",
      "/resume.pdf",
    );
    await expect(footer.getByRole("link", { name: /source/i })).toHaveAttribute(
      "href",
      "https://github.com/Caelan-Ross/Caelan-Ross_Portfolio-Website-caelanross.com",
    );

    const header = page.getByRole("banner");
    await expect(header.getByRole("link", { name: /résumé/i })).toHaveAttribute(
      "href",
      "/resume.pdf",
    );
    await expect(header.getByRole("link", { name: /résumé/i })).toHaveAttribute(
      "target",
      "_blank",
    );

    const resumeResponse = await page.request.get("/resume.pdf");
    expect(resumeResponse.status()).toBe(200);
    expect(resumeResponse.headers()["content-type"]).toContain("pdf");

    const ogResponse = await page.request.get("/og.png");
    expect(ogResponse.status()).toBe(200);
    expect(ogResponse.headers()["content-type"]).toContain("image/png");
  });

  test("skip link moves keyboard focus to the main content", async ({ page }) => {
    await page.goto("/");
    const skipLink = page.getByRole("link", { name: "Skip to content" });
    await expect(skipLink).toHaveAttribute("href", "#main-content");

    await skipLink.focus();
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/#main-content$/);
    await expect(page.locator("#main-content")).toBeFocused();
  });

  test("unknown routes show a friendly 404 that returns home", async ({ page }) => {
    await page.goto("/this-route-does-not-exist");

    await expect(page).toHaveTitle("Page not found | Caelan Ross");
    await expect(
      page.getByRole("heading", { level: 1, name: /page not found/i }),
    ).toBeVisible();
    await expect(page.getByText(/doesn't exist or has been moved/i)).toBeVisible();

    await page.getByRole("link", { name: /return home/i }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page).toHaveTitle("Caelan Ross | Greenfield Full Stack Developer");
    await expect(
      page.getByRole("heading", { level: 1, name: /caelan ross/i }),
    ).toBeVisible();
  });
});
