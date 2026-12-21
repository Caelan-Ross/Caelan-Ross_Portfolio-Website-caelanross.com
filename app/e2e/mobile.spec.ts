import { expect, test } from "@playwright/test";
import { analyzeAccessibility, horizontalOverflowPx, waitForFonts } from "./helpers";

test.describe("Mobile experience", () => {
  test("mobile menu opens full-height below header without clipping any link or footer item", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForFonts(page);

    const toggle = page.locator(".site-header__toggle");
    const menu = page.locator("#mobile-menu");
    const mobileNav = page.getByRole("navigation", { name: "Mobile" });

    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveAccessibleName("Open menu");
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeHidden();
    await expect(page.getByRole("banner").getByRole("link", { name: /résumé/i })).toBeHidden();
    await expect(menu).toBeHidden();

    await toggle.click();

    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(toggle).toHaveAccessibleName("Close menu");
    await expect(menu).toBeVisible();
    await expect(mobileNav).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "Home" })).toBeFocused();
    await expect(page.locator("body")).toHaveClass(/menu-open/);

    // Verify the menu is not collapsed by the header's backdrop-filter containing block
    // and fills the full viewport below the sticky header.
    const geometry = await page.evaluate(() => {
      const header = document.querySelector(".site-header")!.getBoundingClientRect();
      const panel = document.querySelector("#mobile-menu")!.getBoundingClientRect();
      const links = Array.from(document.querySelectorAll(".mobile-menu__link")).map((el) => {
        const r = el.getBoundingClientRect();
        return { text: el.textContent?.trim() ?? "", top: r.top, bottom: r.bottom, height: r.height };
      });
      const footer = document.querySelector(".mobile-menu__footer")!.getBoundingClientRect();
      return {
        viewport: { width: window.innerWidth, height: window.innerHeight },
        header: { top: header.top, bottom: header.bottom, height: header.height },
        panel: {
          top: panel.top,
          bottom: panel.bottom,
          width: panel.width,
          height: panel.height,
        },
        links,
        footer: { top: footer.top, bottom: footer.bottom, height: footer.height },
      };
    });

    expect(Math.round(geometry.header.top)).toBe(0);
    expect(Math.abs(geometry.panel.top - geometry.header.bottom)).toBeLessThanOrEqual(1);
    expect(Math.round(geometry.panel.width)).toBe(geometry.viewport.width);
    expect(geometry.panel.bottom).toBeGreaterThanOrEqual(geometry.viewport.height - 2);
    expect(geometry.panel.height).toBeGreaterThanOrEqual(
      geometry.viewport.height - geometry.header.height - 2,
    );

    expect(geometry.links).toHaveLength(4);
    for (let i = 0; i < geometry.links.length; i += 1) {
      const link = geometry.links[i];
      expect(link.height).toBeGreaterThanOrEqual(44);
      expect(link.top).toBeGreaterThanOrEqual(geometry.panel.top);
      expect(link.bottom).toBeLessThanOrEqual(geometry.panel.bottom);
      if (i > 0) {
        expect(link.top).toBeGreaterThanOrEqual(geometry.links[i - 1].bottom - 1);
      }
    }

    expect(geometry.footer.top).toBeGreaterThanOrEqual(geometry.links[3].bottom);
    expect(geometry.footer.bottom).toBeLessThanOrEqual(geometry.panel.bottom);

    await expect(menu.getByRole("link", { name: /download résumé/i })).toHaveAttribute(
      "href",
      "/resume.pdf",
    );
    await expect(menu.getByRole("link", { name: "caelan.ross@gmail.com" })).toHaveAttribute(
      "href",
      "mailto:caelan.ross@gmail.com",
    );
  });

  test("preserves scroll position and keeps header pinned when opened while scrolled down", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForFonts(page);

    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, 700);
    });
    await expect
      .poll(() => page.evaluate(() => Math.round(window.scrollY)))
      .toBeGreaterThanOrEqual(650);
    const scrollBefore = await page.evaluate(() => Math.round(window.scrollY));

    const toggle = page.locator(".site-header__toggle");
    await toggle.click();
    await expect(page.locator("#mobile-menu")).toBeVisible();

    const openState = await page.evaluate(() => {
      const header = document.querySelector(".site-header")!.getBoundingClientRect();
      const panel = document.querySelector("#mobile-menu")!.getBoundingClientRect();
      return {
        scrollY: Math.round(window.scrollY),
        headerTop: Math.round(header.top),
        panelTop: Math.round(panel.top),
        panelBottom: Math.round(panel.bottom),
        viewportHeight: window.innerHeight,
      };
    });

    expect(openState.scrollY).toBe(scrollBefore);
    expect(openState.headerTop).toBe(0);
    expect(openState.panelTop).toBe(64);
    expect(openState.panelBottom).toBeGreaterThanOrEqual(openState.viewportHeight - 2);

    // Clicking the X toggle button closes the menu and keeps scroll position intact.
    await toggle.click();
    await expect(page.locator("#mobile-menu")).toBeHidden();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("body")).not.toHaveClass(/menu-open/);

    const scrollAfter = await page.evaluate(() => Math.round(window.scrollY));
    expect(scrollAfter).toBe(scrollBefore);
  });

  test("closes via Escape, active route click, brand click, and cross-page navigation", async ({
    page,
  }) => {
    await page.goto("/");

    const toggle = page.locator(".site-header__toggle");
    const mobileNav = page.getByRole("navigation", { name: "Mobile" });

    // Escape closes and returns focus to toggle.
    await toggle.click();
    await expect(mobileNav).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(mobileNav).toBeHidden();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
    await expect(page.locator("body")).not.toHaveClass(/menu-open/);

    // Clicking the already-active Home link closes the menu.
    await toggle.click();
    await expect(mobileNav).toBeVisible();
    await mobileNav.getByRole("link", { name: "Home" }).click();
    await expect(mobileNav).toBeHidden();
    await expect(page.locator("body")).not.toHaveClass(/menu-open/);

    // Clicking the header brand link while already on / closes the menu.
    await toggle.click();
    await expect(mobileNav).toBeVisible();
    await page.getByRole("link", { name: /caelan ross, home/i }).click();
    await expect(mobileNav).toBeHidden();
    await expect(page.locator("body")).not.toHaveClass(/menu-open/);

    // Navigating to another page closes the menu and updates route + active link.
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

  test("closes automatically and releases scroll lock when resized to desktop width", async ({
    page,
  }) => {
    await page.goto("/");
    const toggle = page.locator(".site-header__toggle");
    await toggle.click();
    await expect(page.locator("#mobile-menu")).toBeVisible();
    await expect(page.locator("body")).toHaveClass(/menu-open/);

    await page.setViewportSize({ width: 1280, height: 800 });

    await expect(page.locator("#mobile-menu")).toBeHidden();
    await expect(page.locator("body")).not.toHaveClass(/menu-open/);
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  });

  test("remains scrollable without overlap on short landscape mobile viewports", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 667, height: 375 });
    await page.goto("/");
    await waitForFonts(page);

    await page.locator(".site-header__toggle").click();
    const menu = page.locator("#mobile-menu");
    await expect(menu).toBeVisible();

    const resumeLink = menu.getByRole("link", { name: /download résumé/i });
    await resumeLink.scrollIntoViewIfNeeded();
    await expect(resumeLink).toBeVisible();

    const overlap = await page.evaluate(() => {
      const nav = document.querySelector(".mobile-menu__nav")!.getBoundingClientRect();
      const footer = document.querySelector(".mobile-menu__footer")!.getBoundingClientRect();
      return nav.bottom - footer.top;
    });
    expect(overlap).toBeLessThanOrEqual(0);
  });

  test("traps keyboard focus within header and open mobile menu", async ({ page }) => {
    await page.goto("/");
    await page.locator(".site-header__toggle").click();
    await expect(page.locator("#mobile-menu")).toBeVisible();

    for (let i = 0; i < 10; i += 1) {
      await page.keyboard.press("Tab");
      const inOverlay = await page.evaluate(() => {
        const active = document.activeElement;
        return Boolean(
          active &&
            (active.closest(".site-header") || active.closest("#mobile-menu")),
        );
      });
      expect(inOverlay).toBe(true);
    }
  });

  for (const path of ["/", "/projects", "/skills", "/contact", "/privacy", "/not-a-real-page"]) {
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
