import { expect, test } from "@playwright/test";

const CATEGORY_LABELS = [
  "Frontend",
  "Backend",
  "Infrastructure",
  "Networking & Storage",
  "Cloud & Backup",
  "Dev Tools",
  "Dev Practices",
  "AI-Assisted Development",
] as const;

test.describe("Skills page", () => {
  test("shows all eight categories with explicit year values", async ({ page }) => {
    await page.goto("/skills");

    await expect(page).toHaveTitle("Skills | Caelan Ross");
    await expect(
      page.getByRole("heading", { level: 1, name: /skills & tools/i }),
    ).toBeVisible();

    const groups = page.locator(".skill-group");
    await expect(groups).toHaveCount(8);
    for (const label of CATEGORY_LABELS) {
      await expect(page.getByRole("heading", { level: 2, name: label, exact: true })).toBeVisible();
    }

    const rows = page.locator(".skill-row");
    await expect(rows).toHaveCount(46);

    // Every row has an explicit "<n> yr(s)" value rather than a derived date offset.
    const years = await rows.locator("dd").allTextContents();
    expect(years).toHaveLength(46);
    for (const value of years) {
      expect(value).toMatch(/^\d+ yrs?$/);
    }

    const frontend = page.getByRole("region", { name: "Frontend" });
    await expect(frontend.locator(".skill-row").filter({ hasText: "TypeScript" })).toContainText(
      "4 yrs",
    );
    await expect(frontend.locator(".skill-row").filter({ hasText: "Tailwind" })).toContainText(
      "1 yr",
    );

    const ai = page.getByRole("region", { name: "AI-Assisted Development" });
    await expect(ai.locator(".skill-row")).toHaveCount(2);
    await expect(ai.locator(".skill-row").filter({ hasText: "Claude" })).toContainText("1 yr");

    const practices = page.getByRole("region", { name: "Dev Practices" });
    await expect(practices.locator(".skill-row")).toHaveCount(6);
    await expect(
      practices.locator(".skill-row").filter({ hasText: "Code Reviews" }),
    ).toContainText("4 yrs");
  });
});
