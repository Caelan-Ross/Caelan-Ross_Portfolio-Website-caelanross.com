import { expect, test } from "@playwright/test";

const ALL_TITLES = [
  "Job Application Status AI Classifier",
  "Pre-Authorized Credit Modernization",
  "Self-Hosted Homelab Infrastructure",
  "Platinum Appearance Service Plan",
  "Protection Product Cost Sheets",
  "Capstone Project",
  "Monthly Report Generator",
] as const;

const PROFESSIONAL_TITLES = [
  "Pre-Authorized Credit Modernization",
  "Platinum Appearance Service Plan",
  "Protection Product Cost Sheets",
  "Monthly Report Generator",
] as const;

const PERSONAL_TITLES = [
  "Job Application Status AI Classifier",
  "Self-Hosted Homelab Infrastructure",
  "Capstone Project",
] as const;

async function projectTitles(page: import("@playwright/test").Page) {
  return page.getByRole("article").getByRole("heading", { level: 2 }).allTextContents();
}

test.describe("Projects page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/projects");
  });

  test("lists all seven projects in order with the All filter pressed", async ({ page }) => {
    await expect(page).toHaveTitle("Projects | Caelan Ross");
    await expect(
      page.getByRole("heading", { level: 1, name: /selected work/i }),
    ).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(7);
    expect(await projectTitles(page)).toEqual([...ALL_TITLES]);

    const all = page.getByRole("button", { name: /^All/ });
    const professional = page.getByRole("button", { name: /^Professional/ });
    const personal = page.getByRole("button", { name: /^Personal/ });
    await expect(all).toHaveAttribute("aria-pressed", "true");
    await expect(professional).toHaveAttribute("aria-pressed", "false");
    await expect(personal).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByRole("status")).toHaveText("Showing 7 of 7 projects");
  });

  test("filters to the four professional projects and back to all", async ({ page }) => {
    const professional = page.getByRole("button", { name: /^Professional/ });
    await professional.click();

    await expect(professional).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: /^All/ })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(page.getByRole("article")).toHaveCount(4);
    expect(await projectTitles(page)).toEqual([...PROFESSIONAL_TITLES]);
    await expect(page.getByRole("status")).toHaveText("Showing 4 of 7 projects");

    await page.getByRole("button", { name: /^All/ }).click();
    await expect(page.getByRole("article")).toHaveCount(7);
    await expect(page.getByRole("status")).toHaveText("Showing 7 of 7 projects");
  });

  test("filters to the three personal projects and keeps stable project indices", async ({
    page,
  }) => {
    await page.getByRole("button", { name: /^Personal/ }).click();

    await expect(page.getByRole("article")).toHaveCount(3);
    expect(await projectTitles(page)).toEqual([...PERSONAL_TITLES]);
    await expect(page.getByRole("status")).toHaveText("Showing 3 of 7 projects");

    const homelab = page
      .getByRole("article")
      .filter({ has: page.getByRole("heading", { name: "Self-Hosted Homelab Infrastructure" }) });
    await expect(homelab).toContainText("03");
  });

  test("expands and collapses technical details per project", async ({ page }) => {
    const card = page
      .getByRole("article")
      .filter({ has: page.getByRole("heading", { name: "Job Application Status AI Classifier" }) });
    const toggle = card.getByRole("button", { name: /technical details/i });
    const details = card.locator(".project-card__details");

    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(details).toBeHidden();

    await toggle.click();

    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(details).toBeVisible();
    await expect(details).toContainText("n8n pipeline runs IMAP inbox");

    await toggle.click();

    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(details).toBeHidden();
  });

  test("links only the two public repositories and never an internal project", async ({
    page,
  }) => {
    const repoLinks = page.getByRole("link", { name: /view repository/i });
    await expect(repoLinks).toHaveCount(2);

    await expect(repoLinks.nth(0)).toHaveAttribute(
      "href",
      "https://github.com/Caelan-Ross/job-application-status-ai",
    );
    await expect(repoLinks.nth(0)).toHaveAttribute("target", "_blank");
    await expect(repoLinks.nth(0)).toHaveAttribute("rel", /noreferrer/);
    await expect(repoLinks.nth(1)).toHaveAttribute(
      "href",
      "https://github.com/Caelan-Ross/FSWD-Capstone-Project",
    );

    const homelab = page
      .getByRole("article")
      .filter({ has: page.getByRole("heading", { name: "Self-Hosted Homelab Infrastructure" }) });
    await expect(homelab.getByRole("link")).toHaveCount(0);
    await expect(homelab.getByText("Internal")).toBeVisible();
  });
});
