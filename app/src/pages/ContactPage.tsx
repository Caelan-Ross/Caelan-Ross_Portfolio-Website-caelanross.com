import ContactForm from "../components/ContactForm";
import { SITE } from "../data/site";
import { usePageTitle } from "../lib/usePageTitle";
import "./contact.css";

export default function ContactPage() {
  usePageTitle("Contact", {
    path: "/contact",
    description:
      "Get in touch with Caelan Ross regarding full-stack engineering roles, legacy modernization, or self-hosted infrastructure.",
  });

  return (
    <div className="page">
      <header className="container page-head">
        <p className="eyebrow eyebrow--accent">Contact</p>
        <h1 className="page-head__title">
          Let's <em>talk.</em>
        </h1>
        <p className="page-head__lede">
          Have a role, a project, or a problem worth solving? Send a note. I read every
          message.
        </p>
      </header>

      <div className="container contact-layout">
        <aside className="contact-info" aria-label="Contact details">
          <h2 className="contact-info__heading">Get in touch</h2>
          <p className="contact-info__copy">
            Always happy to connect and chat about full-stack work, legacy systems, or
            self-hosted infrastructure.
          </p>

          <dl className="contact-list">
            <div className="contact-list__row">
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </dd>
            </div>
            <div className="contact-list__row">
              <dt>LinkedIn</dt>
              <dd>
                <a href={SITE.linkedin} target="_blank" rel="noreferrer">
                  linkedin.com/in/caelan-ross <span aria-hidden="true">↗</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </dd>
            </div>
            <div className="contact-list__row">
              <dt>GitHub</dt>
              <dd>
                <a href={SITE.github} target="_blank" rel="noreferrer">
                  github.com/Caelan-Ross <span aria-hidden="true">↗</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </dd>
            </div>
            <div className="contact-list__row">
              <dt>Location</dt>
              <dd>{SITE.location}</dd>
            </div>
          </dl>
        </aside>

        <ContactForm />
      </div>
    </div>
  );
}
