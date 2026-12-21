import { Link } from "react-router-dom";
import ProjectCard from "../components/ProjectCard";
import SectionHeading from "../components/SectionHeading";
import { EXPERIENCE } from "../data/experience";
import { FEATURED_PROJECTS, PROJECTS } from "../data/projects";
import { CORE_SKILLS } from "../data/skills";
import { ROUTE_META } from "../data/routes";
import { SITE, DOSSIER } from "../data/site";
import { usePageTitle } from "../lib/usePageTitle";
import "./home.css";

export default function HomePage() {
  usePageTitle(undefined, {
    path: ROUTE_META.home.path,
    description: ROUTE_META.home.description,
  });

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="eyebrow eyebrow--accent hero__eyebrow">
              <span className="status-dot" aria-hidden="true" />
              {SITE.role} · {SITE.location}
            </p>
            <h1 className="hero__title" id="hero-title">
              <span>Caelan</span> <em>Ross</em>
            </h1>
            <p className="hero__lede">{SITE.lede}</p>
            <div className="hero__actions">
              <Link className="btn btn--primary" to="/projects">
                Selected work <span className="btn__arrow" aria-hidden="true">→</span>
              </Link>
              <a className="btn btn--ghost" href={SITE.resumeUrl} target="_blank" rel="noreferrer">
                Download résumé <span aria-hidden="true">↗</span>
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </div>
          </div>

          <aside className="hero__aside" aria-label="At a glance">
            <p className="eyebrow hero__aside-label">At a glance</p>
            <dl className="dossier">
              {DOSSIER.map((item) => (
                <div className="dossier__row" key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      <section className="section" aria-labelledby="about-title">
        <div className="container">
          <SectionHeading index="01" title="About" id="about-title" />
          <div className="about__grid">
            <p className="about__lead">{SITE.about[0]}</p>
            <div className="about__body">
              <p>{SITE.about[1]}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="work-title">
        <div className="container">
          <SectionHeading
            index="02"
            title="Selected work"
            id="work-title"
            action={
              <Link className="section-link" to="/projects">
                All projects <span aria-hidden="true">→</span>
              </Link>
            }
          />
          <div className="card-grid">
            {FEATURED_PROJECTS.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={PROJECTS.indexOf(project) + 1}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="experience" aria-labelledby="experience-title">
        <div className="container">
          <SectionHeading index="03" title="Experience" id="experience-title" />
          <ol className="experience-list">
            {EXPERIENCE.map((item) => (
              <li className="experience-row" key={`${item.company}-${item.role}`}>
                <p className="experience-row__dates">{item.dates}</p>
                <div className="experience-row__body">
                  <h3 className="experience-row__role">
                    {item.role}
                    {item.current ? (
                      <span className="experience-row__current">
                        <span className="status-dot" aria-hidden="true" />
                        Current
                      </span>
                    ) : null}
                  </h3>
                  <p className="experience-row__company">{item.company}</p>
                  <p className="experience-row__summary">{item.summary}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="skills-title">
        <div className="container">
          <SectionHeading
            index="04"
            title="Core skills"
            id="skills-title"
            action={
              <Link className="section-link" to="/skills">
                All skills <span aria-hidden="true">→</span>
              </Link>
            }
          />
          <ol className="core-skills">
            {CORE_SKILLS.map((skill, index) => (
              <li className="core-skill" key={skill.label}>
                <span className="core-skill__index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="core-skill__label">{skill.label}</h3>
                  <p className="core-skill__detail">{skill.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
