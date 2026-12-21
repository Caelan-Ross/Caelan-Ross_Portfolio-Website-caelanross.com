import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { SITE } from "../data/site";
import { sendContactEmail } from "../lib/email";
import {
  CONTACT_LIMITS,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from "../lib/validation";
import "./contact-form.css";

const EMPTY_VALUES: ContactValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const FIELD_ORDER: readonly ContactField[] = ["name", "email", "subject", "message"];

export const SUBMIT_COOLDOWN_MS = 30_000;

type Status = "idle" | "sending" | "success" | "error" | "cooldown";

export default function ContactForm() {
  const [values, setValues] = useState<ContactValues>(EMPTY_VALUES);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");

  const lastSentAtRef = useRef<number | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const updateField =
    (field: ContactField) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { value } = event.target;
      setValues((current) => ({ ...current, [field]: value }));
      setErrors((current) => {
        if (!current[field]) return current;
        const next = { ...current };
        delete next[field];
        return next;
      });
      if (status === "success" || status === "error" || status === "cooldown") {
        setStatus("idle");
      }
    };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    // Silent honeypot trap: automated bots that fill hidden fields get a fake success
    // response without triggering an EmailJS request.
    if (honeypot.trim().length > 0) {
      setValues(EMPTY_VALUES);
      setHoneypot("");
      setErrors({});
      setStatus("success");
      return;
    }

    const nextErrors = validateContact(values);
    setErrors(nextErrors);

    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      const refs = {
        name: nameRef,
        email: emailRef,
        subject: subjectRef,
        message: messageRef,
      } as const;
      refs[firstInvalid].current?.focus();
      return;
    }

    if (
      lastSentAtRef.current !== null &&
      Date.now() - lastSentAtRef.current < SUBMIT_COOLDOWN_MS
    ) {
      setStatus("cooldown");
      return;
    }

    setStatus("sending");
    try {
      await sendContactEmail({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      });
      lastSentAtRef.current = Date.now();
      setValues(EMPTY_VALUES);
      setErrors({});
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  const sending = status === "sending";

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate aria-busy={sending}>
      {status === "success" && (
        <p className="contact-form__status contact-form__status--success" role="status">
          Message sent. Thank you, I'll get back to you soon.
        </p>
      )}
      {status === "error" && (
        <p className="contact-form__status contact-form__status--error" role="alert">
          Something went wrong while sending your message. Please try again, or{" "}
          <a href={`mailto:${SITE.email}`}>email me directly</a>.
        </p>
      )}
      {status === "cooldown" && (
        <p className="contact-form__status contact-form__status--error" role="alert">
          Please wait a moment before sending another message, or{" "}
          <a href={`mailto:${SITE.email}`}>email me directly</a>.
        </p>
      )}

      <div className="contact-form__hp" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      <div className="field">
        <label className="field__label" htmlFor="contact-name">
          Name
        </label>
        <input
          ref={nameRef}
          id="contact-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          maxLength={CONTACT_LIMITS.name}
          className={errors.name ? "field__input is-invalid" : "field__input"}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          value={values.name}
          onChange={updateField("name")}
        />
        {errors.name && (
          <p className="field__error" id="contact-name-error">
            {errors.name}
          </p>
        )}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="contact-email">
          Email
        </label>
        <input
          ref={emailRef}
          id="contact-email"
          name="email"
          type="email"
          required
          inputMode="email"
          autoComplete="email"
          maxLength={CONTACT_LIMITS.email}
          className={errors.email ? "field__input is-invalid" : "field__input"}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          value={values.email}
          onChange={updateField("email")}
        />
        {errors.email && (
          <p className="field__error" id="contact-email-error">
            {errors.email}
          </p>
        )}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="contact-subject">
          Subject
        </label>
        <input
          ref={subjectRef}
          id="contact-subject"
          name="subject"
          type="text"
          required
          maxLength={CONTACT_LIMITS.subject}
          className={errors.subject ? "field__input is-invalid" : "field__input"}
          aria-invalid={errors.subject ? true : undefined}
          aria-describedby={errors.subject ? "contact-subject-error" : undefined}
          value={values.subject}
          onChange={updateField("subject")}
        />
        {errors.subject && (
          <p className="field__error" id="contact-subject-error">
            {errors.subject}
          </p>
        )}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="contact-message">
          Message
        </label>
        <textarea
          ref={messageRef}
          id="contact-message"
          name="message"
          rows={6}
          required
          maxLength={CONTACT_LIMITS.message}
          className={errors.message ? "field__input is-invalid" : "field__input"}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          value={values.message}
          onChange={updateField("message")}
        />
        {errors.message && (
          <p className="field__error" id="contact-message-error">
            {errors.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        className="btn btn--primary contact-form__submit"
        disabled={sending}
      >
        {sending ? "Sending…" : "Send message"}
        {!sending && (
          <span className="btn__arrow" aria-hidden="true">
            →
          </span>
        )}
      </button>

      <p className="contact-form__disclosure">
        Messages are delivered through EmailJS and used only to reply to you. See the{" "}
        <Link to="/privacy">privacy policy</Link>.
      </p>
    </form>
  );
}
