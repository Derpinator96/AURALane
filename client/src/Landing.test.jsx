import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Landing from "./Landing.jsx";

describe("Landing", () => {
  it("renders the non-diagnostic notice, footer, and sign-in links without builder badges", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Landing />
      </MemoryRouter>,
    );
    expect(screen.getByRole("note", { name: "Non-diagnostic notice" })).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toHaveTextContent("Not a medical device");
    expect(screen.queryByText(/made with|built with|powered by/i)).not.toBeInTheDocument();

    const signInLinks = screen.getAllByRole("link", { name: /sign in|get started|open reading worklist/i });
    expect(signInLinks.length).toBeGreaterThanOrEqual(3);
    for (const link of signInLinks) {
      expect(link).toHaveAttribute("href", "/login");
    }
    expect(screen.getByRole("link", { name: "Request access" })).toHaveAttribute("href", "/request-access");
  });

  it("toggles between triage and FIFO sorting and switches the queue preview pool", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Landing />
      </MemoryRouter>,
    );
    const toggle = screen.getByRole("switch");
    expect(toggle).toHaveAttribute("aria-checked", "true");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(screen.getByText(/First-in, first-out queue/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Neuro" }));
    expect(screen.getByText("Epidural hemorrhage")).toBeInTheDocument();
    expect(screen.queryByText("Pneumothorax")).not.toBeInTheDocument();
  });
});
