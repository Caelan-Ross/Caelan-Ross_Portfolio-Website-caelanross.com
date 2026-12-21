import { useMemo, useState } from "react";
import ProjectCard from "../components/ProjectCard";
import {
  PROJECTS,
  filterProjects,
  type ProjectFilter,
} from "../data/projects";
import { usePageTitle } from "../lib/usePageTitle";
import "./projects.css";

const FILTERS: ReadonlyArray<{ value: ProjectFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "professional", label: "Professional" },
  { value: "personal", label: "Personal" },
];

export default function ProjectsPage() {
  usePageTitle("Projects", {
    path: "/projects",
    description:
      "Professional products, legacy modernizations, and personal self-hosted software projects built by Caelan Ross.",
  });
  const [filter, setFilter] = useState<ProjectFilter>("all");

  const counts = useMemo(
    () => ({
      all: PROJECTS.length,
      professional: PROJECTS.filter((project) => project.category === "professional").length,
      personal: PROJECTS.filter((project) => project.category === "personal").length,
    }),
    [],
  );

  const visibleProjects = useMemo(() => filterProjects(filter), [filter]);

  return (
    <div className="page projects-page">
      <header className="container page-head">
        <p className="eyebrow eyebrow--accent">Portfolio</p>
        <h1 className="page-head__title">
          Selected <em>work.</em>
        </h1>
        <p className="page-head__lede">
          Professional products, personal systems, and the decisions behind them. Open any
          project for implementation details.
        </p>
      </header>

      <div className="container projects-toolbar">
        <div className="filter-bar" role="group" aria-label="Filter projects by category">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={filter === value ? "filter-tab is-active" : "filter-tab"}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {label}
              <span className="filter-tab__count">{counts[value]}</span>
            </button>
          ))}
        </div>
        <p className="projects-count" role="status" aria-live="polite">
          Showing {visibleProjects.length} of {PROJECTS.length} projects
        </p>
      </div>

      <div className="container projects-grid">
        {visibleProjects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={PROJECTS.indexOf(project) + 1}
            headingLevel={2}
          />
        ))}
      </div>
    </div>
  );
}
