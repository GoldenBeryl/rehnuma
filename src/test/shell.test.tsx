import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

describe("app shell", () => {
  it("opens on Home with a greeting for Abdullah and the clock time in the status bar", () => {
    renderApp({ now: new Date(2026, 2, 2, 9, 41) });

    expect(screen.getByRole("heading", { name: "Subah bakhair, Abdullah" })).toBeInTheDocument();
    expect(screen.getByText("9:41")).toBeInTheDocument();
  });

  it("has a bottom nav of five tabs with Home marked as the current page", () => {
    renderApp();

    const nav = screen.getByRole("navigation", { name: /main/i });
    const tabs = within(nav).getAllByRole("button");
    expect(tabs.map((t) => t.textContent)).toEqual(["Home", "Ask", "Discover", "Journey", "Profile"]);
    expect(within(nav).getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("button", { name: "Discover" })).not.toHaveAttribute("aria-current");
  });

  it.each([
    ["Journey", "Spark waving hello"],
    ["Profile", "Buddy smiling, backpack on"],
  ])("%s shows a friendly Coming soon screen with a mascot described as it looks", async (tab, mascot) => {
    const { user } = renderApp();

    await user.click(screen.getByRole("button", { name: tab }));

    expect(screen.getByRole("heading", { name: new RegExp(`${tab}.*coming soon`, "i") })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: mascot })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: tab })).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("heading", { name: /, abdullah$/i })).not.toBeInTheDocument();
  });

  it("Ask opens a sheet over the current screen, and closing it returns to that screen", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Discover" }));

    await user.click(screen.getByRole("button", { name: "Ask" }));
    const sheet = screen.getByRole("dialog", { name: /ask a question/i });
    expect(sheet).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ask" })).toHaveAttribute("aria-expanded", "true");

    await user.click(within(sheet).getByRole("button", { name: /close/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Discover", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Discover" })).toHaveAttribute("aria-current", "page");
  });

  it("the Ask sheet also closes with Escape", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Ask" }));

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /, abdullah$/i })).toBeInTheDocument();
  });

  it("Discover opens its own screen and Home brings the greeting back", async () => {
    const { user } = renderApp();

    await user.click(screen.getByRole("button", { name: "Discover" }));
    expect(screen.getByRole("heading", { name: "Discover", level: 1 })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Home" }));
    expect(screen.getByRole("heading", { name: /, abdullah$/i })).toBeInTheDocument();
  });
});
