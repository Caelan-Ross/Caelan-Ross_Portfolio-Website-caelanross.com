import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PROJECTS } from "../data/projects";
import ProjectCard from "./ProjectCard";

const publicProject = PROJECTS.find((project) => project.id === "job-application-status-ai")!;
const internalProject = PROJECTS.find((project) => project.id === "self-hosted-homelab")!;

describe("ProjectCard", () => {
  it("renders title, metadata, overview, technologies and status", () => {
    render(<ProjectCard project={publicProject} index={1} />);

    expect(
      screen.getByRole("heading", { level: 3, name: publicProject.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Personal project/)).toBeInTheDocument();
    expect(screen.getByText(publicProject.overview)).toBeInTheDocument();
    expect(screen.getByText("Public")).toBeInTheDocument();
    expect(screen.getByText("01")).toBeInTheDocument();

    const techList = screen.getByRole("list", {
      name: `${publicProject.title} technologies`,
    });
    expect(techList.querySelectorAll("li")).toHaveLength(publicProject.tech.length);
    expect(screen.getByText("Qwen3-4B")).toBeInTheDocument();
  });

  it("keeps technical details collapsed until toggled", async () => {
    const user = userEvent.setup();
    render(<ProjectCard project={publicProject} index={1} />);

    const toggle = screen.getByRole("button", { name: /technical details/i });
    const detailsText = publicProject.details!;
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText(detailsText)).not.toBeVisible();

    const controlsId = toggle.getAttribute("aria-controls");
    expect(controlsId).toBeTruthy();

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const region = document.getElementById(controlsId!);
    expect(region).not.toBeNull();
    expect(region).not.toHaveAttribute("hidden");
    expect(screen.getByText(detailsText)).toBeVisible();

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText(detailsText)).not.toBeVisible();
  });

  it("shows a repository link only for public projects", () => {
    const { unmount } = render(<ProjectCard project={publicProject} index={1} />);
    const link = screen.getByRole("link", { name: /view repository/i });
    expect(link).toHaveAttribute("href", publicProject.link);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toContain("noreferrer");
    unmount();

    render(<ProjectCard project={internalProject} index={3} />);
    expect(screen.getByText("Internal")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /view repository/i })).not.toBeInTheDocument();
  });
});
