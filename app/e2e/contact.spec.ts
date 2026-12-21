import { expect, test, type Page, type Route } from "@playwright/test";

const EMAILJS_ROUTE = "https://api.emailjs.com/**";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

async function handlePreflight(route: Route): Promise<boolean> {
  if (route.request().method() !== "OPTIONS") return false;
  await route.fulfill({ status: 204, headers: CORS_HEADERS });
  return true;
}

async function fillValidForm(page: Page) {
  await page.getByLabel("Name").fill("  Ada Lovelace  ");
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByLabel("Subject").fill("Contract role");
  await page.getByLabel("Message").fill("I would like to talk about a contract role.");
}

test.describe("Contact page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/contact");
  });

  test("shows contact details and an enabled empty form", async ({ page }) => {
    await expect(page).toHaveTitle("Contact | Caelan Ross");
    await expect(
      page.getByRole("heading", { level: 1, name: /let's talk/i }),
    ).toBeVisible();

    const contactInfo = page.getByRole("complementary", { name: "Contact details" });
    await expect(contactInfo.getByRole("link", { name: "caelan.ross@gmail.com" })).toHaveAttribute(
      "href",
      "mailto:caelan.ross@gmail.com",
    );
    await expect(
      contactInfo.getByRole("link", { name: /linkedin\.com\/in\/caelan-ross/i }),
    ).toHaveAttribute("href", "https://www.linkedin.com/in/caelan-ross");
    await expect(contactInfo.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(
      contactInfo.getByRole("link", { name: /github\.com\/Caelan-Ross/i }),
    ).toHaveAttribute("href", "https://github.com/Caelan-Ross");
    await expect(contactInfo.getByText("Richmond, BC")).toBeVisible();

    await expect(page.getByLabel("Name")).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Subject")).toBeVisible();
    await expect(page.getByLabel("Message")).toBeVisible();
    await expect(page.getByRole("button", { name: /send message/i })).toBeEnabled();
  });

  test("blocks empty submission, shows inline errors, and focuses the first invalid field", async ({
    page,
  }) => {
    let emailRequests = 0;
    await page.route(EMAILJS_ROUTE, async (route) => {
      emailRequests += 1;
      await route.abort();
    });

    await page.getByRole("button", { name: /send message/i }).click();

    await expect(page.getByText("Please enter your name.")).toBeVisible();
    await expect(page.getByText("Please enter your email address.")).toBeVisible();
    await expect(page.getByText("Please enter a subject.")).toBeVisible();
    await expect(page.getByText("Please enter a message.")).toBeVisible();

    const name = page.getByLabel("Name");
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toHaveAccessibleDescription("Please enter your name.");
    await expect(name).toBeFocused();

    // Editing a field clears only that field's error and ARIA invalid state.
    await name.fill("Ada");
    await expect(page.getByText("Please enter your name.")).toBeHidden();
    await expect(name).not.toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Please enter your email address.")).toBeVisible();

    expect(emailRequests).toBe(0);
  });

  test("rejects an invalid email and a too-short message without sending", async ({ page }) => {
    let emailRequests = 0;
    await page.route(EMAILJS_ROUTE, async (route) => {
      emailRequests += 1;
      await route.abort();
    });

    await page.getByLabel("Name").fill("Ada");
    await page.getByLabel("Email").fill("not-an-email");
    await page.getByLabel("Subject").fill("Hello");
    await page.getByLabel("Message").fill("too short");
    await page.getByRole("button", { name: /send message/i }).click();

    await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
    await expect(page.getByText("Message must be at least 10 characters.")).toBeVisible();
    await expect(page.getByLabel("Email")).toBeFocused();
    await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Message")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Please enter your name.")).toHaveCount(0);
    await expect(page.getByText("Please enter a subject.")).toHaveCount(0);

    expect(emailRequests).toBe(0);
  });

  test("posts the documented EmailJS payload, disables while sending, and confirms success", async ({
    page,
  }) => {
    let payload: unknown;
    let releaseResponse!: () => void;
    const responseGate = new Promise<void>((resolve) => {
      releaseResponse = resolve;
    });
    let markRequestReceived!: () => void;
    const requestReceived = new Promise<void>((resolve) => {
      markRequestReceived = resolve;
    });

    await page.route(EMAILJS_ROUTE, async (route) => {
      if (await handlePreflight(route)) return;

      payload = route.request().postDataJSON();
      markRequestReceived();
      await responseGate;
      await route.fulfill({
        status: 200,
        contentType: "text/plain",
        headers: CORS_HEADERS,
        body: "OK",
      });
    });

    await fillValidForm(page);
    await page.getByRole("button", { name: /send message/i }).click();

    const sendingButton = page.getByRole("button", { name: /sending/i });
    await expect(sendingButton).toBeDisabled();
    await requestReceived;

    releaseResponse();

    const status = page.getByRole("status");
    await expect(status).toContainText("Message sent");
    expect(payload).toEqual({
      service_id: "service_am3pm6d",
      template_id: "template_zt0o7i3",
      user_id: "DwHZcS0TXC7xPA8xH",
      template_params: {
        name: "Ada Lovelace",
        email: "ada@example.com",
        subject: "Contract role",
        message: "I would like to talk about a contract role.",
      },
    });

    await expect(page.getByLabel("Name")).toHaveValue("");
    await expect(page.getByLabel("Email")).toHaveValue("");
    await expect(page.getByLabel("Subject")).toHaveValue("");
    await expect(page.getByLabel("Message")).toHaveValue("");
    await expect(page.getByRole("button", { name: /send message/i })).toBeEnabled();
  });

  test("shows an error alert, preserves the message, and clears the alert on edit", async ({
    page,
  }) => {
    await page.route(EMAILJS_ROUTE, async (route) => {
      if (await handlePreflight(route)) return;
      await route.fulfill({
        status: 503,
        contentType: "text/plain",
        headers: CORS_HEADERS,
        body: "Service unavailable",
      });
    });

    await page.getByLabel("Name").fill("Ada Lovelace");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByLabel("Subject").fill("Contract role");
    await page.getByLabel("Message").fill("I would like to talk about a contract role.");
    await page.getByRole("button", { name: /send message/i }).click();

    const alert = page.getByRole("alert");
    await expect(alert).toContainText(/something went wrong while sending your message/i);
    await expect(page.getByLabel("Name")).toHaveValue("Ada Lovelace");
    await expect(page.getByLabel("Message")).toHaveValue(
      "I would like to talk about a contract role.",
    );
    await expect(page.getByRole("button", { name: /send message/i })).toBeEnabled();
    await expect(page.getByRole("status")).toHaveCount(0);

    await page.getByLabel("Subject").fill("Contract role!");
    await expect(alert).toHaveCount(0);
  });
});
