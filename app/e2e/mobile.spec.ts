import { expect, test } from "@playwright/test";
import { analyzeAccessibility, horizontalOverflowPx, waitForFonts } from "./helpers";

test.describe("Mobile experience", () => {
  test("mobile menu toggles accessibly, closes on Escape, and closes after navigation", async ({
    page,
  }) => {
    await page.goto("/");

    const toggle = page.locator(".site-header__toggle");
    const mobileNav = page.getByRole("navigation", { name: "Mobile" });

    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveAccessibleName("Open menu");
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeHidden();
    await expect(page.getByRole("banner").getByRole("link", { name: /résumé/i })).toBeHidden();
    await expect(mobileNav).toBeHidden();

    await toggle.click();

    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(toggle).toHaveAccessibleName("Close menu");
    await expect(mobileNav).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "Home" })).toBeFocused();
    await expect(page.locator("body")).toHaveClass(/menu-open/);

    await page.keyboard.press("Escape");

    await expect(mobileNav).toBeHidden();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
    await expect(page.locator("body")).not.toHaveClass(/menu-open/);

    await toggle.click();
    await expect(mobileNav).toBeVisible();
    await mobileNav.getByRole("link", { name: "Contact" }).click();

    await expect(page).toHaveURL(/\/contact$/);
    await expect(page).toHaveTitle("Contact | Caelan Ross");
    await expect(
      page.getByRole("heading", { level: 1, name: /let's talk/i }),
    ).toBeVisible();
    await expect(mobileNav).toBeHidden();
    await expect(page.locator("body")).not.toHaveClass(/menu-open/);
  });

  for (const path of ["/", "/projects", "/skills", "/contact", "/not-a-real-page"]) {
    test(`${path} fits the mobile viewport without horizontal overflow`, async ({ page }) => {
      await page.goto(path);
      await waitForFonts(page);

      const overflow = await horizontalOverflowPx(page);
      expect(overflow, `${path} overflows the viewport by ${overflow}px`).toBeLessThanOrEqual(0);
    });
  }

  test("mobile home and the open menu have no detectable axe violations", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: /caelan ross/i }),
    ).toBeVisible();

    const closedResults = await analyzeAccessibility(page);
    expect(closedResults.violations, JSON.stringify(closedResults.violations, null, 2)).toEqual(
      [],
    );

    await page.locator(".site-header__toggle").click();
    await expect(page.getByRole("navigation", { name: "Mobile" })).toBeVisible();

    const openResults = await analyzeAccessibility(page);
    expect(openResults.violations, JSON.stringify(openResults.violations, null, 2)).toEqual([]);
  });
});
