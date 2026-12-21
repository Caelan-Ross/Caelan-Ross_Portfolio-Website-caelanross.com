import { Link } from "react-router-dom";
import { usePageTitle } from "../lib/usePageTitle";
import "./not-found.css";

export default function NotFoundPage() {
  usePageTitle("Page not found", {
    noindex: true,
    description: "The requested page could not be found on caelanross.netlify.app.",
  });

  return (
    <section className="not-found container" aria-labelledby="not-found-title">
      <p className="eyebrow eyebrow--accent">Error 404</p>
      <h1 className="not-found__title" id="not-found-title">
        Page not <em>found.</em>
      </h1>
      <p className="not-found__copy">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link className="btn btn--primary" to="/">
        Return home <span className="btn__arrow" aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
