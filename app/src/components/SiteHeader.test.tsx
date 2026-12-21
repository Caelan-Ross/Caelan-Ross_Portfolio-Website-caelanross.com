import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import SiteHeader from "./SiteHeader";

function renderHeader(initialPath = "/") {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <SiteHeader />
    </MemoryRouter>,
  );
}

// jsdom has no layout engine, so stylesheet breakpoints are not evaluated in
// unit tests. CSS is stubbed via Vitest's `css: false`; responsive visibility
// is covered in the Playwright desktop and mobile projects instead.
function getMenuToggle() {
  return screen.getByRole("button", { name: "Open menu" });
}

describe("SiteHeader", () => {
  it("renders primary navigation with the active route marked", () => {
    renderHeader("/projects");

    const primary = screen.getByRole("navigation", { name: "Primary" });
    const projectsLink = screen.getByRole("link", { name: "Projects" });
    expect(primary).toContainElement(projectsLink);
    expect(projectsLink).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: /résumé/i })).toHaveAttribute(
      "href",
      "/resume.pdf",
    );
  });

  it("starts with the mobile menu closed and opens it accessibly", async () => {
    const user = userEvent.setup();
    renderHeader("/");

    const toggle = getMenuToggle();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument();

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAttribute("aria-label", "Close menu");
    const mobileNav = screen.getByRole("navigation", { name: "Mobile" });
    expect(mobileNav).toBeInTheDocument();
    expect(document.body).toHaveClass("menu-open");
    expect(within(mobileNav).getByRole("link", { name: /home/i })).toHaveFocus();
  });

  it("closes the mobile menu on Escape and restores focus to the toggle", async () => {
    const user = userEvent.setup();
    renderHeader("/");

    const toggle = getMenuToggle();
    await user.click(toggle);
    expect(screen.getByRole("navigation", { name: "Mobile" })).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
    expect(document.body).not.toHaveClass("menu-open");
  });

  it("closes the mobile menu after navigating", async () => {
    const user = userEvent.setup();
    renderHeader("/");

    await user.click(getMenuToggle());
    const mobileNav = screen.getByRole("navigation", { name: "Mobile" });
    await user.click(
      Array.from(mobileNav.querySelectorAll("a")).find((link) =>
        link.textContent?.includes("Contact"),
      )!,
    );

    expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument();
    expect(document.body).not.toHaveClass("menu-open");
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("closes the mobile menu when clicking the brand link on the home route", async () => {
    const user = userEvent.setup();
    renderHeader("/");

    await user.click(getMenuToggle());
    expect(screen.getByRole("navigation", { name: "Mobile" })).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /caelan ross, home/i }));

    expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument();
    expect(document.body).not.toHaveClass("menu-open");
  });
});
