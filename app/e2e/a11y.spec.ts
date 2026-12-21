import { expect, test } from "@playwright/test";
import { analyzeAccessibility, waitForFonts } from "./helpers";

const PAGES = [
  { path: "/", heading: /caelan ross/i },
  { path: "/projects", heading: /selected work/i },
  { path: "/skills", heading: /skills & tools/i },
  { path: "/contact", heading: /let's talk/i },
  { path: "/not-a-real-page", heading: /page not found/i },
] as const;

test.describe("Accessibility (axe)", () => {
  for (const { path, heading } of PAGES) {
    test(`${path} has no detectable violations`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
      await waitForFonts(page);

      const results = await analyzeAccessibility(page);
      expect(
        results.violations,
        JSON.stringify(results.violations, null, 2),
      ).toEqual([]);
    });
  }

  test("expanded project details on /projects have no detectable violations", async ({
    page,
  }) => {
    await page.goto("/projects");
    await expect(page.getByRole("article")).toHaveCount(7);

    const toggle = page.getByRole("button", { name: /technical details/i }).first();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");

    const results = await analyzeAccessibility(page);
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
});
