import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PrivacyPage from "./PrivacyPage";

describe("PrivacyPage", () => {
  it("discloses cookieless Cloudflare Web Analytics without cookies or ad tracking", () => {
    render(<PrivacyPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /privacy policy/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /cookieless analytics/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Cloudflare Web Analytics.*without setting cookies/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/No advertising scripts run here/i)).toBeInTheDocument();
  });

  it("contains no em dashes or semicolons in rendered text", () => {
    const { container } = render(<PrivacyPage />);
    expect(container.textContent ?? "").not.toMatch(/[\u2014;]/);
  });
});
