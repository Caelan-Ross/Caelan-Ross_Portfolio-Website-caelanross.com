import { SKILL_CATEGORIES, formatYears } from "../data/skills";
import { usePageTitle } from "../lib/usePageTitle";
import "./skills.css";

export default function SkillsPage() {
  usePageTitle("Skills", {
    path: "/skills",
    description:
      "Frontend, backend, database, infrastructure, and delivery skills used by Caelan Ross with explicit years of hands-on experience.",
  });

  return (
    <div className="page">
      <header className="container page-head">
        <p className="eyebrow eyebrow--accent">Capabilities</p>
        <h1 className="page-head__title">
          Skills &amp; <em>tools.</em>
        </h1>
        <p className="page-head__lede">
          The stack I reach for across frontend, backend, infrastructure, and delivery,
          with years of hands-on experience.
        </p>
      </header>

      <div className="container skills-grid">
        {SKILL_CATEGORIES.map((category, index) => (
          <section
            className="skill-group"
            key={category.id}
            aria-labelledby={`skill-${category.id}`}
          >
            <div className="skill-group__head">
              <span className="skill-group__index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h2 className="skill-group__title" id={`skill-${category.id}`}>
                {category.label}
              </h2>
            </div>
            <dl className="skill-list">
              {category.skills.map((skill) => (
                <div className="skill-row" key={skill.name}>
                  <dt>{skill.name}</dt>
                  <dd>{formatYears(skill.years)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
