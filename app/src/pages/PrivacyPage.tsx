import { SITE } from "../data/site";
import { usePageTitle } from "../lib/usePageTitle";
import "./privacy.css";

interface PolicySection {
  id: string;
  title: string;
  body: string;
}

const POLICY_SECTIONS: readonly PolicySection[] = [
  {
    id: "analytics-and-cookies",
    title: "Cookieless analytics",
    body: "This site uses Cloudflare Web Analytics to measure aggregated page views and performance without setting cookies, using local browser storage, or fingerprinting your browser. No advertising scripts run here, and browsing this site does not build a profile or follow you across the web.",
  },
  {
    id: "contact-form",
    title: "Contact form messages",
    body: `When you submit the contact form, the name, email address, subject, and message you enter are sent to EmailJS (api.emailjs.com) so the message can be delivered to ${SITE.email}. That information is used only to read and reply to your inquiry and is never sold or shared for marketing.`,
  },
  {
    id: "hosting-and-fonts",
    title: "Hosting and fonts",
    body: "This site is hosted on Netlify, which processes standard server access logs (such as IP address, browser type, and requested path) to deliver pages and protect the service. Fonts are loaded from Google Fonts.",
  },
  {
    id: "retention-and-deletion",
    title: "Retention and deletion",
    body: `Messages sent through the contact form or directly by email are kept in my inbox only as long as needed to handle our conversation. To ask what details I hold from a prior message or request deletion, email ${SITE.email}.`,
  },
];

export default function PrivacyPage() {
  usePageTitle("Privacy", {
    path: "/privacy",
    description:
      "How caelanross.netlify.app handles cookieless analytics, contact form submissions, hosting logs, and visitor privacy.",
  });

  return (
    <div className="page privacy-page">
      <header className="container page-head">
        <p className="eyebrow eyebrow--accent">Legal</p>
        <h1 className="page-head__title">
          Privacy <em>policy.</em>
        </h1>
        <p className="page-head__lede">
          How this site handles information when you browse or send a message. Last
          updated December 2026.
        </p>
      </header>

      <div className="container privacy-body">
        <ol className="privacy-list">
          {POLICY_SECTIONS.map((section, index) => (
            <li className="privacy-row" key={section.id}>
              <span className="privacy-row__index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="privacy-row__content">
                <h2 className="privacy-row__title" id={`privacy-${section.id}`}>
                  {section.title}
                </h2>
                <p className="privacy-row__copy">{section.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <p className="privacy-contact">
          Questions about this policy can be sent to{" "}
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
        </p>
      </div>
    </div>
  );
}
