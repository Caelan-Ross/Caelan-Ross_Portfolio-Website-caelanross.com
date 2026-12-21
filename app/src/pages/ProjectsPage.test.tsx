import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { PROJECTS } from "../data/projects";
import ProjectsPage from "./ProjectsPage";

function renderPage() {
  return render(
    <MemoryRouter>
      <ProjectsPage />
    </MemoryRouter>,
  );
}

describe("ProjectsPage", () => {
  it("renders every project by default with the All filter pressed", () => {
    renderPage();

    expect(
      screen.getByRole("heading", { level: 1, name: /selected work/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(PROJECTS.length);
    expect(screen.getByRole("button", { name: /all/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("status")).toHaveTextContent("Showing 7 of 7 projects");
    expect(document.title).toBe("Projects — Caelan Ross");
  });

  it("filters to professional projects", async () => {
    const user = userEvent.setup();
    renderPage();

    const professional = screen.getByRole("button", { name: /professional/i });
    await user.click(professional);

    expect(professional).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /all/i })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getAllByRole("article")).toHaveLength(4);
    expect(screen.getByRole("status")).toHaveTextContent("Showing 4 of 7 projects");
    expect(screen.getByText("Platinum Appearance Service Plan")).toBeInTheDocument();
    expect(screen.queryByText("Job Application Status AI Classifier")).not.toBeInTheDocument();
  });

  it("filters to personal projects and back to all", async () => {
    const user = userEvent.setup();
    renderPage();

    const personal = screen.getByRole("button", { name: /personal/i });
    await user.click(personal);

    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getByRole("status")).toHaveTextContent("Showing 3 of 7 projects");
    expect(screen.getByText("Self-Hosted Homelab Infrastructure")).toBeInTheDocument();
    expect(screen.queryByText("Monthly Report Generator")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /all/i }));
    expect(screen.getAllByRole("article")).toHaveLength(7);
  });

  it("keeps stable project indices across filters", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: /personal/i }));
    const homelabCard = screen
      .getByText("Self-Hosted Homelab Infrastructure")
      .closest("article")!;
    // Self-Hosted Homelab is the third project in the full list.
    expect(homelabCard.textContent).toContain("03");
  });
});
