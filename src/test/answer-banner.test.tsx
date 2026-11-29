import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

const banner = () => screen.queryByRole("region", { name: /your question got an answer/i });

describe("Home: Your question got an answer", () => {
  it("tells Abdullah a teacher answered his latest question, and opens it", async () => {
    const { user } = renderApp(); // Monday 08:00, his fork() question was answered at 07:30

    expect(banner()).toBeInTheDocument();
    expect(within(banner()!).getByText(/fork\(\) program/i)).toBeInTheDocument();

    await user.click(within(banner()!).getByRole("button", { name: /read the answer/i }));
    expect(screen.getByRole("heading", { level: 1, name: /fork\(\) program/i })).toBeInTheDocument();

    // Seen once: back on Home it has gone for the rest of the session.
    await user.click(screen.getByRole("button", { name: /back/i }));
    expect(screen.getByRole("heading", { name: /salam, abdullah/i })).toBeInTheDocument();
    expect(banner()).not.toBeInTheDocument();
  });

  it("can be dismissed and stays dismissed across tabs", async () => {
    const { user } = renderApp();

    await user.click(within(banner()!).getByRole("button", { name: /dismiss/i }));
    expect(banner()).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Discover" }));
    await user.click(screen.getByRole("button", { name: "Home" }));
    expect(banner()).not.toBeInTheDocument();
  });

  it("stays away when nothing of his has been answered yet", () => {
    renderApp({ now: new Date(2026, 1, 20, 9, 0) }); // before either of his questions
    expect(banner()).not.toBeInTheDocument();
  });
});
