import { Link } from "react-router-dom";
import { SITE } from "../data/site";
import "./site-footer.css";

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__cta">
          <p className="eyebrow">Next</p>
          <h2 className="site-footer__headline">
            Let's build something <em>durable.</em>
          </h2>
          <a className="site-footer__email" href={`mailto:${SITE.email}`}>
            {SITE.email} <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="site-footer__bar">
          <p className="site-footer__copy">
            © {year} {SITE.name} · {SITE.location}
          </p>
          <ul className="site-footer__links">
            <li>
              <a href={SITE.github} target="_blank" rel="noreferrer">
                GitHub <span aria-hidden="true">↗</span>
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={SITE.linkedin} target="_blank" rel="noreferrer">
                LinkedIn <span aria-hidden="true">↗</span>
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={SITE.resumeUrl} target="_blank" rel="noreferrer">
                Résumé <span aria-hidden="true">↗</span>
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={SITE.repoUrl} target="_blank" rel="noreferrer">
                Source <span aria-hidden="true">↗</span>
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <Link to="/privacy">Privacy</Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
