import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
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

  it("renders the mobile menu outside the header so backdrop-filter cannot trap fixed positioning", () => {
    renderHeader("/");

    const header = screen.getByRole("banner");
    const mobileMenu = document.getElementById("mobile-menu");
    expect(mobileMenu).not.toBeNull();
    expect(header).not.toContainElement(mobileMenu);
  });

  it("starts with the mobile menu closed and toggles it open and closed accessibly", async () => {
    const user = userEvent.setup();
    renderHeader("/");

    const toggle = getMenuToggle();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument();

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAttribute("aria-label", "Close menu");
    expect(screen.getByRole("banner")).toHaveClass("is-menu-open");
    const mobileNav = screen.getByRole("navigation", { name: "Mobile" });
    expect(mobileNav).toBeInTheDocument();
    expect(document.body).toHaveClass("menu-open");
    expect(within(mobileNav).getByRole("link", { name: /home/i })).toHaveFocus();

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-label", "Open menu");
    expect(screen.getByRole("banner")).not.toHaveClass("is-menu-open");
    expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument();
    expect(document.body).not.toHaveClass("menu-open");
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

  it("closes the mobile menu after navigating to a new route", async () => {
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

  it("closes the mobile menu when clicking the active route link", async () => {
    const user = userEvent.setup();
    renderHeader("/");

    await user.click(getMenuToggle());
    const mobileNav = screen.getByRole("navigation", { name: "Mobile" });
    await user.click(within(mobileNav).getByRole("link", { name: /home/i }));

    expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument();
    expect(document.body).not.toHaveClass("menu-open");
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

  it("closes the mobile menu and releases scroll lock when viewport resizes to desktop", async () => {
    const user = userEvent.setup();
    let changeHandler: ((event: MediaQueryListEvent) => void) | null = null;
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
        changeHandler = listener;
      },
      removeEventListener: vi.fn(),
    }));

    try {
      renderHeader("/");
      await user.click(getMenuToggle());
      expect(screen.getByRole("navigation", { name: "Mobile" })).toBeInTheDocument();
      expect(document.body).toHaveClass("menu-open");

      const { act } = await import("@testing-library/react");
      act(() => {
        changeHandler?.({ matches: true } as MediaQueryListEvent);
      });

      expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument();
      expect(document.body).not.toHaveClass("menu-open");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("cleans up body scroll lock if unmounted while open", async () => {
    const user = userEvent.setup();
    const { unmount } = renderHeader("/");

    await user.click(getMenuToggle());
    expect(document.body).toHaveClass("menu-open");

    unmount();
    expect(document.body).not.toHaveClass("menu-open");
  });
});
