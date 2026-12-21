import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactEmailError, EMAILJS_ENDPOINT, sendContactEmail } from "./email";

const PAYLOAD = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  subject: "Hello",
  message: "A message long enough to pass validation.",
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("sendContactEmail", () => {
  it("posts the documented EmailJS payload", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("OK", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await sendContactEmail(PAYLOAD);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(EMAILJS_ENDPOINT);
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "Content-Type": "application/json" });
    expect(init.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(String(init.body))).toEqual({
      service_id: "service_am3pm6d",
      template_id: "template_zt0o7i3",
      user_id: "DwHZcS0TXC7xPA8xH",
      template_params: {
        name: PAYLOAD.name,
        email: PAYLOAD.email,
        subject: PAYLOAD.subject,
        message: PAYLOAD.message,
      },
    });
  });

  it("throws a ContactEmailError carrying the response status on failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("nope", { status: 503 })),
    );

    const error = await sendContactEmail(PAYLOAD).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ContactEmailError);
    expect((error as ContactEmailError).status).toBe(503);
  });

  it("wraps network failures in a ContactEmailError", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    const error = await sendContactEmail(PAYLOAD).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ContactEmailError);
    expect((error as ContactEmailError).status).toBeUndefined();
    expect((error as Error).cause).toBeInstanceOf(TypeError);
  });
});
