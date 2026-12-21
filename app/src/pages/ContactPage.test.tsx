import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { sendContactEmail } from "../lib/email";
import ContactPage from "./ContactPage";

vi.mock("../lib/email", () => ({
  sendContactEmail: vi.fn(),
}));

const sendMock = vi.mocked(sendContactEmail);

beforeEach(() => {
  sendMock.mockReset();
});

function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  return (async () => {
    await user.type(screen.getByLabelText("Name"), "  Ada Lovelace  ");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Subject"), "Contract role");
    await user.type(
      screen.getByLabelText("Message"),
      "I would like to talk about a contract role.",
    );
  })();
}

describe("ContactPage", () => {
  it("renders contact details alongside the form", () => {
    render(<ContactPage />);

    expect(screen.getByRole("heading", { level: 1, name: /let's talk/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "caelan.ross@gmail.com" })).toHaveAttribute(
      "href",
      "mailto:caelan.ross@gmail.com",
    );
    expect(screen.getByRole("link", { name: "+1 (780) 554-8861" })).toHaveAttribute(
      "href",
      "tel:+17805548861",
    );
    expect(screen.getByRole("link", { name: /github\.com\/Caelan-Ross/i })).toHaveAttribute(
      "href",
      "https://github.com/Caelan-Ross",
    );
    expect(screen.getByRole("button", { name: /send message/i })).toBeEnabled();
    expect(document.title).toBe("Contact | Caelan Ross");
  });

  it("validates empty fields, marks them invalid, and focuses the first error", async () => {
    const user = userEvent.setup();
    render(<ContactPage />);

    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(screen.getByText("Please enter your name.")).toBeInTheDocument();
    expect(screen.getByText("Please enter your email address.")).toBeInTheDocument();
    expect(screen.getByText("Please enter a subject.")).toBeInTheDocument();
    expect(screen.getByText("Please enter a message.")).toBeInTheDocument();

    const name = screen.getByLabelText("Name");
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription("Please enter your name.");
    expect(name).toHaveFocus();
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("rejects an invalid email and a too-short message", async () => {
    const user = userEvent.setup();
    render(<ContactPage />);

    await user.type(screen.getByLabelText("Name"), "Ada");
    await user.type(screen.getByLabelText("Email"), "not-an-email");
    await user.type(screen.getByLabelText("Subject"), "Hello");
    await user.type(screen.getByLabelText("Message"), "too short");
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(screen.getByText("Please enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByText("Message must be at least 10 characters.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveFocus();
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("clears a field error as soon as the user edits that field", async () => {
    const user = userEvent.setup();
    render(<ContactPage />);

    await user.click(screen.getByRole("button", { name: /send message/i }));
    expect(screen.getByText("Please enter your name.")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Name"), "A");

    expect(screen.queryByText("Please enter your name.")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Name")).not.toHaveAttribute("aria-invalid");
  });

  it("disables the submit button while sending and confirms success", async () => {
    const user = userEvent.setup();
    let resolveSend!: () => void;
    sendMock.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveSend = resolve;
        }),
    );

    render(<ContactPage />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /send message/i }));

    const sendingButton = screen.getByRole("button", { name: /sending/i });
    expect(sendingButton).toBeDisabled();

    resolveSend();

    const status = await screen.findByRole("status");
    expect(status).toHaveTextContent("Message sent");
    expect(sendMock).toHaveBeenCalledTimes(1);
    expect(sendMock).toHaveBeenCalledWith({
      name: "Ada Lovelace",
      email: "ada@example.com",
      subject: "Contract role",
      message: "I would like to talk about a contract role.",
    });

    await waitFor(() => {
      expect(screen.getByLabelText("Name")).toHaveValue("");
      expect(screen.getByLabelText("Email")).toHaveValue("");
      expect(screen.getByLabelText("Subject")).toHaveValue("");
      expect(screen.getByLabelText("Message")).toHaveValue("");
    });
    expect(screen.getByRole("button", { name: /send message/i })).toBeEnabled();
  });

  it("shows an error alert and keeps the entered values when sending fails", async () => {
    const user = userEvent.setup();
    sendMock.mockRejectedValue(new Error("network down"));

    render(<ContactPage />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /send message/i }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/something went wrong/i);
    expect(screen.getByRole("link", { name: /email me directly/i })).toHaveAttribute(
      "href",
      "mailto:caelan.ross@gmail.com",
    );
    expect(screen.getByLabelText("Name")).toHaveValue("  Ada Lovelace  ");
    expect(screen.getByRole("button", { name: /send message/i })).toBeEnabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("clears a stale error status when the user edits the form", async () => {
    const user = userEvent.setup();
    sendMock.mockRejectedValue(new Error("network down"));

    render(<ContactPage />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /send message/i }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Subject"), "!");

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
