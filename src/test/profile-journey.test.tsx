import { afterEach, describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

afterEach(() => {
  delete document.documentElement.dataset.text;
  delete document.documentElement.dataset.motion;
});

describe("Profile", () => {
  async function openProfile() {
    const app = renderApp();
    await app.user.click(screen.getByRole("button", { name: "Profile" }));
    return app;
  }

  it("shows who you are and your circles", async () => {
    await openProfile();
    expect(screen.getByRole("heading", { level: 1, name: "Abdullah Khan" })).toBeInTheDocument();
    expect(screen.getByText(/bscs · semester 4 · section 4b/i)).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Your circles" })).getAllByRole("listitem")).toHaveLength(4);
  });

  it("Large text scales the app and is remembered", async () => {
    const { user, unmount } = await openProfile();
    const sizes = screen.getByRole("radiogroup", { name: "Text size" });
    await user.click(within(sizes).getByRole("radio", { name: "Large" }));
    expect(document.documentElement).toHaveAttribute("data-text", "large");
    unmount();

    renderApp();
    expect(document.documentElement).toHaveAttribute("data-text", "large");
  });

  it("Text size moves with the arrow keys, like any radio group", async () => {
    const { user } = await openProfile();
    const standard = screen.getByRole("radio", { name: "Standard" });
    standard.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Large" })).toHaveFocus();
    expect(screen.getByRole("radio", { name: "Large" })).toHaveAttribute("aria-checked", "true");
  });

  it("Reduce motion is a switch with a plain explanation", async () => {
    const { user } = await openProfile();
    const motion = screen.getByRole("switch", { name: "Reduce motion" });
    expect(motion).toHaveAccessibleDescription(/mascots hold still/i);
    await user.click(motion);
    expect(motion).toHaveAttribute("aria-checked", "true");
    expect(document.documentElement).toHaveAttribute("data-motion", "reduce");
  });

  it("Delete all my questions asks first, defaulting to keep", async () => {
    const { user } = await openProfile();
    await user.click(screen.getByRole("button", { name: "Delete all my questions" }));
    const confirm = screen.getByRole("alertdialog", { name: /delete all 3 of your questions/i });
    expect(within(confirm).getByRole("button", { name: "Keep them" })).toHaveFocus();
    await user.click(within(confirm).getByRole("button", { name: "Delete all" }));
    expect(screen.getByText("Your questions are deleted")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete all my questions" })).toBeDisabled();
  });
});

describe("Journey", () => {
  it("shows the week's moods, what you've shared, and your questions; no streaks", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Journey" }));

    const week = screen.getByRole("region", { name: "This week" });
    const days = within(week).getAllByRole("listitem");
    expect(days).toHaveLength(7);
    expect(days[6]).toHaveAccessibleName("Monday: no check-in");
    expect(days[5]).toHaveAccessibleName("Sunday: Overwhelmed");
    expect(within(week).getByText(/a heavy few days/i)).toBeInTheDocument();

    const shared = screen.getByRole("region", { name: "What you've shared" });
    expect(within(shared).getByText("questions asked").nextSibling).toHaveTextContent("3");
    expect(within(screen.getByRole("list", { name: "Your questions" })).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByText(/streak/i)).toHaveTextContent(/no streaks/i);
  });
});
