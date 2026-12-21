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
    ["/projects", /selected work/i, "Projects | Caelan Ross", "https://caelanross.netlify.app/projects"],
    ["/skills", /skills & tools/i, "Skills | Caelan Ross", "https://caelanross.netlify.app/skills"],
    ["/contact", /let's talk/i, "Contact | Caelan Ross", "https://caelanross.netlify.app/contact"],
    ["/privacy", /privacy policy/i, "Privacy | Caelan Ross", "https://caelanross.netlify.app/privacy"],
  ])("renders %s with its own title and canonical URL", async (path, heading, title, canonical) => {
    renderAt(path);
    expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(title));
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });

  it("renders the 404 page for an unknown route and marks it noindex", async () => {
    renderAt("/this-page-does-not-exist");
    expect(
      await screen.findByRole("heading", { level: 1, name: /page not found/i }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Page not found | Caelan Ross");
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex",
    );
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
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
