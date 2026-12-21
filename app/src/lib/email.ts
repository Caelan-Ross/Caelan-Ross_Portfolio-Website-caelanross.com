export const EMAILJS_ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export class ContactEmailError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number, options?: ErrorOptions) {
    super(message, options);
    this.name = "ContactEmailError";
    this.status = status;
  }
}

const EMAIL_TIMEOUT_MS = 15_000;

/**
 * Sends a contact message through the EmailJS REST API.
 * Template parameter names intentionally match the existing EmailJS template
 * contract: name, email, subject, message.
 */
export async function sendContactEmail(payload: ContactMessage): Promise<void> {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID || "service_am3pm6d";
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "template_zt0o7i3";
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "DwHZcS0TXC7xPA8xH";

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), EMAIL_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(EMAILJS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          name: payload.name,
          email: payload.email,
          subject: payload.subject,
          message: payload.message,
        },
      }),
    });
  } catch (error) {
    throw new ContactEmailError("Could not reach the email service.", undefined, {
      cause: error,
    });
  } finally {
    globalThis.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new ContactEmailError(
      `Email service responded with status ${response.status}.`,
      response.status,
    );
  }
}
