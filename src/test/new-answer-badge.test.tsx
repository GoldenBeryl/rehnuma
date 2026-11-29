import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

const homeTab = () => within(screen.getByRole("navigation", { name: /main/i })).getByRole("button", { name: "Home" });

describe("new answer badge", () => {
  it("Home's tab says there's a new answer until it's read", async () => {
    const { user } = renderApp();
    expect(homeTab()).toHaveAccessibleDescription("1 new answer to your question");

    await user.click(screen.getByRole("button", { name: "Discover" }));
    expect(homeTab()).toHaveAccessibleDescription("1 new answer to your question");

    await user.click(screen.getByRole("button", { name: /fork\(\) program print/i }));
    expect(homeTab()).not.toHaveAccessibleDescription();
  });

  it("setting the answer note aside also counts as seen", async () => {
    const { user } = renderApp();
    const note = screen.getByRole("region", { name: "Your question got an answer" });
    await user.click(within(note).getByRole("button", { name: "Dismiss" }));
    expect(homeTab()).not.toHaveAccessibleDescription();
  });
});
