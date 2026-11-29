import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "./renderApp";

const forYou = () => screen.getByRole("region", { name: /for you/i });

describe("Home: For you", () => {
  it("shows exactly three answered questions from Abdullah's classes, each with a verified teacher", () => {
    renderApp();

    const cards = within(forYou()).getAllByRole("listitem");
    expect(cards).toHaveLength(3);
    for (const card of cards) {
      expect(within(card).getByText(/answered by/i)).toBeInTheDocument();
      expect(within(card).getByText(/verified teacher/i)).toBeInTheDocument();
    }
    // Newest answered 4B question first; campus-wide questions don't appear.
    expect(within(cards[0]).getByRole("button", { name: /fork\(\) program/i })).toBeInTheDocument();
    expect(within(forYou()).queryByRole("button", { name: /summer semester/i })).not.toBeInTheDocument();
  });

  it("See all opens Discover's full feed with no filter", async () => {
    const { user } = renderApp();

    await user.click(within(forYou()).getByRole("button", { name: /see all/i }));

    expect(screen.getByRole("heading", { level: 1, name: "Discover" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Discover" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("heading", { name: /all questions/i })).toHaveFocus();
    expect(within(screen.getByRole("group", { name: /filter questions/i })).getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("tapping a question opens its detail and Back returns Home", async () => {
    const { user } = renderApp();

    await user.click(within(forYou()).getByRole("button", { name: /fork\(\) program/i }));
    expect(screen.getByRole("heading", { level: 1, name: /fork\(\) program/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /back/i }));
    expect(screen.getByRole("heading", { name: /salam, abdullah/i })).toBeInTheDocument();
    expect(forYou()).toBeInTheDocument();
  });
});
