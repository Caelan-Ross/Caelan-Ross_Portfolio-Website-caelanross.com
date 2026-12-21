import { useState } from "react";
import type { Project } from "../data/projects";
import "./project-card.css";

interface ProjectCardProps {
  project: Project;
  /** Stable one-based index across the full project list. */
  index: number;
  /** Heading level for the title: `h3` under a section heading on Home, `h2` on the Projects index. */
  headingLevel?: 2 | 3;
}

export default function ProjectCard({ project, index, headingLevel = 3 }: ProjectCardProps) {
  const [open, setOpen] = useState(false);
  const titleId = `project-title-${project.id}`;
  const detailsId = `project-details-${project.id}`;
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article className="project-card" aria-labelledby={titleId}>
      <div className="project-card__top">
        <span className="project-card__index" aria-hidden="true">
          {String(index).padStart(2, "0")}
        </span>
        <span
          className={
            project.status === "Public"
              ? "project-card__badge project-card__badge--public"
              : "project-card__badge"
          }
        >
          {project.status}
        </span>
      </div>

      <Heading className="project-card__title" id={titleId}>
        {project.title}
      </Heading>
      <p className="project-card__meta">
        {project.subtitle} <span aria-hidden="true">·</span> {project.date}
      </p>

      <p className="project-card__overview">{project.overview}</p>

      <ul className="project-card__tech" aria-label={`${project.title} technologies`}>
        {project.tech.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      {(project.details || project.link) && (
        <div className="project-card__actions">
          {project.details && (
            <button
              type="button"
              className="project-card__toggle"
              aria-expanded={open}
              aria-controls={detailsId}
              onClick={() => setOpen((value) => !value)}
            >
              <span className="project-card__toggle-sign" aria-hidden="true">
                {open ? "−" : "+"}
              </span>
              Technical details
            </button>
          )}
          {project.link && (
            <a
              className="project-card__link"
              href={project.link}
              target="_blank"
              rel="noreferrer"
            >
              View repository <span aria-hidden="true">↗</span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          )}
        </div>
      )}

      {project.details && (
        <div id={detailsId} className="project-card__details" hidden={!open}>
          <p>{project.details}</p>
        </div>
      )}
    </article>
  );
}
