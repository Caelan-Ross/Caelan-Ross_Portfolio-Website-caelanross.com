import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

/** Wait for webfonts so layout and colour-contrast checks use the final typography. */
export async function waitForFonts(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

export async function analyzeAccessibility(page: Page) {
  await waitForFonts(page);
  return new AxeBuilder({ page }).analyze();
}

/** Pixels by which page content exceeds the viewport width (0 or less means no overflow). */
export async function horizontalOverflowPx(page: Page): Promise<number> {
  return page.evaluate(() => {
    const root = document.documentElement;
    return Math.max(root.scrollWidth, document.body.scrollWidth) - root.clientWidth;
  });
}
