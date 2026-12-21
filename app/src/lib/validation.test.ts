import { describe, expect, it } from "vitest";
import { CONTACT_LIMITS, validateContact, type ContactValues } from "./validation";

const VALID: ContactValues = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  subject: "Hello",
  message: "I would like to talk about a contract role.",
};

describe("validateContact", () => {
  it("accepts a complete valid message", () => {
    expect(validateContact(VALID)).toEqual({});
  });

  it("requires every field", () => {
    const errors = validateContact({ name: "", email: "", subject: "", message: "" });
    expect(errors).toEqual({
      name: "Please enter your name.",
      email: "Please enter your email address.",
      subject: "Please enter a subject.",
      message: "Please enter a message.",
    });
  });

  it("treats whitespace-only values as empty", () => {
    const errors = validateContact({ name: "  ", email: " ", subject: "\t", message: "\n" });
    expect(errors.name).toBe("Please enter your name.");
    expect(errors.email).toBe("Please enter your email address.");
    expect(errors.subject).toBe("Please enter a subject.");
    expect(errors.message).toBe("Please enter a message.");
  });

  it.each(["plain", "no@tld", "a@b.c", "spaces in@example.com", "@example.com"])(
    "rejects malformed email %s",
    (email) => {
      expect(validateContact({ ...VALID, email }).email).toBe(
        "Please enter a valid email address.",
      );
    },
  );

  it("requires a message of at least 10 characters", () => {
    expect(validateContact({ ...VALID, message: "too short" }).message).toBe(
      "Message must be at least 10 characters.",
    );
    expect(validateContact({ ...VALID, message: "long enough" })).toEqual({});
  });

  it("enforces maximum lengths", () => {
    expect(validateContact({ ...VALID, name: "a".repeat(CONTACT_LIMITS.name + 1) }).name).toMatch(
      /80 characters/,
    );
    expect(
      validateContact({ ...VALID, subject: "a".repeat(CONTACT_LIMITS.subject + 1) }).subject,
    ).toMatch(/120 characters/);
    expect(
      validateContact({ ...VALID, message: "a".repeat(CONTACT_LIMITS.message + 1) }).message,
    ).toMatch(/4000 characters/);
    expect(
      validateContact({
        ...VALID,
        email: `${"a".repeat(CONTACT_LIMITS.email)}@example.com`,
      }).email,
    ).toBe("Please enter a valid email address.");
  });
});
