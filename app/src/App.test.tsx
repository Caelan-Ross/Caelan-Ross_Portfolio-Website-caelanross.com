import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

function renderAt(path: string) {
  window.history.pushState({}, "", path);
  return render(<App />);
}

describe("App routing", () => {
  it("renders the home page at /", async () => {
    renderAt("/");
    expect(
      await screen.findByRole("heading", { level: 1, name: /caelan ross/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Experience" })).toBeInTheDocument();
    expect(document.title).toBe("Caelan Ross | Greenfield Full Stack Developer");
  });

  it.each([
    ["/projects", /selected work/i, "Projects | Caelan Ross"],
    ["/skills", /skills & tools/i, "Skills | Caelan Ross"],
    ["/contact", /let's talk/i, "Contact | Caelan Ross"],
  ])("renders %s with its own title", async (path, heading, title) => {
    renderAt(path);
    expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(title));
  });

  it("renders the 404 page for an unknown route", async () => {
    renderAt("/this-page-does-not-exist");
    expect(
      await screen.findByRole("heading", { level: 1, name: /page not found/i }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Page not found | Caelan Ross");
  });

  it("always renders shared landmarks and a skip link", () => {
    renderAt("/");
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /skip to content/i })).toHaveAttribute(
      "href",
      "#main-content",
    );
  });
});
